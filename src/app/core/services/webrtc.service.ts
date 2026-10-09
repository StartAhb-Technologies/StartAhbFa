import { Injectable } from '@angular/core';
import { BehaviorSubject, Subject } from 'rxjs';

interface RemoteParticipantStream {
  email: string;
  stream: MediaStream;
}

@Injectable({
  providedIn: 'root'
})
export class WebRTCService {

  // =========================================================
  // EXISTING SINGLE-PEER CONNECTION
  // =========================================================

  private peerConnection!: RTCPeerConnection;
  private localStream!: MediaStream;
  private remoteStream!: MediaStream;

  private readonly rtcConfiguration:
    RTCConfiguration = {
      iceServers: [
        {
          urls:
            'stun:stun.l.google.com:19302'
        }
      ]
    };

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
  // MULTI PARTICIPANT CONNECTIONS
  // =========================================================

  private peerConnections =
    new Map<string, RTCPeerConnection>();

  private remoteStreams =
    new Map<string, MediaStream>();

  private pendingIceCandidates =
    new Map<string, RTCIceCandidateInit[]>();

  private remoteParticipantSubject =
    new Subject<RemoteParticipantStream>();

  remoteParticipant$ =
    this.remoteParticipantSubject.asObservable();

  private participantLeftSubject =
    new Subject<string>();

  participantLeft$ =
    this.participantLeftSubject.asObservable();

  // =========================================================
  // SIGNALING
  // =========================================================

  private localUserEmail = '';
  private currentMeetingId = '';

  private signalSubject =
    new Subject<any>();

  signal$ =
    this.signalSubject.asObservable();

  constructor() {

    this.peerConnection =
      this.createBasePeerConnection();

    this.remoteStream =
      new MediaStream();

    this.peerConnection.ontrack =
      event => {

        if (
          !event.streams?.length
        ) {
          return;
        }

        event.streams[0]
          .getTracks()
          .forEach(track => {

            const exists =
              this.remoteStream
                .getTracks()
                .some(
                  item =>
                    item.id === track.id
                );

            if (!exists) {
              this.remoteStream
                .addTrack(track);
            }
          });
      };
  }

  // =========================================================
  // BASE CONNECTION
  // =========================================================

  private createBasePeerConnection():
    RTCPeerConnection {

    return new RTCPeerConnection(
      this.rtcConfiguration
    );
  }

  private createParticipantPeerConnection(
    email: string
  ): RTCPeerConnection {

    const normalizedEmail =
      this.normalizeEmail(email);

    const existing =
      this.peerConnections.get(
        normalizedEmail
      );

    if (existing) {
      return existing;
    }

    const connection =
      new RTCPeerConnection(
        this.rtcConfiguration
      );

    // -------------------------------------------------------
    // LOCAL AUDIO + VIDEO
    // -------------------------------------------------------

    if (this.localStream) {

      this.localStream
        .getTracks()
        .forEach(track => {

          const alreadyAdded =
            connection
              .getSenders()
              .some(
                sender =>
                  sender.track?.id ===
                  track.id
              );

          if (!alreadyAdded) {

            connection.addTrack(
              track,
              this.localStream
            );
          }
        });
    }

    // -------------------------------------------------------
    // REMOTE AUDIO + VIDEO
    // -------------------------------------------------------

    connection.ontrack =
      event => {

        let stream =
          this.remoteStreams.get(
            normalizedEmail
          );

        if (!stream) {

          stream =
            new MediaStream();

          this.remoteStreams.set(
            normalizedEmail,
            stream
          );
        }

        const incomingStream =
          event.streams?.[0];

        if (incomingStream) {

          incomingStream
            .getTracks()
            .forEach(track => {

              const exists =
                stream!.getTracks()
                  .some(
                    existingTrack =>
                      existingTrack.id ===
                      track.id
                  );

              if (!exists) {
                stream!.addTrack(track);
              }
            });
        } else {

          // Some browsers may provide
          // a track without event.streams.
          const exists =
            stream
              .getTracks()
              .some(
                existingTrack =>
                  existingTrack.id ===
                  event.track.id
              );

          if (!exists) {
            stream.addTrack(
              event.track
            );
          }
        }

        this.remoteParticipantSubject
          .next({
            email:
              normalizedEmail,
            stream
          });
      };

    // -------------------------------------------------------
    // ICE
    // -------------------------------------------------------

    connection.onicecandidate =
      event => {

        if (
          !event.candidate
        ) {
          return;
        }

        this.signalSubject.next({
          type:
            'ice-candidate',

          meetingId:
            this.currentMeetingId,

          senderEmail:
            this.localUserEmail,

          targetEmail:
            normalizedEmail,

          data:
            JSON.stringify(
              event.candidate
            )
        });
      };

    // -------------------------------------------------------
    // CONNECTION STATE
    // -------------------------------------------------------

    connection.onconnectionstatechange =
      () => {

        console.log(
          `WebRTC [${normalizedEmail}] state:`,
          connection.connectionState
        );

        if (
          connection.connectionState ===
          'failed'
        ) {

          console.warn(
            '⚠️ WebRTC connection failed:',
            normalizedEmail
          );
        }

        if (
          connection.connectionState ===
          'closed'
        ) {

          this.removeParticipant(
            normalizedEmail
          );
        }
      };

    this.peerConnections.set(
      normalizedEmail,
      connection
    );

    return connection;
  }

