import { Injectable } from '@angular/core';
import { BehaviorSubject, Subject } from 'rxjs';

@Injectable({
  providedIn: 'root'
})
export class WebRTCService {

  // =========================================================
  // EXISTING - KEEPING YOUR ORIGINAL FUNCTIONALITY
  // =========================================================

  private peerConnection!: RTCPeerConnection;
  private localStream!: MediaStream;
  private remoteStream!: MediaStream;

  private isMutedSubject =
    new BehaviorSubject<boolean>(false);

  private isCameraOnSubject =
    new BehaviorSubject<boolean>(true);

  private isScreenSharingSubject =
    new BehaviorSubject<boolean>(false);

  isMuted$ =
    this.isMutedSubject.asObservable();

  isCameraOn$ =
    this.isCameraOnSubject.asObservable();

  isScreenSharing$ =
    this.isScreenSharingSubject.asObservable();


  // =========================================================
  // NEW - MULTI PARTICIPANT SUPPORT
  // =========================================================

  private peerConnections =
    new Map<string, RTCPeerConnection>();

  private remoteStreams =
    new Map<string, MediaStream>();

  private remoteParticipantSubject =
    new Subject<{
      email: string;
      stream: MediaStream;
    }>();

  remoteParticipant$ =
    this.remoteParticipantSubject.asObservable();


  private participantLeftSubject =
    new Subject<string>();

  participantLeft$ =
    this.participantLeftSubject.asObservable();


  // Used later by STOMP/WebSocket signaling
  private localUserEmail = '';
  private currentMeetingId = '';

  private signalSubject =
    new Subject<any>();

  signal$ =
    this.signalSubject.asObservable();


  constructor() {

    // =====================================================
    // YOUR EXISTING PEER CONNECTION
    // =====================================================

    this.peerConnection =
      new RTCPeerConnection({
        iceServers: [
          {
            urls: 'stun:stun.l.google.com:19302'
          }
        ]
      });

    this.remoteStream =
      new MediaStream();

    // Keep existing single-peer track handling
    this.peerConnection.ontrack =
      event => {

        if (!event.streams?.length) {
          return;
        }

        event.streams[0]
          .getTracks()
          .forEach(track => {

            if (
              !this.remoteStream
                .getTracks()
                .some(t => t.id === track.id)
            ) {

              this.remoteStream.addTrack(track);

            }

          });
      };
  }


  // =========================================================
  // NEW
  // CURRENT USER EMAIL
  // =========================================================

  setLocalUser(email: string): void {

    this.localUserEmail =
      email?.trim().toLowerCase() || '';
  }
  setMeetingId(meetingId: string): void {
  this.currentMeetingId = meetingId;
}


  // =========================================================
  // EXISTING - INITIALIZE MEDIA
  // =========================================================

  async initializeMedia(): Promise<MediaStream> {

    try {

      if (this.localStream) {
        return this.localStream;
      }

      this.localStream =
        await navigator.mediaDevices.getUserMedia({
          video: true,
          audio: true
        });

      // Existing peer connection
      this.localStream
        .getTracks()
        .forEach(track => {

          this.peerConnection.addTrack(
            track,
            this.localStream
          );

        });


      // NEW:
      // Also add local tracks to all participant
      // connections already created

      this.peerConnections.forEach(
        peer => {

          this.localStream
            .getTracks()
            .forEach(track => {

              const alreadyAdded =
                peer.getSenders()
                  .some(sender =>
                    sender.track?.id === track.id
                  );

              if (!alreadyAdded) {

                peer.addTrack(
                  track,
                  this.localStream
                );

              }

            });

        }
      );


      return this.localStream;

    } catch (error) {

      console.error(
        '❌ Error accessing media devices:',
        error
      );

      throw error;
    }
  }


  // =========================================================
  // NEW - CREATE CONNECTION FOR PARTICIPANT
  // =========================================================

