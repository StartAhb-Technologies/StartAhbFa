import {
  Component,
  OnInit,
  OnDestroy,
  ViewChild,
  ViewChildren,
  ElementRef,
  Optional,
  QueryList,
  AfterViewInit
} from '@angular/core';

import {
  FormBuilder,
  FormGroup,
  Validators,
  ReactiveFormsModule,
  FormsModule
} from '@angular/forms';

import { CommonModule } from '@angular/common';
import { MatIconModule } from '@angular/material/icon';

import {
  MatDialogRef,
  MatDialogModule
} from '@angular/material/dialog';

import { Router } from '@angular/router';

import { UserDataService } from 'src/app/core/services/user-data.service';
import { MeetingService } from 'src/app/core/services/meeting.service';
import { MeetingDto } from 'src/app/models/MeetingDto.model';
import {forkJoin, of} from 'rxjs';
import {catchError,map} from 'rxjs/operators';
import { WebSocketService } from 'src/app/core/services/websocket.service';
import { WebRTCService } from 'src/app/core/services/webrtc.service';

/* ======================================================================== */
/* CHAT MESSAGE                                                             */
/* ======================================================================== */

export interface ChatMessage {
  id: string;
  sender: string;
  avatar: string;
  content: string;
  time: string;
  isSystem?: boolean;
}
export interface ParticipantUi {
  name: string;
  email: string;
  initials: string;
  avatarColor: string;
  isYou?: boolean;
}


/* ======================================================================== */
/* TYPES                                                                    */
/* ======================================================================== */

type MeetingStage =
  | 'modal'
  | 'lobby'
  | 'meeting';

type AudioOption =
  | 'computer'
  | 'phone'
  | 'none';

type MeetingView =
  | 'speaker'
  | 'gallery';


/* ======================================================================== */
/* COMPONENT                                                                */
/* ======================================================================== */