  // =========================================================
  // USER / MEETING
  // =========================================================

  setLocalUser(
    email: string
  ): void {

    this.localUserEmail =
      this.normalizeEmail(email);
  }

  setMeetingId(
    meetingId: string
  ): void {

    this.currentMeetingId =
      String(
        meetingId || ''
      ).trim();
  }

  // =========================================================
  // MEDIA
  // =========================================================

  async initializeMedia():
    Promise<MediaStream> {

    try {

      if (this.localStream) {
        return this.localStream;
      }

      this.localStream =
        await navigator
          .mediaDevices
          .getUserMedia({
            video: true,
            audio: true
          });

      this.localStream
        .getTracks()
        .forEach(track => {

          this.peerConnection
            .addTrack(
              track,
              this.localStream
            );
        });

      // Also add tracks to participant
      // connections that already exist.
      this.addLocalTracksToAllPeers();

      return this.localStream;

    } catch (error) {

      console.error(
        '❌ Error accessing media devices:',
        error
      );

      throw error;
    }
  }

  setLocalStream(
    stream: MediaStream
  ): void {

    this.localStream =
      stream;

    this.addLocalTracksToAllPeers();
  }

  private addLocalTracksToAllPeers():
    void {

    if (!this.localStream) {
      return;
    }

    this.peerConnections
      .forEach(connection => {

        this.localStream
          .getTracks()
          .forEach(track => {

            const alreadyAdded =
              connection
                .getSenders()
                .some(
                  sender =>
                    sender.track?.id ===
                    track.id
                );

            if (!alreadyAdded) {

              connection.addTrack(
                track,
                this.localStream
              );
            }
          });
      });
  }

  // =========================================================
  // OFFER
  // =========================================================

  async createOfferForParticipant(
    email: string
  ): Promise<
    RTCSessionDescriptionInit
  > {

    const normalizedEmail =
      this.normalizeEmail(email);

    if (
      !normalizedEmail ||
      normalizedEmail ===
      this.localUserEmail
    ) {
      throw new Error(
        'Invalid WebRTC target participant'
      );
    }

    const connection =
      this.createParticipantPeerConnection(
        normalizedEmail
      );

    // Do not create another offer while
    // an offer is already waiting for an answer.
    if (
      connection.signalingState !==
      'stable'
    ) {

      const current =
        connection.localDescription;

      if (current) {
        return current;
      }

      return connection.createOffer();
    }

    const offer =
      await connection.createOffer();

    await connection.setLocalDescription(
      offer
    );

    this.signalSubject.next({
      type: 'offer',
      meetingId:
        this.currentMeetingId,
      senderEmail:
        this.localUserEmail,
      targetEmail:
        normalizedEmail,
      data:
        JSON.stringify(
          offer
        )
    });

    console.log(
      '📤 WebRTC offer:',
      this.localUserEmail,
      '->',
      normalizedEmail
    );

    return offer;
  }

  // =========================================================
  // INCOMING OFFER
  // =========================================================

  async handleIncomingCallForParticipant(
    email: string,
    offer: RTCSessionDescriptionInit
  ): Promise<
    RTCSessionDescriptionInit
  > {

    const normalizedEmail =
      this.normalizeEmail(email);

    const connection =
      this.createParticipantPeerConnection(
        normalizedEmail
      );

    try {

      // Normally the lower email creates
      // the offer, so the receiver is stable.
      //
      // If both sides accidentally create offers,
      // use rollback on the polite side.
      if (
        connection.signalingState !==
        'stable'
      ) {

        const polite =
          this.isPolitePeer(
            normalizedEmail
          );

        if (!polite) {

          console.warn(
            '⚠️ Ignoring colliding WebRTC offer from:',
            normalizedEmail
          );

          throw new Error(
            'WebRTC offer collision ignored'
          );
        }

        await connection.setLocalDescription({
          type: 'rollback'
        });
      }

      await connection.setRemoteDescription(
        new RTCSessionDescription(
          offer
        )
      );

      await this.flushPendingIceCandidates(
        normalizedEmail,
        connection
      );

      const answer =
        await connection.createAnswer();

      await connection.setLocalDescription(
        answer
      );

      console.log(
        '📥 WebRTC offer accepted from:',
        normalizedEmail
      );

      return answer;

    } catch (error) {

      console.error(
        '❌ Failed to handle WebRTC offer from:',
        normalizedEmail,
        error
      );

      throw error;
    }
  }