  private createPeerConnectionForParticipant(
    email: string
  ): RTCPeerConnection {

    const existing =
      this.peerConnections.get(email);

    if (existing) {
      return existing;
    }


    const connection =
      new RTCPeerConnection({
        iceServers: [
          {
            urls:
              'stun:stun.l.google.com:19302'
          }
        ]
      });


    // -----------------------------------------------------
    // Add our camera + microphone
    // -----------------------------------------------------

    if (this.localStream) {

      this.localStream
        .getTracks()
        .forEach(track => {

          connection.addTrack(
            track,
            this.localStream
          );

        });

    }


    // -----------------------------------------------------
    // Receive participant camera + microphone
    // -----------------------------------------------------

    connection.ontrack =
      event => {

        let stream =
          this.remoteStreams.get(email);

        if (!stream) {

          stream =
            new MediaStream();

          this.remoteStreams.set(
            email,
            stream
          );

        }


        event.streams[0]
          ?.getTracks()
          .forEach(track => {

            const alreadyExists =
              stream!
                .getTracks()
                .some(
                  existingTrack =>
                    existingTrack.id === track.id
                );

            if (!alreadyExists) {

              stream!.addTrack(track);

            }

          });


        // Tell component that this participant
        // now has a remote stream

        this.remoteParticipantSubject.next({
          email,
          stream
        });

      };


    // -----------------------------------------------------
    // ICE candidate
    // -----------------------------------------------------

    connection.onicecandidate =
      event => {

        if (!event.candidate) {
          return;
        }


       this.signalSubject.next({
        type: 'ice-candidate',
        meetingId: this.currentMeetingId,
        senderEmail: this.localUserEmail,
        targetEmail: email,
        data: JSON.stringify(event.candidate)
});

      };


    // -----------------------------------------------------
    // Connection state
    // -----------------------------------------------------

    connection.onconnectionstatechange =
      () => {

        console.log(
          `WebRTC [${email}] :`,
          connection.connectionState
        );


        if (
          connection.connectionState ===
          'failed'
        ) {

          console.warn(
            'WebRTC connection failed:',
            email
          );

        }


        if (
          connection.connectionState ===
          'closed'
        ) {

          this.removeParticipant(
            email
          );

        }

      };


    this.peerConnections.set(
      email,
      connection
    );


    return connection;
  }


  // =========================================================
  // NEW - CREATE OFFER FOR A PARTICIPANT
  // =========================================================
async createOfferForParticipant(
  email: string
): Promise<RTCSessionDescriptionInit> {

  const connection =
    this.createPeerConnectionForParticipant(email);

  const offer =
    await connection.createOffer();

  await connection.setLocalDescription(offer);

  // Send offer through STOMP/WebSocket
  this.signalSubject.next({
    type: 'offer',
    meetingId: this.currentMeetingId,
    senderEmail: this.localUserEmail,
    targetEmail: email,
    data: JSON.stringify(offer)
  });

  return offer;
}


  // =========================================================
  // EXISTING createOffer()
  // DO NOT REMOVE
  // =========================================================

  async createOffer(): Promise<RTCSessionDescriptionInit> {

    const offer =
      await this.peerConnection.createOffer();

    await this.peerConnection.setLocalDescription(
      offer
    );

    return offer;
  }


  // =========================================================
  // NEW - HANDLE OFFER FROM PARTICIPANT
  // =========================================================

  async handleIncomingCallForParticipant(
    email: string,
    offer: RTCSessionDescriptionInit
  ): Promise<RTCSessionDescriptionInit> {

    const connection =
      this.createPeerConnectionForParticipant(
        email
      );


    await connection.setRemoteDescription(
      new RTCSessionDescription(offer)
    );


    const answer =
      await connection.createAnswer();


    await connection.setLocalDescription(
      answer
    );


    return answer;
  }


  // =========================================================
  // EXISTING handleIncomingCall()
  // DO NOT REMOVE
  // =========================================================

  async handleIncomingCall(
    offer: RTCSessionDescriptionInit
  ): Promise<RTCSessionDescriptionInit> {

    await this.peerConnection.setRemoteDescription(
      new RTCSessionDescription(offer)
    );


    const answer =
      await this.peerConnection.createAnswer();


    await this.peerConnection.setLocalDescription(
      answer
    );


    return answer;
  }


  // =========================================================
  // NEW - HANDLE ANSWER
  // =========================================================

  async handleIncomingAnswer(
    email: string,
    answer: RTCSessionDescriptionInit
  ): Promise<void> {

    const connection =
      this.peerConnections.get(email);

    if (!connection) {
      return;
    }


    await connection.setRemoteDescription(
      new RTCSessionDescription(answer)
    );
  }


  // =========================================================
  // NEW - HANDLE ICE CANDIDATE
  // =========================================================

  async handleIncomingIceCandidate(
    email: string,
    candidate: RTCIceCandidateInit
  ): Promise<void> {

    const connection =
      this.createPeerConnectionForParticipant(
        email
      );


    try {

      await connection.addIceCandidate(
        new RTCIceCandidate(candidate)
      );

    } catch (error) {

      console.error(
        '❌ ICE candidate error:',
        error
      );

    }
  }


  // =========================================================
  // EXISTING onTrack()
  // DO NOT REMOVE
  // =========================================================