@Component({
  selector: 'app-join-meeting',
  standalone: true,

  imports: [
    CommonModule,
    FormsModule,
    ReactiveFormsModule,
    MatIconModule,
    MatDialogModule
  ],

  templateUrl: './join-meeting.component.html',

  styleUrls: ['./join-meeting.component.css']
})
export class JoinMeetingComponent
  implements OnInit, OnDestroy {


  /* ====================================================================== */
  /* STAGE                                                                  */
  /* ====================================================================== */

  currentStage: MeetingStage = 'modal';


  /* ====================================================================== */
  /* FORM                                                                   */
  /* ====================================================================== */

  joinForm: FormGroup;

  isJoining = false;

  joinErrorMessage = '';


  /* ====================================================================== */
  /* MEETING / USER                                                         */
  /* ====================================================================== */

  meetingId = '';

  userName = '';
  userEmail = '';

  meetingTitle = '';


  /* ====================================================================== */
  /* MEDIA                                                                  */
  /* ====================================================================== */

  mediaStream: MediaStream | null = null;

  screenStream: MediaStream | null = null;

  remoteParticipants: {
  email: string;
  stream: MediaStream;
}[] = [];


  /* ====================================================================== */
  /* CAMERA / MICROPHONE                                                    */
  /* ====================================================================== */

  isCameraOn = true;

  isMicOn = true;

  isScreenSharing = false;

  isHandRaised = false;


  /* ====================================================================== */
  /* AUDIO OPTION                                                           */
  /* ====================================================================== */

  selectedAudioOption: AudioOption = 'computer';


  /* ====================================================================== */
  /* DEVICES                                                                */
  /* ====================================================================== */

  microphones: MediaDeviceInfo[] = [];

  speakers: MediaDeviceInfo[] = [];

  cameras: MediaDeviceInfo[] = [];


  selectedMicrophone = '';

  selectedSpeaker = '';

  selectedCamera = '';


  /* ====================================================================== */
  /* MEETING STATE                                                          */
  /* ====================================================================== */

  meetingDurationSeconds = 0;

  formattedDuration = '00:00';


  private timerInterval:
    ReturnType<typeof setInterval> | null = null;


  isRecording = false;


  /*
   * IMPORTANT:
   *
   * Chat MUST start CLOSED.
   */
  isChatOpen = false;


  /*
   * ONLY unread REAL incoming chat messages.
   */
  unreadChatCount = 0;


  /*
   * PEOPLE DRAWER
   */
  isPeopleOpen = false;


  /*
   * ADD PARTICIPANTS UI
   *
   * UI ONLY for now.
   *
   * No backend call.
   * No participant is actually added.
   */


  isEmojiPickerOpen = false;


  /*
   * IMPORTANT:
   *
   * The current user is always counted as a participant.
   *
   * participantCount therefore starts at 1 once the meeting room
   * is entered.
   */
  participantCount = 0;

  activeParticipants: ParticipantUi[] = [];
  inactiveParticipants: ParticipantUi[] = [];


  /*
   * Keeps the mute/unmute UI state for other participants.
   *
   * Index 0 = first participant returned by the API
   * Index 1 = second participant returned by the API
   * etc.
   *
   * This is currently UI state only because there is no remote
   * participant audio/WebRTC mute API in this component yet.
   */
  participantMicStates: boolean[] = [];
  


  /* ====================================================================== */
  /* VIEW                                                                   */
  /* ====================================================================== */

  activeView: MeetingView = 'speaker';

  isViewMenuOpen = false;


  /* ====================================================================== */
  /* CHAT                                                                   */
  /* ====================================================================== */

  chatMessages: ChatMessage[] = [];

  newChatMessage = '';


  /*
   * ID of message currently being edited.
   */
  editingMessageId: string | null = null;


  /*
   * Text currently being edited.
   */
  editingMessageText = '';


  /*
   * Kept because the existing HTML uses index-based editing.
   */
  editingMessageIndex = -1;


  /* ====================================================================== */
  /* REACTIONS                                                              */
  /* ====================================================================== */

  activeReactions: {
    id: number;
    emoji: string;
  }[] = [];


  /* ====================================================================== */
  /* VIDEO REFERENCES                                                       */
  /* ====================================================================== */

  @ViewChild('lobbyVideoElement')
  lobbyVideoRef?: ElementRef<HTMLVideoElement>;


  @ViewChild('mainVideoElement')
  mainVideoRef?: ElementRef<HTMLVideoElement>;


  @ViewChild('screenShareElement')
  screenShareRef?: ElementRef<HTMLVideoElement>;


  @ViewChild('chatScrollContainer')
  chatScrollRef?: ElementRef<HTMLDivElement>;

  @ViewChildren('remoteVideo')
  remoteVideoRefs!: QueryList<ElementRef<HTMLVideoElement>>;


  /* ====================================================================== */
  /* CONSTRUCTOR                                                            */
  /* ====================================================================== */

  constructor(
  private fb: FormBuilder,
  private userDataService: UserDataService,
  private meetingService: MeetingService,
  private webSocketService: WebSocketService,
  private WebRTCService: WebRTCService,
  private router: Router,
  @Optional()
  public dialogRef?: MatDialogRef<JoinMeetingComponent>
) {

    this.joinForm =
      this.fb.group({

        meetingId: [
          '',
          [
            Validators.required,
            Validators.minLength(1)
          ]
        ],

        userName: [
          '',
          [
            Validators.required,
            Validators.minLength(2)
          ]
        ]

      });

  }




  /* ====================================================================== */
  /* INIT                                                                   */
  /* ====================================================================== */

  ngOnInit(): void {

    const user =
      this.userDataService
        .getCurrentUserData();


    if (user) {

  this.userEmail = user.email || '';

  const fullName =
    `${user.firstName || ''} ${user.lastName || ''}`
      .trim();


      if (user) {

        this.userName = fullName;


        this.joinForm.patchValue({
          userName: fullName
        });

      }

    }


    this.loadAvailableDevices();

  }


  /* ====================================================================== */
  /* STAGE 1 - JOIN MEETING                                                */
  /* ====================================================================== */

  onProceedToLobby(): void {

    if (this.joinForm.invalid) {

      this.joinForm.markAllAsTouched();

      return;

    }


    this.joinErrorMessage = '';

    this.isJoining = true;


    const formValue =
      this.joinForm.getRawValue();


    this.meetingId =
      String(
        formValue.meetingId || ''
      ).trim();


    this.userName =
      String(
        formValue.userName || ''
      ).trim();


    if (
      !this.meetingId ||
      !this.userName
    ) {

      this.isJoining = false;

      return;

    }


    this.meetingService

      .joinMeeting(
        this.meetingId,
        this.userName
      )

      .subscribe({

        next: (response: string | any) => {

          console.log(
            'Meeting join response:',
            response
          );


          this.isJoining = false;


          if (response?.meetingId) {

            this.meetingId =
              response.meetingId;

          }


          this.meetingTitle =
            response?.title ||
            this.meetingTitle ||
            'Meeting';


          this.currentStage =
            'lobby';


          if (this.dialogRef) {

            this.dialogRef.updateSize(
              '860px',
              'auto'
            );


            this.dialogRef.addPanelClass(
              'lobby-dialog-frame'
            );

          }


          this.initLobbyCamera();

        },


        error: (error: any) => {

          console.error(
            'Join meeting failed:',
            error
          );


          this.isJoining = false;

          this.currentStage =
            'modal';


          this.joinErrorMessage =
            this.extractJoinError(
              error
            );

        }

      });

  }


  /* ====================================================================== */
  /* BACKEND ERROR                                                          */
  /* ====================================================================== */

  private extractJoinError(
    error: any
  ): string {

    if (
      typeof error?.error === 'string'
    ) {

      return error.error;

    }


    if (
      error?.error?.message
    ) {

      return error.error.message;

    }


    if (error?.message) {

      return error.message;

    }


    return (
      'Unable to join the meeting. ' +
      'Please verify the Meeting ID and try again.'
    );

  }


  /* ====================================================================== */
  /* DEVICES                                                                */
  /* ====================================================================== */

  async loadAvailableDevices(): Promise<void> {

    try {

      if (
        !navigator.mediaDevices ||
        !navigator.mediaDevices.enumerateDevices
      ) {

        return;

      }


      const devices =
        await navigator.mediaDevices
          .enumerateDevices();


      this.microphones =
        devices.filter(
          device =>
            device.kind === 'audioinput'
        );


      this.speakers =
        devices.filter(
          device =>
            device.kind === 'audiooutput'
        );


      this.cameras =
        devices.filter(
          device =>
            device.kind === 'videoinput'
        );


      if (
        !this.selectedMicrophone &&
        this.microphones.length > 0
      ) {

        this.selectedMicrophone =
          this.microphones[0].deviceId;

      }


      if (
        !this.selectedSpeaker &&
        this.speakers.length > 0
      ) {

        this.selectedSpeaker =
          this.speakers[0].deviceId;

      }


      if (
        !this.selectedCamera &&
        this.cameras.length > 0
      ) {

        this.selectedCamera =
          this.cameras[0].deviceId;

      }

    }

    catch (error) {

      console.warn(
        'Unable to load media devices:',
        error
      );

    }

  }


  /* ====================================================================== */
  /* VIDEO CONSTRAINT                                                       */
  /* ====================================================================== */

  private getVideoConstraint():
    MediaTrackConstraints {

    if (this.selectedCamera) {

      return {

        deviceId: {
          exact:
            this.selectedCamera
        }

      };

    }


    return {};

  }


  /* ====================================================================== */
  /* AUDIO CONSTRAINT                                                       */
  /* ====================================================================== */

  private getAudioConstraint():
    MediaTrackConstraints {

    if (this.selectedMicrophone) {

      return {

        deviceId: {
          exact:
            this.selectedMicrophone
        }

      };

    }


    return {};

  }


  /* ====================================================================== */
  /* LOBBY CAMERA                                                           */
  /* ====================================================================== */

  async initLobbyCamera(): Promise<void> {

    try {

      if (
        !navigator.mediaDevices?.getUserMedia
      ) {

        this.isCameraOn = false;

        this.isMicOn = false;

        return;

      }


      if (
        !this.isCameraOn &&
        !this.isMicOn
      ) {

        return;

      }


      this.stopMediaTracks(
        this.mediaStream
      );


      const constraints:
        MediaStreamConstraints = {

        video:
          this.isCameraOn
            ? this.getVideoConstraint()
            : false,

        audio:
          this.isMicOn
            ? this.getAudioConstraint()
            : false

      };


      this.mediaStream =
        await navigator.mediaDevices
          .getUserMedia(
            constraints
          );


      await this.loadAvailableDevices();


      this.attachLobbyVideo();

    }

    catch (error) {

      console.warn(
        'Lobby camera access notice:',
        error
      );


      this.isCameraOn = false;


      if (
        !this.mediaStream ||
        !this.mediaStream
          .getAudioTracks()
          .length
      ) {

        this.isMicOn = false;

      }

    }

  }


  /* ====================================================================== */
  /* ATTACH LOBBY VIDEO                                                     */
  /* ====================================================================== */

  private attachLobbyVideo(): void {

    const video =
      this.lobbyVideoRef
        ?.nativeElement;


    if (
      !video ||
      !this.mediaStream
    ) {

      return;

    }


    video.srcObject =
      this.mediaStream;

    video.muted = true;

    video.playsInline = true;


    video.play()
      .catch(() => {});

  }


  /* ====================================================================== */
  /* LOBBY CAMERA TOGGLE                                                    */
  /* ====================================================================== */

  toggleLobbyCamera(): void {

    this.isCameraOn =
      !this.isCameraOn;


    if (this.mediaStream) {

      this.mediaStream
        .getVideoTracks()
        .forEach(track => {

          track.enabled =
            this.isCameraOn;

        });

    }


    if (
      this.isCameraOn &&
      (
        !this.mediaStream ||
        this.mediaStream
          .getVideoTracks()
          .length === 0
      )
    ) {

      this.initLobbyCamera();

    }

  }


  /* ====================================================================== */
  /* LOBBY MICROPHONE TOGGLE                                                */
  /* ====================================================================== */

  toggleLobbyMic(): void {

    this.isMicOn =
      !this.isMicOn;


    if (this.mediaStream) {

      this.mediaStream
        .getAudioTracks()
        .forEach(track => {

          track.enabled =
            this.isMicOn;

        });

    }


    if (
      this.isMicOn &&
      (
        !this.mediaStream ||
        this.mediaStream
          .getAudioTracks()
          .length === 0
      )
    ) {

      this.initLobbyCamera();

    }

  }


  /* ====================================================================== */
  /* CHANGE MICROPHONE                                                      */
  /* ====================================================================== */

  async changeMicrophone(): Promise<void> {

    if (!this.selectedMicrophone) {

      return;

    }


    try {

      const newAudioStream =
        await navigator.mediaDevices
          .getUserMedia({

            audio: {
              deviceId: {
                exact:
                  this.selectedMicrophone
              }
            }

          });


      const newTrack =
        newAudioStream
          .getAudioTracks()[0];


      if (!newTrack) {

        return;

      }


      if (!this.mediaStream) {

        this.mediaStream =
          newAudioStream;

      }

      else {

        this.mediaStream
          .getAudioTracks()
          .forEach(
            track =>
              track.stop()
          );


        this.mediaStream.addTrack(
          newTrack
        );

      }


      newTrack.enabled =
        this.isMicOn;


      this.attachLobbyVideo();

    }

    catch (error) {

      console.warn(
        'Unable to change microphone:',
        error
      );

    }

  }


  /* ====================================================================== */
  /* STAGE 2 -> STAGE 3                                                    */
  /* ====================================================================== */

async onJoinMeetingRoom(): Promise<void> {
  this.currentStage = 'meeting';
  this.isViewMenuOpen = false;
  this.isChatOpen = false;
  this.isPeopleOpen = false;
  this.unreadChatCount = 0;
  this.participantMicStates = [];

  if (this.dialogRef) {
    this.dialogRef.updateSize('100vw', '100vh');
    this.dialogRef.addPanelClass('fullscreen-meeting-dialog');
  }

  setTimeout(async () => {
    this.attachMainVideo();

    try {
      // Connect and WAIT for WebSocket
      await this.initializeWebRTC();

      console.log('🟢 WebSocket is ready for meeting');

    } catch (error) {
      console.error('❌ WebSocket initialization failed:', error);
    }

    this.loadParticipants();
  }, 0);

  this.startMeetingTimer();
  this.initMeetingChat();
}

private async initializeWebRTC(): Promise<void> {

  if (!this.meetingId || !this.userEmail) {
    return;
  }

  // Connect WebSocket
  this.webSocketService.connect(this.meetingId);

  // WAIT UNTIL CONNECTED
  await this.webSocketService.waitUntilConnected();
   console.log('🟢 WebSocket ready for WebRTC');

  // Set current user
  this.WebRTCService.setLocalUser(this.userEmail);
  this.WebRTCService.setMeetingId(this.meetingId);

  // Give existing lobby stream to WebRTC
  if (this.mediaStream) {
    this.WebRTCService.setLocalStream(this.mediaStream);
  }

  // ==============================
  // REMOTE PARTICIPANT STREAM
  // ==============================

  this.WebRTCService.remoteParticipant$
    .subscribe(participant => {

      const existingIndex =
        this.remoteParticipants.findIndex(
          item =>
            item.email.toLowerCase() ===
            participant.email.toLowerCase()
        );

      if (existingIndex >= 0) {

        this.remoteParticipants[existingIndex].stream =
          participant.stream;

      } else {

        this.remoteParticipants.push({
          email: participant.email,
          stream: participant.stream
        });

      }

      // Allow Angular to create the video element
      setTimeout(() => {
        this.attachRemoteVideos();
      }, 0);

    });

  // ==============================
  // PARTICIPANT LEFT
  // ==============================

  this.WebRTCService.participantLeft$
    .subscribe(email => {

      this.remoteParticipants =
        this.remoteParticipants.filter(
          participant =>
            participant.email.toLowerCase() !==
            email.toLowerCase()
        );

      setTimeout(() => {
        this.attachRemoteVideos();
      }, 0);

    });

  // ==============================
  // SEND WEBRTC SIGNAL
  // ==============================

  this.WebRTCService.signal$
    .subscribe(signal => {

      if (!signal) {
        return;
      }

      console.log(
        '📤 Sending WebRTC signal:',
        signal
      );

      this.webSocketService.sendWebRTCSignal(
        this.meetingId,
        signal
      );

    });

  // ==============================
  // RECEIVE WEBRTC SIGNAL
  // ==============================

  this.webSocketService
  .onChatMessage()
  .subscribe((message: any) => {

    console.log(
      '💬 Incoming chat:',
      message
    );


    const incomingMessage: ChatMessage = {

      id:
        `ws-${Date.now()}-${Math.random()
          .toString(36)
          .slice(2, 8)}`,

      sender:
        message.sender ||
        'Participant',

      avatar:
        this.getInitialsFromName(
          message.sender ||
          'Participant'
        ),

      content:
        message.message ||
        '',

      time:
        message.sentAt
          ? new Date(
              message.sentAt
            ).toLocaleTimeString(
              [],
              {
                hour: '2-digit',
                minute: '2-digit'
              }
            )
          : new Date()
              .toLocaleTimeString(
                [],
                {
                  hour: '2-digit',
                  minute: '2-digit'
                }
              ),

      isSystem: false

    };


    this.addIncomingChatMessage(
      incomingMessage
    );

  });

  this.webSocketService
    .onSignal()
    .subscribe(async signal => {

      if (!signal) {
        return;
      }
      if (
        signal.senderEmail &&
        signal.senderEmail.toLowerCase() ===
        this.userEmail.toLowerCase()
      ) {
        return;
      }

      if (signal.targetEmail &&
        signal.targetEmail.toLowerCase() !== this.userEmail.toLowerCase()) {
          return;
        }


      let parsedSignal = signal;


      
      // Backend may return JSON string
      if (typeof parsedSignal === 'string') {

        try {

          parsedSignal =
            JSON.parse(parsedSignal);

        } catch (error) {

          console.error(
            'Invalid WebRTC signal:',
            parsedSignal
          );

          return;
        }

      }

      if (typeof parsedSignal.data === 'string') {
        try {
          parsedSignal.data =
          JSON.parse(parsedSignal.data);
        } catch (error) {
          console.error('Invalid WebRTC signal data:',parsedSignal.data);
          return;
        }
      }

      console.log(
        '📡 Received WebRTC signal:',
        parsedSignal
      );

      try {

        // ==============================
        // OFFER
        // ==============================

        if (
          parsedSignal.type === 'offer'
        ) {

          const answer =
            await this.WebRTCService
              .handleIncomingCallForParticipant(
                parsedSignal.senderEmail,
                parsedSignal.data
              );

          this.webSocketService.sendWebRTCSignal(
            this.meetingId,
            {
              type: 'answer',
              meetingId: this.meetingId,
              senderEmail: this.userEmail,
              targetEmail: parsedSignal.senderEmail,
              data: JSON.stringify(answer)
            }
          );

        }

        // ==============================
        // ANSWER
        // ==============================

        else if (
          parsedSignal.type === 'answer'
        ) {

          await this.WebRTCService
            .handleIncomingAnswer(
              parsedSignal.senderEmail,
              parsedSignal.data
            );

        }

        // ==============================
        // ICE CANDIDATE
        // ==============================

        else if (
          parsedSignal.type === 'ice-candidate'
        ) {

          await this.WebRTCService
            .handleIncomingIceCandidate(
              parsedSignal.senderEmail,
              parsedSignal.data
            );

        }

      } catch (error) {

        console.error(
          'Failed to process WebRTC signal:',
          error
        );

      }

    });
}


  /* ====================================================================== */
  /* MAIN VIDEO                                                             */
  /* ====================================================================== */

  private attachMainVideo(): void {

    const video =
      this.mainVideoRef
        ?.nativeElement;


    if (
      !video ||
      !this.mediaStream
    ) {

      return;

    }


    video.srcObject =
      this.mediaStream;

    video.muted = true;

    video.playsInline = true;


    video.play()
      .catch(error => {

        console.warn(
          'Main meeting video playback failed:',
          error
        );

      });

  }

  private attachRemoteVideos(): void {

  if (!this.remoteVideoRefs) {
    return;
  }

  const videos =
    this.remoteVideoRefs.toArray();

  this.remoteParticipants.forEach(
    (participant, index) => {

      const video =
        videos[index]?.nativeElement;

      if (!video) {
        return;
      }

      video.srcObject =
        participant.stream;

      video.muted = false;
      video.playsInline = true;

      video.play()
        .catch(error => {

          console.warn(
            'Remote video playback failed:',
            participant.email,
            error
          );

        });

    }
  );

}


  /* ====================================================================== */
  /* PARTICIPANTS                                                           */
  /* ====================================================================== */


loadParticipants(): void {

  if (!this.meetingId) {
    this.activeParticipants = [];
    this.inactiveParticipants = [];
    this.participantCount = 0;
    return;
  }

  this.meetingService.getActiveParticipants(this.meetingId).subscribe({

    next: (participants: any[]) => {

      const currentUserEmail =
        this.userEmail?.trim().toLowerCase();

      // ============================
      // ACTIVE PARTICIPANTS
      // ============================

      const joinedParticipants =
        Array.isArray(participants)
          ? participants
          : [];

      this.activeParticipants = [
        {
          name: this.userName,
          email: this.userEmail,
          initials:
            this.getInitialsFromName(this.userName),
          avatarColor: '#4f46e5',
          isYou: true
        },

        

        ...joinedParticipants
          .filter((participant: any) => {

            const email =
              participant?.email?.trim().toLowerCase();

            return email !== currentUserEmail;

          })
          .map((participant: any, index: number) => {

            const name =
              participant?.name ||
              participant?.participantName ||
              participant?.userName ||
              participant?.username ||
              participant?.fullName ||
              participant?.displayName ||
              participant?.email ||
              'Participant';

            const email =
              participant?.email ||
              participant?.participantEmail ||
              participant?.userEmail ||
              '';

            return {
              name,
              email,
              initials:
                this.getInitialsFromName(name),
              avatarColor:
                this.getParticipantColor(index),
              isYou: false
            };

          })


      ];
      // ============================
// CREATE WEBRTC OFFERS
// ============================

this.activeParticipants
  .filter(participant =>
    !participant.isYou &&
    participant.email
  )
  .forEach(participant => {

    this.WebRTCService
      .createOfferForParticipant(
        participant.email
      )
      .then(() => {

        console.log(
          '📤 WebRTC offer created for:',
          participant.email
        );

      })
      .catch(error => {

        console.error(
          'WebRTC offer failed for:',
          participant.email,
          error
        );

      });

  });

      // ============================
      // GET INACTIVE PARTICIPANTS
      // ============================

      this.meetingService
        .getParticipants(this.meetingId)
        .subscribe({

          next: (response: any) => {

            const notJoined =
              Array.isArray(response?.notJoined)
                ? response.notJoined
                : [];

            const activeEmails = new Set(
              this.activeParticipants
                .map((participant: ParticipantUi) =>
                  participant.email?.trim().toLowerCase()
                )
                .filter(Boolean)
            );

            this.inactiveParticipants =
              notJoined
                .filter((participant: any) => {

                  const email =
                    participant?.email
                      ?.trim()
                      .toLowerCase();

                  return (
                    !!email &&
                    email !== currentUserEmail &&
                    !activeEmails.has(email)
                  );

                })
                .map((participant: any, index: number) => ({

                  name: '',
                  email:
                    participant.email.trim(),

                  initials: '',

                  avatarColor:
                    this.getParticipantColor(index)

                }));

            this.updateParticipantCount();

            console.log(
              'ACTIVE:',
              this.activeParticipants
            );

            console.log(
              'INACTIVE:',
              this.inactiveParticipants
            );


          },

          error: (error: any) => {

            console.error(
              'Failed to load inactive participants:',
              error
            );

            this.inactiveParticipants = [];

            this.updateParticipantCount();

          }

        });

    },

    error: (error: any) => {

      console.error(
        'Failed to load active participants:',
        error
      );

      this.activeParticipants = [
        {
          name: this.userName,
          email: this.userEmail,
          initials:
            this.getInitialsFromName(this.userName),
          avatarColor: '#4f46e5',
          isYou: true
        }
      ];


      this.inactiveParticipants = [];

      this.updateParticipantCount();

    }

  });
}

private getParticipantName(participant: any, index: number): string {
  if (!participant) {
    return `Participant ${index + 2}`;
  }

  return (
    participant?.name ||
    participant?.participantName ||
    participant?.userName ||
    participant?.username ||
    participant?.fullName ||
    participant?.displayName ||
    `Participant ${index + 2}`
  );
}

private updateParticipantCount(): void {
  this.participantCount = this.activeParticipants.length + this.inactiveParticipants.length;
}

  getInitialsFromName(name: string): string {
    if (!name) {
      return 'P';
    }
    
    const parts = name.trim().split(/\s+/);
    if (parts.length === 1) {
      return parts[0].substring(0, 2).toUpperCase();
    }
    return ( parts[0].charAt(0) + parts[parts.length - 1].charAt(0)).toUpperCase();
  }

  private getParticipantColor(index: number): string {
    const colors = [
      '#64748b',
      '#7c3aed',
      '#2563eb',
      '#0891b2',
      '#db2777',
      '#059669'
    ];
    return colors[index % colors.length];
  }

// private loadInactiveParticipants(
//   activeParticipants: any[]
// ): void {

//   if (!this.meetingId) {
//     this.inactiveParticipants = [];
//     return;
//   }

//   this.meetingService.getUpcomingMeetings().subscribe({
//     next: (meetings: any[]) => {

//       const meeting = meetings.find(
//         (item: any) =>
//           item.meetingId === this.meetingId
//       );

//       if (!meeting) {
//         this.inactiveParticipants = [];
//         this.updateParticipantCount();
//         return;
//       }

//       const activeEmails = new Set(
//         activeParticipants
//           .map((participant: any) =>
//             participant.email?.trim().toLowerCase()
//           )
//           .filter(Boolean)
//       );

//       const currentUserEmail =
//         this.userEmail?.trim().toLowerCase();

//       const scheduledEmails =
//         Array.isArray(meeting.participants)
//           ? meeting.participants
//           : [];

//       this.inactiveParticipants =
//         scheduledEmails
//           .map((email: string) =>
//             email?.trim().toLowerCase()
//           )
//           .filter((email: string) =>
//             email &&
//             email !== currentUserEmail &&
//             !activeEmails.has(email)
//           )
//           .map((email: string, index: number) => ({
//             name: '',
//             email,
//             initials: '',
//             avatarColor:
//               this.getParticipantColor(index)
//           }));

//       this.updateParticipantCount();
//     },

//     error: (error: any) => {
//       console.error(
//         'Failed to load scheduled participants:',
//         error
//       );

//       this.inactiveParticipants = [];
//       this.updateParticipantCount();
//     }
//   });
// }
  
  toggleParticipantMic(
    index: number
  ): void {

    if (
      index < 0 ||
      index >= this.participantMicStates.length
    ) {

      return;

    }


    this.participantMicStates[index] =
      !this.participantMicStates[index];


    console.log(
      `Participant ${index + 2} microphone state:`,
      this.participantMicStates[index]
        ? 'Unmuted'
        : 'Muted'
    );

  }


  /* ====================================================================== */
  /* VIEW MENU                                                              */
  /* ====================================================================== */

  toggleViewMenu(): void {

    this.isViewMenuOpen =
      !this.isViewMenuOpen;

  }


  selectView(
    view: MeetingView
  ): void {

    this.activeView =
      view;


    this.isViewMenuOpen =
      false;

  }


  /* ====================================================================== */
  /* TIMER                                                                  */
  /* ====================================================================== */

  startMeetingTimer(): void {

    if (this.timerInterval) {

      clearInterval(
        this.timerInterval
      );

    }


    this.meetingDurationSeconds =
      0;


    this.updateFormattedTime();


    this.timerInterval =
      setInterval(() => {

        this.meetingDurationSeconds++;

        this.updateFormattedTime();

      }, 1000);

  }


  updateFormattedTime(): void {

    const minutes =
      Math.floor(
        this.meetingDurationSeconds /
        60
      );


    const seconds =
      this.meetingDurationSeconds %
      60;


    this.formattedDuration =
      `${String(minutes).padStart(2, '0')}:` +
      `${String(seconds).padStart(2, '0')}`;

  }


  /* ====================================================================== */
  /* CHAT INITIALIZATION                                                    */
  /* ====================================================================== */

  initMeetingChat(): void {

    const now =
      new Date();


    const timeStr =
      now.toLocaleTimeString(
        [],
        {
          hour: '2-digit',
          minute: '2-digit'
        }
      );


    this.chatMessages = [

      {
        id:
          'msg-system-start',

        sender:
          'System',

        avatar:
          'SYS',

        content:
          'Meeting started',

        time:
          timeStr,

        isSystem:
          true
      },


      {
        id:
          'msg-system-user',

        sender:
          'System',

        avatar:
          'SYS',

        content:
          `${this.userName} joined the conversation.`,

        time:
          timeStr,

        isSystem:
          true
      }

    ];


    this.unreadChatCount =
      0;


    this.isChatOpen =
      false;


    setTimeout(() => {

      this.scrollChatToBottom();

    }, 100);

  }


  /* ====================================================================== */
  /* CHAT DRAWER                                                            */
  /* ====================================================================== */

  toggleChatDrawer(): void {

    this.isChatOpen =
      !this.isChatOpen;


    if (this.isChatOpen) {

      this.unreadChatCount =
        0;


      setTimeout(() => {

        this.scrollChatToBottom();

      }, 50);

    }

  }


  /* ====================================================================== */
  /* SEND CHAT MESSAGE                                                      */
  /* ====================================================================== */

async sendChatMessage(): Promise<void> {

  const message = this.newChatMessage?.trim();

  if (!message) {
    return;
  }

  if (!this.meetingId) {
    console.error('❌ Cannot send chat. Meeting ID missing.');
    return;
  }

  try {

    // Wait for WebSocket connection if it is still connecting
    if (!this.webSocketService.isConnected()) {
      console.log('⏳ Waiting for WebSocket connection...');
      await this.webSocketService.waitUntilConnected();
    }

    if (!this.webSocketService.isConnected()) {
      console.error('❌ WebSocket connection unavailable.');
      return;
    }

    console.log('📤 Sending chat:', message);

    this.webSocketService.sendChatMessage(
      this.meetingId,
      {
        message: message
      }
    );

    this.newChatMessage = '';

  } catch (error) {

    console.error(
      '❌ Failed to send chat message:',
      error
    );

  }
}


  /* ====================================================================== */
  /* INCOMING CHAT MESSAGE                                                  */
  /* ====================================================================== */

  addIncomingChatMessage(
    message: ChatMessage
  ): void {

    if (!message) {

      return;

    }


    if (message.isSystem) {

      this.chatMessages.push(
        message
      );


      setTimeout(() => {

        this.scrollChatToBottom();

      }, 50);


      return;

    }


    this.chatMessages.push(
      message
    );


    if (!this.isChatOpen) {

      this.unreadChatCount++;

    }


    setTimeout(() => {

      this.scrollChatToBottom();

    }, 50);

  }


  /* ====================================================================== */
  /* CHAT SCROLL                                                             */
  /* ====================================================================== */

  scrollChatToBottom(): void {

    const container =
      this.chatScrollRef
        ?.nativeElement;


    if (container) {

      container.scrollTop =
        container.scrollHeight;

    }

  }


  /* ====================================================================== */
  /* EDIT MESSAGE - ID BASED                                               */
  /* ====================================================================== */

  startEditMessage(
    message: ChatMessage
  ): void {

    if (
      !message ||
      message.isSystem ||
      message.sender !== this.userName
    ) {

      return;

    }


    this.editingMessageId =
      message.id;


    this.editingMessageText =
      message.content;


    this.editingMessageIndex =
      this.chatMessages.indexOf(
        message
      );

  }


  /* ====================================================================== */
  /* EDIT MESSAGE - HTML COMPATIBILITY                                     */
  /* ====================================================================== */

  startEditChatMessage(
    index: number
  ): void {

    if (
      index < 0 ||
      index >= this.chatMessages.length
    ) {

      return;

    }


    const message =
      this.chatMessages[index];


    if (
      !message ||
      message.isSystem ||
      message.sender !== this.userName
    ) {

      return;

    }


    this.editingMessageIndex =
      index;


    this.editingMessageId =
      message.id;


    this.editingMessageText =
      message.content;

  }


  /* ====================================================================== */
  /* SAVE EDITED MESSAGE                                                    */
  /* ====================================================================== */

  saveEditedMessage(): void {

    let message:
      ChatMessage | undefined;


    if (this.editingMessageId) {

      message =
        this.chatMessages.find(
          item =>
            item.id ===
            this.editingMessageId
        );

    }


    if (
      !message &&
      this.editingMessageIndex >= 0 &&
      this.editingMessageIndex <
        this.chatMessages.length
    ) {

      message =
        this.chatMessages[
          this.editingMessageIndex
        ];

    }


    if (
      !message ||
      message.isSystem ||
      message.sender !== this.userName
    ) {

      this.cancelEditChatMessage();

      return;

    }


    const updatedText =
      this.editingMessageText.trim();


    if (!updatedText) {

      return;

    }


    message.content =
      updatedText;


    message.time =
      new Date()
        .toLocaleTimeString(
          [],
          {
            hour: '2-digit',
            minute: '2-digit'
          }
        );


    this.cancelEditChatMessage();

  }


  /* ====================================================================== */
  /* SAVE EDITED MESSAGE - HTML NAME                                      */
  /* ====================================================================== */

  saveEditedChatMessage(): void {

    this.saveEditedMessage();

  }


  /* ====================================================================== */
  /* CANCEL EDIT                                                            */
  /* ====================================================================== */

  cancelEditMessage(): void {

    this.editingMessageId =
      null;


    this.editingMessageIndex =
      -1;


    this.editingMessageText =
      '';

  }


  cancelEditChatMessage(): void {

    this.cancelEditMessage();

  }


  /* ====================================================================== */
  /* DELETE MESSAGE                                                        */
  /* ====================================================================== */

  deleteMessage(
    message: ChatMessage
  ): void {

    if (
      !message ||
      message.isSystem ||
      message.sender !== this.userName
    ) {

      return;

    }


    this.chatMessages =
      this.chatMessages.filter(
        item =>
          item.id !==
          message.id
      );


    if (
      this.editingMessageId ===
      message.id
    ) {

      this.cancelEditMessage();

    }


    setTimeout(() => {

      this.scrollChatToBottom();

    }, 50);

  }


  /* ====================================================================== */
  /* DELETE MESSAGE - HTML NAME                                           */
  /* ====================================================================== */

  deleteChatMessage(
    index: number
  ): void {

    if (
      index < 0 ||
      index >= this.chatMessages.length
    ) {

      return;

    }


    const message =
      this.chatMessages[index];


    if (
      !message ||
      message.isSystem ||
      message.sender !== this.userName
    ) {

      return;

    }


    this.deleteMessage(
      message
    );

  }


  /* ====================================================================== */
  /* PEOPLE                                                                 */
  /* ====================================================================== */

 togglePeopleDrawer(): void {
  this.isPeopleOpen = !this.isPeopleOpen;

  if (this.isPeopleOpen) {
    this.loadParticipants();
  }
}


  /* ====================================================================== */
  /* MEETING MICROPHONE                                                     */
  /* ====================================================================== */

  toggleMeetingMic(): void {

    this.isMicOn =
      !this.isMicOn;


    if (this.mediaStream) {

      this.mediaStream
        .getAudioTracks()
        .forEach(track => {

          track.enabled = this.isMicOn;
        });
      }

      this.webSocketService.sendParticipantAction(this.meetingId,{
        type: 'MIC_STATUS',
        email: this.userEmail,
        name: this.userName,
        enabled: this.isMicOn
      });

    console.log('My microphone:',this.isMicOn? 'UNMUTED': 'MUTED');
  }


  /* ====================================================================== */
  /* MEETING CAMERA                                                         */
  /* ====================================================================== */

  async toggleMeetingCamera(): Promise<void> {

    this.isCameraOn =
      !this.isCameraOn;


    if (!this.mediaStream) {

      if (this.isCameraOn) {

        await this.initLobbyCamera();


        setTimeout(() => {

          this.attachMainVideo();

        }, 0);

      }


      return;

    }


    const tracks =
      this.mediaStream
        .getVideoTracks();


    if (this.isCameraOn) {

      if (tracks.length > 0) {

        tracks.forEach(track => {

          track.enabled =
            true;

        });

      }

      else {

        try {

          const videoStream =
            await navigator.mediaDevices
              .getUserMedia({

                video:
                  this.getVideoConstraint()

              });


          const videoTrack =
            videoStream
              .getVideoTracks()[0];


          if (!videoTrack) {

            throw new Error(
              'No camera video track received.'
            );

          }


          this.mediaStream.addTrack(
            videoTrack
          );

        }

        catch (error) {

          console.error(
            'Camera restart failed:',
            error
          );


          this.isCameraOn =
            false;


          return;

        }

      }


      setTimeout(() => {

        this.attachMainVideo();

      }, 0);

    }

    else {

      tracks.forEach(track => {

        track.enabled =
          false;

      });

    }

    this.webSocketService.sendParticipantAction(this.meetingId,{
    type: 'CAMERA_STATUS',
    email: this.userEmail,
    name: this.userName,
    enabled: this.isCameraOn});

  }


  /* ====================================================================== */
  /* SCREEN SHARE                                                           */
  /* ====================================================================== */

  async toggleScreenShare(): Promise<void> {

    if (this.isScreenSharing) {

      this.stopScreenSharing();

      return;

    }


    if (
      !navigator.mediaDevices ||
      !navigator.mediaDevices.getDisplayMedia
    ) {

      console.warn(
        'Screen sharing is not supported by this browser.'
      );

      return;

    }


    try {

      const stream =
        await navigator.mediaDevices
          .getDisplayMedia({

            video: true,

            audio: true

          });


      const videoTrack =
        stream.getVideoTracks()[0];


      if (!videoTrack) {

        this.stopMediaTracks(
          stream
        );

        return;

      }


      this.screenStream =
        stream;


      this.isScreenSharing =
        true;


      setTimeout(() => {

        this.attachScreenVideo();

      }, 0);


      videoTrack.onended =
        () => {

          this.stopScreenSharing();

        };

    }

    catch (error) {

      console.warn(
        'Screen share cancelled/failed:',
        error
      );


      this.isScreenSharing =
        false;

      this.screenStream =
        null;

    }

  }


  /* ====================================================================== */
  /* ATTACH SCREEN SHARE                                                    */
  /* ====================================================================== */

  private attachScreenVideo(): void {

    const video =
      this.screenShareRef
        ?.nativeElement;


    if (
      !video ||
      !this.screenStream
    ) {

      return;

    }


    video.srcObject =
      this.screenStream;

    video.muted =
      true;

    video.playsInline =
      true;


    video.play()
      .catch(error => {

        console.warn(
          'Screen share playback failed:',
          error
        );

      });

  }


  /* ====================================================================== */
  /* STOP SCREEN SHARE                                                      */
  /* ====================================================================== */

  private stopScreenSharing(): void {

    this.stopMediaTracks(
      this.screenStream
    );


    this.screenStream =
      null;


    this.isScreenSharing =
      false;


    const video =
      this.screenShareRef
        ?.nativeElement;


    if (video) {

      video.pause();

      video.srcObject =
        null;

    }

  }


  /* ====================================================================== */
  /* RAISE HAND                                                             */
  /* ====================================================================== */

  toggleHandRaise(): void {

    this.isHandRaised =
      !this.isHandRaised;


    if (this.isHandRaised) {

      this.triggerReaction(
        '✋'
      );

    }

  }


  /* ====================================================================== */
  /* RECORDING UI                                                           */
  /* ====================================================================== */

  toggleRecording(): void {

    this.isRecording =
      !this.isRecording;

  }


  /* ====================================================================== */
  /* EMOJI PICKER                                                           */
  /* ====================================================================== */

  toggleEmojiPicker(): void {

    this.isEmojiPickerOpen =
      !this.isEmojiPickerOpen;

  }


  /* ====================================================================== */
  /* REACTION                                                               */
  /* ====================================================================== */

  triggerReaction(
    emoji: string
  ): void {

    const id =
      Date.now();


    this.activeReactions.push({

      id,

      emoji

    });


    this.isEmojiPickerOpen =
      false;


    setTimeout(() => {

      this.activeReactions =
        this.activeReactions.filter(
          reaction =>
            reaction.id !== id
        );

    }, 2000);

  }


  /* ====================================================================== */
  /* USER INITIALS                                                          */
  /* ====================================================================== */

  getUserInitials(): string {

    if (!this.userName) {

      return '';

    }


    const parts =
      this.userName
        .trim()
        .split(/\s+/);


    if (parts.length >= 2) {

      return (
        parts[0][0] +
        parts[1][0]
      ).toUpperCase();

    }


    return this.userName
      .slice(0, 2)
      .toUpperCase();

  }


  /* ====================================================================== */
  /* COPY MEETING LINK                                                      */
  /* ====================================================================== */

  copyMeetingLink(): void {

    const link =
      window.location.href;


    if (navigator.clipboard) {

      navigator.clipboard
        .writeText(link)
        .then(() => {

          console.log(
            'Meeting link copied.'
          );

        })
        .catch(() => {});

    }

  }


  /* ====================================================================== */
  /* LEAVE MEETING                                                          */
  /* ====================================================================== */

  onLeaveMeeting(): void {

    this.cleanupStreams();


    if (this.dialogRef) {

      this.dialogRef.close();

      return;

    }


    this.router.navigate([
      '/layout/meeting-landing'
    ]);

  }


  /* ====================================================================== */
  /* CANCEL DIALOG                                                          */
  /* ====================================================================== */

  onCancelDialog(): void {

    this.cleanupStreams();


    if (this.dialogRef) {

      this.dialogRef.close();

      return;

    }


    this.router.navigate([
      '/layout/meeting-landing'
    ]);

  }


  /* ====================================================================== */
  /* STOP MEDIA TRACKS                                                      */
  /* ====================================================================== */

  private stopMediaTracks(
    stream: MediaStream | null
  ): void {

    if (!stream) {

      return;

    }


    stream
      .getTracks()
      .forEach(track => {

        try {

          track.stop();

        }

        catch {

          // Ignore cleanup errors.

        }

      });

  }


  /* ====================================================================== */
  /* CLEANUP                                                                */
  /* ====================================================================== */

  private cleanupStreams(): void {

    if (this.timerInterval) {

      clearInterval(
        this.timerInterval
      );


      this.timerInterval =
        null;

    }


    this.stopMediaTracks(
      this.mediaStream
    );


    this.stopMediaTracks(
      this.screenStream
    );


    this.mediaStream =
      null;


    this.screenStream =
      null;


    this.isScreenSharing =
      false;


    this.isRecording =
      false;


    this.isEmojiPickerOpen =
      false;


    this.isChatOpen =
      false;


    this.isPeopleOpen =
      false;


    /*
     * Reset Add Participants UI.
     */
    


    this.unreadChatCount =
      0;


    this.participantCount =
      0;


    this.participantMicStates =
      [];


    this.editingMessageId =
      null;


    this.editingMessageIndex =
      -1;


    this.editingMessageText =
      '';


    const lobbyVideo =
      this.lobbyVideoRef
        ?.nativeElement;


    if (lobbyVideo) {

      lobbyVideo.pause();

      lobbyVideo.srcObject =
        null;

    }


    const mainVideo =
      this.mainVideoRef
        ?.nativeElement;


    if (mainVideo) {

      mainVideo.pause();

      mainVideo.srcObject =
        null;

    }


    const screenVideo =
      this.screenShareRef
        ?.nativeElement;


    if (screenVideo) {

      screenVideo.pause();

      screenVideo.srcObject =
        null;

    }

    // Close WebRTC connections
this.WebRTCService.closeConnection();

// Disconnect meeting WebSocket
this.webSocketService.disconnect();

// Clear remote participants
this.remoteParticipants = [];

  }


  /* ====================================================================== */
  /* DESTROY                                                                */
  /* ====================================================================== */

  ngOnDestroy(): void {

    this.cleanupStreams();

  }

}