  // =========================================================
  // ANSWER
  // =========================================================

  async handleIncomingAnswer(
    email: string,
    answer: RTCSessionDescriptionInit
  ): Promise<void> {

    const normalizedEmail =
      this.normalizeEmail(email);

    const connection =
      this.peerConnections.get(
        normalizedEmail
      );

    if (!connection) {

      console.warn(
        '⚠️ Answer received before peer connection:',
        normalizedEmail
      );

      return;
    }

    if (
      connection.signalingState !==
      'have-local-offer'
    ) {

      console.warn(
        '⚠️ Ignoring answer in signaling state:',
        connection.signalingState
      );

      return;
    }

    await connection.setRemoteDescription(
      new RTCSessionDescription(
        answer
      )
    );

    await this.flushPendingIceCandidates(
      normalizedEmail,
      connection
    );

    console.log(
      '📥 WebRTC answer accepted from:',
      normalizedEmail
    );
  }

  // =========================================================
  // ICE CANDIDATE
  // =========================================================

  async handleIncomingIceCandidate(
    email: string,
    candidate:
      RTCIceCandidateInit
  ): Promise<void> {

    const normalizedEmail =
      this.normalizeEmail(email);

    const connection =
      this.createParticipantPeerConnection(
        normalizedEmail
      );

    if (
      !connection.remoteDescription
    ) {

      const pending =
        this.pendingIceCandidates
          .get(normalizedEmail) ||
        [];

      pending.push(candidate);

      this.pendingIceCandidates.set(
        normalizedEmail,
        pending
      );

      console.log(
        '⏳ Queued ICE candidate:',
        normalizedEmail
      );

      return;
    }

    try {

      await connection.addIceCandidate(
        new RTCIceCandidate(
          candidate
        )
      );

    } catch (error) {

      console.error(
        '❌ ICE candidate error:',
        normalizedEmail,
        error
      );
    }
  }

  private async flushPendingIceCandidates(
    email: string,
    connection: RTCPeerConnection
  ): Promise<void> {

    const normalizedEmail =
      this.normalizeEmail(email);

    const pending =
      this.pendingIceCandidates
        .get(normalizedEmail) ||
      [];

    if (!pending.length) {
      return;
    }

    this.pendingIceCandidates.delete(
      normalizedEmail
    );

    for (const candidate of pending) {

      try {

        await connection
          .addIceCandidate(
            new RTCIceCandidate(
              candidate
            )
          );

      } catch (error) {

        console.error(
          '❌ Queued ICE candidate failed:',
          normalizedEmail,
          error
        );
      }
    }

    console.log(
      '✅ Flushed queued ICE candidates:',
      normalizedEmail
    );
  }

  // =========================================================
  // OLD SINGLE-PEER API
  // =========================================================

  async createOffer():
    Promise<RTCSessionDescriptionInit> {

    const offer =
      await this.peerConnection
        .createOffer();

    await this.peerConnection
      .setLocalDescription(
        offer
      );

    return offer;
  }

  async handleIncomingCall(
    offer: RTCSessionDescriptionInit
  ): Promise<
    RTCSessionDescriptionInit
  > {

    await this.peerConnection
      .setRemoteDescription(
        new RTCSessionDescription(
          offer
        )
      );

    const answer =
      await this.peerConnection
        .createAnswer();

    await this.peerConnection
      .setLocalDescription(
        answer
      );

    return answer;
  }

  onTrack(
    callback:
      (stream: MediaStream) => void
  ): void {

    this.peerConnection.ontrack =
      event => {

        if (
          !event.streams?.length
        ) {
          return;
        }

        event.streams[0]
          .getTracks()
          .forEach(track => {

            const exists =
              this.remoteStream
                .getTracks()
                .some(
                  item =>
                    item.id === track.id
                );

            if (!exists) {
              this.remoteStream
                .addTrack(track);
            }
          });

        callback(
          this.remoteStream
        );
      };
  }

  // =========================================================
  // REMOTE STREAM
  // =========================================================

  getRemoteStream(
    email: string
  ): MediaStream | undefined {

    return this.remoteStreams.get(
      this.normalizeEmail(email)
    );
  }