  onTrack(
    callback: (stream: MediaStream) => void
  ) {

    this.peerConnection.ontrack =
      event => {

        if (!event.streams?.length) {
          return;
        }


        event.streams[0]
          .getTracks()
          .forEach(track => {

            if (
              !this.remoteStream
                .getTracks()
                .some(
                  existing =>
                    existing.id === track.id
                )
            ) {

              this.remoteStream.addTrack(
                track
              );

            }

          });


        callback(
          this.remoteStream
        );

      };
  }


  // =========================================================
  // NEW - GET REMOTE STREAM
  // =========================================================

  getRemoteStream(
    email: string
  ): MediaStream | undefined {

    return this.remoteStreams.get(
      email
    );
  }


  // =========================================================
  // EXISTING TOGGLE MUTE
  // =========================================================

  toggleMute(): void {

    if (!this.localStream) {
      return;
    }


    const tracks =
      this.localStream.getAudioTracks();


    tracks.forEach(track => {

      track.enabled =
        !track.enabled;

    });


    this.isMutedSubject.next(
      !this.isMutedSubject.value
    );
  }


  // =========================================================
  // EXISTING TOGGLE CAMERA
  // =========================================================

  toggleCamera(): void {

    if (!this.localStream) {
      return;
    }


    const tracks =
      this.localStream.getVideoTracks();


    tracks.forEach(track => {

      track.enabled =
        !track.enabled;

    });


    this.isCameraOnSubject.next(
      !this.isCameraOnSubject.value
    );
  }


  // =========================================================
  // EXISTING SCREEN SHARING
  // UPDATED:
  // Share screen with ALL participants
  // =========================================================

  async toggleScreenSharing(): Promise<void> {

    if (!this.isScreenSharingSubject.value) {

      try {

        const screenStream =
          await navigator.mediaDevices
            .getDisplayMedia({
              video: true
            });


        const screenTrack =
          screenStream.getVideoTracks()[0];


        // Existing connection
        const mainSender =
          this.peerConnection
            .getSenders()
            .find(
              sender =>
                sender.track?.kind === 'video'
            );


        if (mainSender) {

          await mainSender.replaceTrack(
            screenTrack
          );

        }


        // NEW:
        // Replace camera with screen for
        // every participant

        this.peerConnections.forEach(
          connection => {

            const sender =
              connection
                .getSenders()
                .find(
                  sender =>
                    sender.track?.kind === 'video'
                );


            if (sender) {

              sender.replaceTrack(
                screenTrack
              );

            }

          }
        );


        screenTrack.onended =
          () => {

            const cameraTrack =
              this.localStream
                ?.getVideoTracks()[0];


            if (cameraTrack) {

              mainSender
                ?.replaceTrack(cameraTrack);


              this.peerConnections.forEach(
                connection => {

                  const sender =
                    connection
                      .getSenders()
                      .find(
                        sender =>
                          sender.track?.kind === 'video'
                      );


                  sender?.replaceTrack(
                    cameraTrack
                  );

                }
              );

            }


            this.isScreenSharingSubject.next(
              false
            );

          };


        this.isScreenSharingSubject.next(
          true
        );


      } catch (error) {

        console.error(
          '❌ Error sharing screen:',
          error
        );

      }

    }
  }


  // =========================================================
  // NEW - REMOVE PARTICIPANT
  // =========================================================

  removeParticipant(
    email: string
  ): void {

    const connection =
      this.peerConnections.get(
        email
      );


    if (connection) {

      connection.close();

      this.peerConnections.delete(
        email
      );

    }


    const stream =
      this.remoteStreams.get(
        email
      );


    if (stream) {

      stream
        .getTracks()
        .forEach(track =>
          track.stop()
        );

      this.remoteStreams.delete(
        email
      );

    }


    this.participantLeftSubject.next(
      email
    );
  }


  // =========================================================
  // NEW - REMOVE ALL PARTICIPANTS
  // =========================================================

  removeAllParticipants(): void {

    Array.from(
      this.peerConnections.keys()
    ).forEach(email => {

      this.removeParticipant(
        email
      );

    });

  }


  // =========================================================
  // EXISTING CLOSE CONNECTION
  // UPDATED WITHOUT BREAKING OLD CODE
  // =========================================================