  // =========================================================
  // MUTE
  // =========================================================

  toggleMute(): void {

    if (!this.localStream) {
      return;
    }

    const tracks =
      this.localStream
        .getAudioTracks();

    tracks.forEach(track => {

      track.enabled =
        !track.enabled;
    });

    this.isMutedSubject.next(
      !this.isMutedSubject.value
    );
  }

  // =========================================================
  // CAMERA
  // =========================================================

  toggleCamera(): void {

    if (!this.localStream) {
      return;
    }

    const tracks =
      this.localStream
        .getVideoTracks();

    tracks.forEach(track => {

      track.enabled =
        !track.enabled;
    });

    this.isCameraOnSubject.next(
      !this.isCameraOnSubject.value
    );
  }

  // =========================================================
  // SCREEN SHARING
  // =========================================================

  async toggleScreenSharing():
    Promise<void> {

    if (
      this.isScreenSharingSubject
        .value
    ) {
      return;
    }

    try {

      const screenStream =
        await navigator
          .mediaDevices
          .getDisplayMedia({
            video: true
          });

      const screenTrack =
        screenStream
          .getVideoTracks()[0];

      if (!screenTrack) {
        return;
      }

      const replaceVideoTrack =
        async (
          connection:
            RTCPeerConnection
        ) => {

          const sender =
            connection
              .getSenders()
              .find(
                item =>
                  item.track?.kind ===
                  'video'
              );

          if (sender) {
            await sender
              .replaceTrack(
                screenTrack
              );
          }
        };

      await replaceVideoTrack(
        this.peerConnection
      );

      for (
        const connection
        of this.peerConnections.values()
      ) {
        await replaceVideoTrack(
          connection
        );
      }

      screenTrack.onended =
        async () => {

          const cameraTrack =
            this.localStream
              ?.getVideoTracks()[0];

          if (!cameraTrack) {
            this.isScreenSharingSubject
              .next(false);
            return;
          }

          const replaceCamera =
            async (
              connection:
                RTCPeerConnection
            ) => {

              const sender =
                connection
                  .getSenders()
                  .find(
                    item =>
                      item.track?.kind ===
                      'video'
                  );

              if (sender) {
                await sender
                  .replaceTrack(
                    cameraTrack
                  );
              }
            };

          await replaceCamera(
            this.peerConnection
          );

          for (
            const connection
            of this.peerConnections.values()
          ) {
            await replaceCamera(
              connection
            );
          }

          this.isScreenSharingSubject
            .next(false);
        };

      this.isScreenSharingSubject
        .next(true);

    } catch (error) {

      console.error(
        '❌ Error sharing screen:',
        error
      );
    }
  }

  // =========================================================
  // PARTICIPANT CLEANUP
  // =========================================================

  removeParticipant(
    email: string
  ): void {

    const normalizedEmail =
      this.normalizeEmail(email);

    const connection =
      this.peerConnections.get(
        normalizedEmail
      );

    if (connection) {

      try {
        connection.close();
      } catch {}

      this.peerConnections.delete(
        normalizedEmail
      );
    }

    const stream =
      this.remoteStreams.get(
        normalizedEmail
      );

    if (stream) {

      stream
        .getTracks()
        .forEach(track => {

          try {
            track.stop();
          } catch {}
        });

      this.remoteStreams.delete(
        normalizedEmail
      );
    }

    this.pendingIceCandidates
      .delete(normalizedEmail);

    this.participantLeftSubject
      .next(normalizedEmail);
  }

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
  // CLOSE EVERYTHING
  // =========================================================

  closeConnection(): void {

    try {
      this.peerConnection?.close();
    } catch {}

    this.removeAllParticipants();

    this.localStream
      ?.getTracks()
      .forEach(track => {

        try {
          track.stop();
        } catch {}
      });

    this.remoteStream
      ?.getTracks()
      .forEach(track => {

        try {
          track.stop();
        } catch {}
      });

    this.localStream =
      undefined as any;

    this.remoteStream =
      new MediaStream();

    this.pendingIceCandidates.clear();

    this.localUserEmail = '';
    this.currentMeetingId = '';

    this.peerConnection =
      this.createBasePeerConnection();
  }

  // =========================================================
  // HELPERS
  // =========================================================

  private normalizeEmail(
    email: string
  ): string {

    return String(
      email || ''
    )
      .trim()
      .toLowerCase();
  }

  // The higher email is the polite peer.
  // This gives every pair one deterministic side
  // that can roll back during offer collisions.
  private isPolitePeer(
    remoteEmail: string
  ): boolean {

    return (
      this.localUserEmail >
      this.normalizeEmail(
        remoteEmail
      )
    );
  }
}