  setLocalStream(stream: MediaStream): void {

  this.localStream = stream;

  this.peerConnections.forEach(
    peer => {

      stream.getTracks().forEach(track => {

        const alreadyAdded =
          peer.getSenders().some(
            sender =>
              sender.track?.id === track.id
          );

        if (!alreadyAdded) {

          peer.addTrack(
            track,
            stream
          );

        }

      });

    }
  );
}
  closeConnection(): void {

    // Close original connection
    if (this.peerConnection) {

      this.peerConnection.close();

    }


    // Close all participant connections
    this.removeAllParticipants();


    // Stop local camera/mic
    this.localStream
      ?.getTracks()
      .forEach(track =>
        track.stop()
      );


    // Stop old remote stream
    this.remoteStream
      ?.getTracks()
      .forEach(track =>
        track.stop()
      );


    this.localStream = undefined as any;
  }
}

// import { Injectable } from '@angular/core';
// import { BehaviorSubject } from 'rxjs';

// @Injectable({
//   providedIn: 'root'
// })
// export class WebRTCService {
//   private peerConnection!: RTCPeerConnection;
//   private localStream!: MediaStream;
//   private remoteStream!: MediaStream;
  
//   // Observables for state tracking
//   private isMutedSubject = new BehaviorSubject<boolean>(false);
//   private isCameraOnSubject = new BehaviorSubject<boolean>(true);
//   private isScreenSharingSubject = new BehaviorSubject<boolean>(false);

//   isMuted$ = this.isMutedSubject.asObservable();
//   isCameraOn$ = this.isCameraOnSubject.asObservable();
//   isScreenSharing$ = this.isScreenSharingSubject.asObservable();

//   constructor() {
//     this.peerConnection = new RTCPeerConnection({
//       iceServers: [
//         { urls: 'stun:stun.l.google.com:19302' }, // Free Google STUN Server
//       ]
//     });
    
//     this.remoteStream = new MediaStream();
//   }

//   // ✅ Initialize media devices
//   async initializeMedia(): Promise<MediaStream> {
//     try {
//       this.localStream = await navigator.mediaDevices.getUserMedia({ video: true, audio: true });
//       this.localStream.getTracks().forEach(track => this.peerConnection.addTrack(track, this.localStream));
//       return this.localStream;
//     } catch (error) {
//       console.error('❌ Error accessing media devices:', error);
//       throw error;
//     }
//   }

//   // ✅ Handle Incoming Call
//   async handleIncomingCall(offer: RTCSessionDescriptionInit): Promise<RTCSessionDescriptionInit> {
//     await this.peerConnection.setRemoteDescription(new RTCSessionDescription(offer));
//     const answer = await this.peerConnection.createAnswer();
//     await this.peerConnection.setLocalDescription(answer);
//     return answer;
//   }

//   // ✅ Create an Offer
//   async createOffer(): Promise<RTCSessionDescriptionInit> {
//     const offer = await this.peerConnection.createOffer();
//     await this.peerConnection.setLocalDescription(offer);
//     return offer;
//   }

//   // ✅ Receive and Add Remote Stream
//   onTrack(callback: (stream: MediaStream) => void) {
//     this.peerConnection.ontrack = (event) => {
//       event.streams[0].getTracks().forEach(track => this.remoteStream.addTrack(track));
//       callback(this.remoteStream);
//     };
//   }

//   // ✅ Toggle Mute
//   toggleMute(): void {
//     this.localStream.getAudioTracks().forEach(track => track.enabled = !track.enabled);
//     this.isMutedSubject.next(!this.isMutedSubject.value);
//   }

//   // ✅ Toggle Camera
//   toggleCamera(): void {
//     this.localStream.getVideoTracks().forEach(track => track.enabled = !track.enabled);
//     this.isCameraOnSubject.next(!this.isCameraOnSubject.value);
//   }

//   // ✅ Toggle Screen Sharing
//   async toggleScreenSharing(): Promise<void> {
//     if (!this.isScreenSharingSubject.value) {
//       try {
//         const screenStream = await navigator.mediaDevices.getDisplayMedia({ video: true });
//         const sender = this.peerConnection.getSenders().find(s => s.track?.kind === 'video');
//         if (sender) sender.replaceTrack(screenStream.getVideoTracks()[0]);
        
//         screenStream.getVideoTracks()[0].onended = () => {
//           sender?.replaceTrack(this.localStream.getVideoTracks()[0]);
//           this.isScreenSharingSubject.next(false);
//         };

//         this.isScreenSharingSubject.next(true);
//       } catch (error) {
//         console.error('❌ Error sharing screen:', error);
//       }
//     }
//   }

//   // ✅ Close Connection
//   closeConnection(): void {
//     this.peerConnection.close();
//     this.localStream?.getTracks().forEach(track => track.stop());
//     this.remoteStream?.getTracks().forEach(track => track.stop());
//   }
// }
