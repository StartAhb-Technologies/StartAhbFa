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
import { ChatService } from 'src/app/modules/chat/components/chat.service';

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
  /* HOST / RECORDING POPUP                                                 */
  /* ====================================================================== */

  /**
   * Frontend UI permission state.
   * The backend should remain the final authority for recording permission.
   */
  isHost = false;
  currentUserEmail = '';

  recordingPopupVisible = false;
  recordingPopupType: 'warning' | 'success' = 'warning';
  recordingPopupTitle = '';
  recordingPopupMessage = '';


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
  private mediaRecorder: MediaRecorder | null = null;

   private recordedChunks: Blob[] = [];

   private currentRecordingId: number | null = null;
   private recordingStream: MediaStream | null = null;

   // Dynamic recording compositor. Supports Record->Share and Share->Record.
   private recordingCanvas: HTMLCanvasElement | null = null;
   private recordingCanvasContext: CanvasRenderingContext2D | null = null;
   private recordingAnimationFrame: number | null = null;
   private recordingCameraVideo: HTMLVideoElement | null = null;
   private recordingScreenVideo: HTMLVideoElement | null = null;
   private recordingScreenStream: MediaStream | null = null;
   private recordingAudioContext: AudioContext | null = null;
   private recordingAudioDestination: MediaStreamAudioDestinationNode | null = null;
   private recordingScreenAudioSource: MediaStreamAudioSourceNode | null = null;
   private recordingScreenAudioStream: MediaStream | null = null;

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
  

  /*
   * Participants returned by the backend.
   */
  participants: any[] = [];

  /*
   * Add-participant request / notification state.
   */
  isAddingParticipant = false;
  participantNotificationMessage = '';
  participantNotificationType: 'success' | 'error' = 'success';
  private participantNotificationTimer: ReturnType<typeof setTimeout> | null = null;


isRemovingParticipant = false;
removingParticipantEmail = '';
  /* ====================================================================== */
/* VIEW                                                                   */
/* ====================================================================== */

activeView: MeetingView = 'speaker';

isViewMenuOpen = false;


/* ====================================================================== */
/* GALLERY PARTICIPANT MAXIMIZE                                           */
/* ====================================================================== */


  


/*
 * GALLERY PARTICIPANT SELECTION
 *
 * null = no participant is maximized.
 * number = index of the participant currently maximized.
 */
selectedParticipantIndex: number | null = null;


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

    private chatService: ChatService,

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
         // =====================================================
// CHECK WHETHER CURRENT USER CREATED THIS MEETING
// =====================================================

const hostMeetings = JSON.parse(
  localStorage.getItem('hostCreatedMeetings') || '[]'
);

this.isHost =
  hostMeetings.includes(this.meetingId);

console.log(
  'Meeting ID:',
  this.meetingId
);

console.log(
  'Frontend Host:',
  this.isHost
);

          this.meetingTitle =
            response?.title ||
            this.meetingTitle ||
            'Meeting';

          // Resolve host information returned by the meeting API.
          this.resolveHostStatus(response);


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
onJoinMeetingRoom(): void {

  this.currentStage =
    'meeting';

  this.isViewMenuOpen =
    false;

  this.isEmojiPickerOpen =
    false;

  this.isChatOpen =
    false;

  this.isPeopleOpen =
    false;

  this.isAddParticipantsOpen =
    false;

  this.participantToAdd =
    '';

  /*
   * Current user is the first participant.
   */
  this.participantCount =
    1;

  /*
   * Reset old participant UI states.
   */
  this.participants =
    [];

  this.participantMicStates =
    [];

  /*
   * Load actual participants from backend.
   */
  this.loadParticipants();


  if (this.dialogRef) {

    this.dialogRef.updateSize(
      '100vw',
      '100vh'
    );

    this.dialogRef.addPanelClass(
      'fullscreen-meeting-dialog'
    );

  }


  setTimeout(() => {

    this.attachMainVideo();

  }, 0);


  this.startMeetingTimer();

  this.initMeetingChat();
/*
 * Start real-time chat only after entering Stage 3.
 */
this.connectMeetingChat();
}
/* ====================================================================== */
/* REAL-TIME MEETING CHAT                                                  */
/* ====================================================================== */

connectMeetingChat(): void {

  if (!this.meetingId) {

    console.warn(
      'Cannot connect meeting chat: meeting ID is missing.'
    );

    return;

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


  console.log(
    'Connecting to meeting chat:',
    this.meetingId
  );


  this.chatService
    .connectToMeeting(this.meetingId);


  this.chatService
    .subscribeToMeetingMessages()
    .subscribe({

      next: (message: any) => {

        if (!message) {

          return;

        }


        /*
         * Backend ChatMessageDto:
         *
         * senderName
         * message
         * sentAt
         *
         * Convert it to the existing UI ChatMessage structure.
         */

        const senderName =
          message.senderName ||
          'Unknown User';


        const content =
          message.message ||
          '';


        if (!content.trim()) {

          return;

        }


        const sentAt =
          message.sentAt
            ? new Date(message.sentAt)
            : new Date();


        const timeStr =
          sentAt.toLocaleTimeString(
            [],
            {
              hour: '2-digit',
              minute: '2-digit'
            }
          );


        const incomingMessage:
          ChatMessage = {

          id:
            `ws-${Date.now()}-${Math.random()
              .toString(36)
              .slice(2, 8)}`,

          sender:
            senderName,

          avatar:
            this.getNameInitials(
              senderName
            ),

          content:
            content,

          time:
            timeStr,

          isSystem:
            false

        };


        /*
         * The backend broadcasts the message to everyone,
         * including the sender.
         *
         * Therefore the sender's own message must NOT be
         * added locally before WebSocket delivery.
         */

        this.addIncomingChatMessage(
          incomingMessage
        );

      },

      error: (error: any) => {

        console.error(
          'Meeting chat subscription error:',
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

            this.inactiveParticipants =
              notJoined
                .filter((participant: any) => {

                  const email =
                    participant?.email
                      ?.trim()
                      .toLowerCase();

                  return (
                    email &&
                    email !== currentUserEmail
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
  this.participantCount = this.activeParticipants.length;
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

      }
    );


  if (participantAlreadyExists) {

    this.showParticipantNotification(
      'Participant already exists in the meeting.',
      'error'
    );

    return;

  }


  /*
   * Prevent the currently logged-in user
   * from being added again.
   *
   * userName is already being displayed as
   * the current user's name in your People panel.
   */
  const currentUser =
    (this.userName || '')
      .trim()
      .toLowerCase();


  if (
    currentUser &&
    currentUser === participant.toLowerCase()
  ) {

    this.showParticipantNotification(
      'You are already in the meeting.',
      'error'
    );

    return;

  }


  this.isAddingParticipant =
    true;

  this.clearParticipantNotification();


  this.meetingService

    .addParticipants(
      this.meetingId,
      [participant]
    )

    .subscribe({

      next:
        (response: any[]) => {

          console.log(
            'Participant added successfully:',
            response
          );


          this.participantToAdd =
            '';

          this.isAddParticipantsOpen =
            false;

          this.isAddingParticipant =
            false;


          /*
           * Reload the actual participant list
           * from the backend.
           */
          this.loadParticipants();


          this.showParticipantNotification(
            'Participant successfully added to the meeting.',
            'success'
          );

        },


      error:
        (error: any) => {

          console.error(
            'Failed to add participant:',
            error
          );


          this.isAddingParticipant =
            false;


          this.showParticipantNotification(
            this.extractParticipantError(error),
            'error'
          );

        }

    });

}
/* ====================================================================== */
/* REMOVE / KICK PARTICIPANT                                             */
/* ====================================================================== */

removeParticipant(participant: any): void {

  const email =
    String(participant?.email || '').trim();

  if (
    !email ||
    !this.meetingId ||
    this.isRemovingParticipant
  ) {
    return;
  }

  this.isRemovingParticipant = true;
  this.removingParticipantEmail = email;

  this.clearParticipantNotification();

  this.meetingService
    .removeParticipants(
      this.meetingId,
      [email]
    )
    .subscribe({

      next: () => {

        console.log(
          'Participant removed successfully:',
          email
        );

        /*
         * Reload participants from DB.
         * This also updates the participant count.
         */
        this.loadParticipants();

        this.isRemovingParticipant = false;
        this.removingParticipantEmail = '';

        this.showParticipantNotification(
          'Participant has been removed from the meeting.',
          'success'
        );

      },

      error: (error: any) => {

        console.error(
          'Failed to remove participant:',
          error
        );

        this.isRemovingParticipant = false;
        this.removingParticipantEmail = '';

        this.showParticipantNotification(
          this.extractParticipantRemoveError(error),
          'error'
        );

      }

    });

}

private extractParticipantRemoveError(error: any): string {

  if (typeof error?.error === 'string') {
    return error.error;
  }

  if (error?.error?.message) {
    return error.error.message;
  }

  if (error?.message) {
    return error.message;
  }

  return 'Unable to remove participant. Please try again.';
}
  /* ====================================================================== */
  /* PARTICIPANT NOTIFICATION                                               */
  /* ====================================================================== */

private showParticipantNotification(
  message: string,
  type: 'success' | 'error'
): void {

  this.participantNotificationMessage =
    message;

  this.participantNotificationType =
    type;


  if (this.participantNotificationTimer) {

    clearTimeout(
      this.participantNotificationTimer
    );

  }


  this.participantNotificationTimer =
    setTimeout(() => {

      this.clearParticipantNotification();

    }, 3500);

}


private clearParticipantNotification(): void {

  this.participantNotificationMessage =
    '';

  this.participantNotificationTimer =
    null;

}


private extractParticipantError(
  error: any
): string {

  if (
    typeof error?.error === 'string'
  ) {

    return error.error;

  }


  if (error?.error?.message) {

    return error.error.message;

  }


  if (error?.message) {

    return error.message;

  }


  return 'Unable to add participant. Please try again.';

}


  /* ====================================================================== */
  /* CANCEL ADD PARTICIPANTS                                                */
  /* ====================================================================== */

cancelAddParticipants(): void {

  if (this.isAddingParticipant) {

    return;

  }


  this.participantToAdd =
    '';

  this.isAddParticipantsOpen =
    false;

}



  /* ====================================================================== */
  /* PEOPLE - OTHER PARTICIPANT MUTE/UNMUTE                                */
  /* ====================================================================== */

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

getParticipantInitials(email: string): string {

  if (!email) {
    return 'P';
  }

  const name =
    email
      .split('@')[0]
      .trim();

  if (!name) {
    return 'P';
  }

  const parts =
    name
      .split(/[._\s-]+/)
      .filter(Boolean);

  if (parts.length >= 2) {

    return (
      parts[0].charAt(0) +
      parts[1].charAt(0)
    ).toUpperCase();

  }

  return name
    .substring(0, 2)
    .toUpperCase();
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

  /*
   * Whenever we leave Gallery view,
   * remove any maximized participant.
   */
  if (view !== 'gallery') {

    this.selectedParticipantIndex =
      null;

  }

}


/* ====================================================================== */
/* GALLERY PARTICIPANT MAXIMIZE                                           */
/* ====================================================================== */

selectGalleryParticipant(index: number): void {

  this.selectedParticipantIndex =
    index;

}


clearSelectedParticipant(): void {

  this.selectedParticipantIndex =
    null;

}
/* ====================================================================== */
/* GALLERY - MAXIMIZE PARTICIPANT                                        */
/* ====================================================================== */

selectParticipant(index: number): void {

  if (
    index < 0 ||
    index >= this.participants.length
  ) {

    return;

  }

  /*
   * Clicking the already maximized participant
   * restores the normal Gallery view.
   */
  if (
    this.selectedParticipantIndex === index
  ) {

    this.selectedParticipantIndex =
      null;

    return;

  }

  /*
   * Maximize the selected participant.
   */
  this.selectedParticipantIndex =
    index;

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
sendChatMessage(): void {

  if (
    this.editingMessageId ||
    this.editingMessageIndex >= 0
  ) {

    this.saveEditedChatMessage();

    return;

  }


  const message =
    this.newChatMessage.trim();


  if (!message) {

    return;

  }


  if (!this.meetingId) {

    console.warn(
      'Cannot send chat message: meeting ID is missing.'
    );

    return;

  }


  /*
   * Send through STOMP/WebSocket.
   *
   * The backend will:
   *
   * 1. authenticate the sender
   * 2. save the message in chat_messages
   * 3. broadcast it to /topic/meeting/{meetingId}/chat
   *
   * The subscribed callback above will then add it
   * to the UI.
   */
  this.chatService
    .sendMeetingMessage(
      this.meetingId,
      message
    );


  this.newChatMessage =
    '';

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
/* RECORDING                                                              */
/* ====================================================================== */

async toggleRecording(): Promise<void> {

  // The backend is the final authority for recording permission.
  // Do not block the request using the frontend isHost flag.
  if (this.isRecording) {
    await this.stopMeetingRecording();
    return;
  }

  await this.startMeetingRecording();

}


/* ====================================================================== */
/* HOST STATUS                                                            */
/* ====================================================================== */

/* ====================================================================== */
/* HOST STATUS                                                            */
/* ====================================================================== */

private resolveHostStatus(response: any): void {

  // =====================================================
  // 1. FIRST CHECK: FRONTEND STORED HOST MEETINGS
  // =====================================================

  let hostMeetings: string[] = [];

  try {

    hostMeetings = JSON.parse(
      localStorage.getItem('hostCreatedMeetings') || '[]'
    );

  } catch (error) {

    console.warn(
      'Unable to read hostCreatedMeetings from localStorage:',
      error
    );

    hostMeetings = [];

  }


  const currentMeetingId =
    String(this.meetingId || '').trim();


  const createdByCurrentUser =
    hostMeetings.includes(
      currentMeetingId
    );


  // =====================================================
  // 2. IF THIS BROWSER CREATED THE MEETING
  //    KEEP HOST PERMISSION
  // =====================================================

  if (createdByCurrentUser) {

    this.isHost = true;

    console.log(
      '================================='
    );

    console.log(
      'HOST DETECTED FROM FRONTEND'
    );

    console.log(
      'Meeting ID:',
      currentMeetingId
    );

    console.log(
      'Is Host:',
      this.isHost
    );

    console.log(
      '================================='
    );

    return;
  }


  // =====================================================
  // 3. CHECK BACKEND RESPONSE
  // =====================================================

  const explicitIsHost =
    response?.isHost;


  if (
    typeof explicitIsHost === 'boolean'
  ) {

    this.isHost =
      explicitIsHost;

    console.log(
      'Host status from backend:',
      this.isHost
    );

    return;
  }


  // =====================================================
  // 4. CHECK HOST EMAIL
  // =====================================================

  const hostEmail =
    String(
      response?.hostEmail ||
      response?.host?.email ||
      response?.creatorEmail ||
      response?.createdByEmail ||
      response?.ownerEmail ||
      ''
    )
      .trim()
      .toLowerCase();


  if (
    hostEmail &&
    this.currentUserEmail
  ) {

    this.isHost =
      hostEmail ===
      this.currentUserEmail;

    console.log(
      'Host email:',
      hostEmail
    );

    console.log(
      'Current user email:',
      this.currentUserEmail
    );

    console.log(
      'Is Host:',
      this.isHost
    );

    return;
  }


  // =====================================================
  // 5. CHECK HOST NAME
  // =====================================================

  const hostName =
    String(
      response?.hostName ||
      response?.host?.name ||
      response?.creatorName ||
      response?.createdByName ||
      response?.ownerName ||
      ''
    )
      .trim()
      .toLowerCase();


  const currentName =
    this.userName
      .trim()
      .toLowerCase();


  if (
    hostName &&
    currentName
  ) {

    this.isHost =
      hostName ===
      currentName;

    console.log(
      'Host name:',
      hostName
    );

    console.log(
      'Current user:',
      currentName
    );

    console.log(
      'Is Host:',
      this.isHost
    );

    return;
  }


  // =====================================================
  // 6. CHECK ROLE
  // =====================================================

  const role =
    String(
      response?.role ||
      response?.userRole ||
      ''
    )
      .trim()
      .toUpperCase();


  if (role === 'HOST') {

    this.isHost = true;

    console.log(
      'Host detected from role.'
    );

    return;
  }


  // =====================================================
  // 7. NO HOST INFORMATION
  // =====================================================

  this.isHost = false;

  console.log(
    '================================='
  );

  console.log(
    'HOST COULD NOT BE IDENTIFIED'
  );

  console.log(
    'Meeting ID:',
    currentMeetingId
  );

  console.log(
    'Is Host:',
    this.isHost
  );

  console.log(
    '================================='
  );
}

/* ====================================================================== */
/* RECORDING POPUPS                                                       */
/* ====================================================================== */

private showRecordingWarning(): void {

  this.recordingPopupType =
    'warning';

  this.recordingPopupTitle =
    'Only host can record';

  this.recordingPopupMessage =
    'You are not allowed to record this meeting. Only the host can start recording.';

  this.recordingPopupVisible =
    true;

}


private showRecordingSuccess(): void {

  this.recordingPopupType =
    'success';

  this.recordingPopupTitle =
    'Recording saved successfully';

  this.recordingPopupMessage =
    'The meeting recording has been saved and will be available in your recordings.';

  this.recordingPopupVisible =
    true;

}


closeRecordingPopup(): void {

  this.recordingPopupVisible =
    false;

}


/* ====================================================================== */
/* START RECORDING                                                        */
/* ====================================================================== */

private async startMeetingRecording(): Promise<void> {

  /*
   * The backend remains the final authority for recording permission.
   * We intentionally do not block this request using isHost.
   */
  if (!this.mediaStream) {
    alert('Camera and microphone are not ready.');
    return;
  }

  if (
    this.mediaRecorder &&
    this.mediaRecorder.state !== 'inactive'
  ) {
    return;
  }

  this.recordedChunks = [];
  this.currentRecordingId = null;

  let mimeType = '';

  if (
    MediaRecorder.isTypeSupported(
      'video/webm;codecs=vp9,opus'
    )
  ) {
    mimeType = 'video/webm;codecs=vp9,opus';
  } else if (
    MediaRecorder.isTypeSupported(
      'video/webm;codecs=vp8,opus'
    )
  ) {
    mimeType = 'video/webm;codecs=vp8,opus';
  } else if (
    MediaRecorder.isTypeSupported(
      'video/webm'
    )
  ) {
    mimeType = 'video/webm';
  } else {
    alert('Your browser does not support video recording.');
    return;
  }

  this.meetingService
    .startRecording(this.meetingId)
    .subscribe({

      next: async (recording: any) => {

        console.log(
          'Backend recording started:',
          recording
        );

        if (!recording?.id) {
          alert('Could not create recording.');
          return;
        }

        this.currentRecordingId =
          Number(recording.id);

        try {

          /*
           * ONE STABLE OUTPUT STREAM
           *
           * The MediaRecorder records this canvas for the whole
           * recording. The canvas itself switches dynamically between
           * camera and screen when screen sharing starts/stops.
           *
           * Therefore both orders work:
           *
           * 1. Record -> Share Screen
           * 2. Share Screen -> Record
           */
          this.recordingStream =
            await this.createDynamicRecordingStream();

          if (
            !this.recordingStream
              .getVideoTracks()
              .length
          ) {
            throw new Error(
              'No video track was created for recording.'
            );
          }

          console.log(
            'Recording output tracks:',
            this.recordingStream
              .getTracks()
              .map(track => ({
                kind: track.kind,
                label: track.label,
                readyState: track.readyState
              }))
          );

          this.mediaRecorder =
            new MediaRecorder(
              this.recordingStream,
              {
                mimeType
              }
            );

          this.mediaRecorder.ondataavailable =
            (event: BlobEvent) => {

              if (
                event.data &&
                event.data.size > 0
              ) {
                this.recordedChunks.push(
                  event.data
                );
              }
            };

          this.mediaRecorder.onstart = () => {

            console.log(
              '===== MEDIA RECORDER STARTED ====='
            );

            console.log(
              'Screen sharing at start:',
              this.isScreenSharing
            );

            console.log(
              'screenStream at start:',
              this.screenStream
            );
          };

          this.mediaRecorder.onstop = () => {

            console.log(
              '===== MEDIA RECORDER STOPPED ====='
            );

            /*
             * Cleanup happens after MediaRecorder has produced its
             * final dataavailable event.
             */
            this.cleanupDynamicRecording();

            this.uploadRecordedVideo();
          };

          this.mediaRecorder.onerror =
            (event: Event) => {

              console.error(
                'MediaRecorder error:',
                event
              );
            };

          this.mediaRecorder.start(1000);

          this.isRecording =
            true;

          console.log(
            '===== RECORDING STARTED SUCCESSFULLY ====='
          );
        }

        catch (error: any) {

          console.error(
            'Recording setup failed:',
            error
          );

          this.isRecording = false;
          this.mediaRecorder = null;
          this.currentRecordingId = null;

          this.cleanupDynamicRecording();

          alert(
            error?.message ||
            'Unable to start recording.'
          );
        }
      },

      error: (error: any) => {

        console.error(
          'Backend start recording failed:',
          error
        );

        this.isRecording = false;
        this.mediaRecorder = null;
        this.currentRecordingId = null;

        const backendMessage =
          String(
            error?.error?.message ||
            error?.error ||
            error?.message ||
            ''
          ).trim();

        const normalizedMessage =
          backendMessage.toLowerCase();

        if (
          error?.status === 401 ||
          error?.status === 403 ||
          normalizedMessage.includes('only the host') ||
          normalizedMessage.includes('host can record') ||
          normalizedMessage.includes('not authorized') ||
          normalizedMessage.includes('forbidden')
        ) {
          this.isHost = false;
          this.showRecordingWarning();
          return;
        }

        alert(
          backendMessage ||
          'Unable to start recording. Please try again.'
        );
      }
    });
}


/* ====================================================================== */
/* DYNAMIC RECORDING STREAM                                               */
/* ====================================================================== */

private async createDynamicRecordingStream():
  Promise<MediaStream> {

  const canvas =
    document.createElement('canvas');

  canvas.width = 1280;
  canvas.height = 720;

  const context =
    canvas.getContext('2d');

  if (!context) {
    throw new Error(
      'Unable to create recording canvas.'
    );
  }

  this.recordingCanvas =
    canvas;

  this.recordingCanvasContext =
    context;


  /*
   * Camera source exists immediately.
   */
  this.recordingCameraVideo =
    this.createRecordingVideoElement(
      this.mediaStream
    );


  /*
   * Screen source starts empty if the user has not shared yet.
   * It is attached dynamically by syncRecordingScreenVideo().
   */
  this.recordingScreenVideo =
    document.createElement('video');

  this.recordingScreenVideo.autoplay = true;
  this.recordingScreenVideo.muted = true;
  this.recordingScreenVideo.playsInline = true;
  this.recordingScreenVideo.setAttribute(
    'playsinline',
    ''
  );


  this.syncRecordingScreenVideo();


  /*
   * Start drawing before MediaRecorder starts.
   */
  this.startDynamicRecordingCanvasLoop();


  const outputStream =
    canvas.captureStream(30);


  /*
   * Microphone is added immediately.
   * Screen audio is attached dynamically when screen sharing starts.
   */
  const audioTrack =
    await this.createDynamicRecordingAudioTrack();

  if (audioTrack) {
    outputStream.addTrack(
      audioTrack
    );
  }


  return outputStream;
}


/* ====================================================================== */
/* RECORDING VIDEO SOURCE                                                 */
/* ====================================================================== */

private createRecordingVideoElement(
  stream: MediaStream | null
): HTMLVideoElement | null {

  if (!stream) {
    return null;
  }

  const video =
    document.createElement('video');

  video.autoplay = true;
  video.muted = true;
  video.playsInline = true;

  video.setAttribute(
    'playsinline',
    ''
  );

  video.srcObject =
    stream;

  video.play()
    .catch(() => {});

  return video;
}


/* ====================================================================== */
/* SYNC SCREEN VIDEO                                                      */
/* ====================================================================== */

private syncRecordingScreenVideo(): void {

  if (!this.recordingScreenVideo) {
    return;
  }


  /*
   * The current screenStream may change from:
   *
   * null -> getDisplayMedia stream
   * getDisplayMedia stream -> null
   *
   * We compare object references so the recording source changes
   * immediately when the user starts/stops sharing.
   */
  if (
    this.recordingScreenStream ===
    this.screenStream
  ) {
    return;
  }


  this.recordingScreenVideo.pause();

  this.recordingScreenVideo.srcObject =
    null;


  this.recordingScreenStream =
    this.screenStream;


  if (
    this.recordingScreenStream
  ) {

    const liveVideoTracks =
      this.recordingScreenStream
        .getVideoTracks()
        .filter(
          track =>
            track.readyState === 'live'
        );


    if (liveVideoTracks.length) {

      /*
       * IMPORTANT:
       * This is the actual getDisplayMedia() video track.
       */
      this.recordingScreenVideo.srcObject =
        new MediaStream(
          liveVideoTracks
        );

      this.recordingScreenVideo.play()
        .catch(() => {});

      console.log(
        'RECORDING: screen source attached',
        liveVideoTracks.map(track => ({
          label: track.label,
          readyState: track.readyState,
          settings: track.getSettings()
        }))
      );
    }
  }
}


/* ====================================================================== */
/* DYNAMIC RECORDING CANVAS                                               */
/* ====================================================================== */

private startDynamicRecordingCanvasLoop(): void {

  const drawFrame =
    () => {

      if (
        !this.recordingCanvas ||
        !this.recordingCanvasContext
      ) {
        return;
      }


      /*
       * THIS LINE MAKES BOTH ORDERS WORK.
       *
       * If recording started first, screenStream changes from null
       * to a real MediaStream when Share Screen is clicked.
       *
       * If screen sharing started first, the stream is already here.
       */
      this.syncRecordingScreenVideo();


      const canvas =
        this.recordingCanvas;

      const context =
        this.recordingCanvasContext;

      const width =
        canvas.width;

      const height =
        canvas.height;

      const screenVideo =
        this.recordingScreenVideo;

      const cameraVideo =
        this.recordingCameraVideo;


      context.clearRect(
        0,
        0,
        width,
        height
      );


      /*
       * ================================================================
       * SCREEN SHARING ACTIVE
       * ================================================================
       */
      if (
        this.screenStream &&
        screenVideo &&
        screenVideo.readyState >= 2 &&
        screenVideo.videoWidth > 0 &&
        screenVideo.videoHeight > 0
      ) {

        /*
         * Keep the COMPLETE selected screen/window/tab.
         * No cropping.
         */
        this.drawRecordingVideoContain(
          context,
          screenVideo,
          width,
          height
        );


        /*
         * Camera overlay.
         */
        if (
          cameraVideo &&
          this.isCameraOn &&
          cameraVideo.readyState >= 2 &&
          cameraVideo.videoWidth > 0 &&
          cameraVideo.videoHeight > 0
        ) {

          const cameraWidth =
            Math.round(
              width * 0.20
            );

          const cameraHeight =
            Math.round(
              cameraWidth *
              cameraVideo.videoHeight /
              cameraVideo.videoWidth
            );

          const margin =
            18;


          context.save();

          context.fillStyle =
            'rgba(0,0,0,0.45)';

          context.fillRect(
            width -
              cameraWidth -
              margin -
              4,
            height -
              cameraHeight -
              margin -
              4,
            cameraWidth + 8,
            cameraHeight + 8
          );


          /*
           * Mirror camera overlay.
           */
          context.translate(
            width -
              margin -
              cameraWidth,
            height -
              margin
          );

          context.scale(
            -1,
            1
          );

          context.drawImage(
            cameraVideo,
            0,
            -cameraHeight,
            cameraWidth,
            cameraHeight
          );

          context.restore();
        }

      }


      /*
       * ================================================================
       * NO SCREEN SHARING
       * ================================================================
       *
       * This is also the state used when:
       *
       * Record -> later Share Screen
       *
       * Before Share Screen begins, camera is recorded.
       */
      else if (
        cameraVideo &&
        cameraVideo.readyState >= 2 &&
        cameraVideo.videoWidth > 0 &&
        cameraVideo.videoHeight > 0
      ) {

        context.save();

        context.translate(
          width,
          0
        );

        context.scale(
          -1,
          1
        );

        context.drawImage(
          cameraVideo,
          0,
          0,
          width,
          height
        );

        context.restore();
      }


      /*
       * Continue forever until recording is stopped.
       */
      this.recordingAnimationFrame =
        requestAnimationFrame(
          drawFrame
        );
    };


  drawFrame();
}


/* ====================================================================== */
/* DRAW COMPLETE VIDEO WITHOUT CROPPING                                   */
/* ====================================================================== */

private drawRecordingVideoContain(
  context: CanvasRenderingContext2D,
  video: HTMLVideoElement,
  width: number,
  height: number
): void {

  const sourceWidth =
    video.videoWidth;

  const sourceHeight =
    video.videoHeight;

  if (
    !sourceWidth ||
    !sourceHeight
  ) {
    return;
  }


  const scale =
    Math.min(
      width / sourceWidth,
      height / sourceHeight
    );

  const drawWidth =
    sourceWidth * scale;

  const drawHeight =
    sourceHeight * scale;

  const x =
    (width - drawWidth) / 2;

  const y =
    (height - drawHeight) / 2;


  context.fillStyle =
    '#000';

  context.fillRect(
    0,
    0,
    width,
    height
  );


  context.drawImage(
    video,
    x,
    y,
    drawWidth,
    drawHeight
  );
}


/* ====================================================================== */
/* DYNAMIC RECORDING AUDIO                                                */
/* ====================================================================== */

private async createDynamicRecordingAudioTrack():
  Promise<MediaStreamTrack | null> {

  const AudioContextClass =
    window.AudioContext ||
    (window as any).webkitAudioContext;

  if (!AudioContextClass) {
    return null;
  }


  const audioContext:
    AudioContext =
    new AudioContextClass();

  this.recordingAudioContext =
    audioContext;


  if (
    audioContext.state === 'suspended'
  ) {
    await audioContext.resume();
  }


  const destination =
    audioContext.createMediaStreamDestination();

  this.recordingAudioDestination =
    destination;


  /*
   * Microphone.
   */
  const microphoneTrack =
    this.mediaStream
      ?.getAudioTracks()[0];

  if (microphoneTrack) {

    const microphoneSource =
      audioContext.createMediaStreamSource(
        new MediaStream([
          microphoneTrack
        ])
      );

    microphoneSource.connect(
      destination
    );
  }


  /*
   * Current screen audio, if screen sharing already exists.
   */
  this.syncRecordingScreenAudio();


  return (
    destination.stream
      .getAudioTracks()[0] ||
    null
  );
}


/* ====================================================================== */
/* SYNC SCREEN AUDIO                                                      */
/* ====================================================================== */

private syncRecordingScreenAudio(): void {

  const context =
    this.recordingAudioContext;

  const destination =
    this.recordingAudioDestination;

  if (
    !context ||
    !destination
  ) {
    return;
  }


  if (
    this.recordingScreenAudioStream ===
    this.screenStream
  ) {
    return;
  }


  if (
    this.recordingScreenAudioSource
  ) {

    try {
      this.recordingScreenAudioSource.disconnect();
    } catch {
      // Ignore disconnect errors.
    }

    this.recordingScreenAudioSource =
      null;
  }


  this.recordingScreenAudioStream =
    this.screenStream;


  const screenAudioTrack =
    this.screenStream
      ?.getAudioTracks()
      .find(
        track =>
          track.readyState === 'live'
      );

  if (!screenAudioTrack) {
    return;
  }


  try {

    const audioStream =
      new MediaStream([
        screenAudioTrack
      ]);

    this.recordingScreenAudioSource =
      context.createMediaStreamSource(
        audioStream
      );

    this.recordingScreenAudioSource.connect(
      destination
    );

    console.log(
      'RECORDING: screen audio attached'
    );

  } catch (error) {

    console.warn(
      'Could not attach screen audio:',
      error
    );
  }
}


/* ====================================================================== */
/* CLEAN DYNAMIC RECORDING                                                */
/* ====================================================================== */

private cleanupDynamicRecording(): void {

  if (
    this.recordingAnimationFrame !== null
  ) {

    cancelAnimationFrame(
      this.recordingAnimationFrame
    );

    this.recordingAnimationFrame =
      null;
  }


  if (
    this.recordingScreenAudioSource
  ) {

    try {
      this.recordingScreenAudioSource.disconnect();
    } catch {
      // Ignore disconnect errors.
    }

    this.recordingScreenAudioSource =
      null;
  }


  this.recordingScreenAudioStream =
    null;

  this.recordingScreenStream =
    null;


  if (this.recordingScreenVideo) {

    this.recordingScreenVideo.pause();

    this.recordingScreenVideo.srcObject =
      null;

    this.recordingScreenVideo =
      null;
  }


  if (this.recordingCameraVideo) {

    this.recordingCameraVideo.pause();

    this.recordingCameraVideo.srcObject =
      null;

    this.recordingCameraVideo =
      null;
  }


  if (this.recordingAudioContext) {

    this.recordingAudioContext
      .close()
      .catch(() => {});

    this.recordingAudioContext =
      null;
  }


  this.recordingAudioDestination =
    null;


  if (this.recordingStream) {

    this.recordingStream
      .getTracks()
      .forEach(track => {

        if (
          track.readyState !== 'ended'
        ) {
          track.stop();
        }
      });

    this.recordingStream =
      null;
  }


  this.recordingCanvas =
    null;

  this.recordingCanvasContext =
    null;
}


/* ====================================================================== */
/* STOP RECORDING

/* ====================================================================== */
/* STOP RECORDING                                                         */
/* ====================================================================== */

private async stopMeetingRecording(): Promise<void> {

  console.log(
    'Stop recording requested by user.'
  );


  /*
   * IMPORTANT:
   * Do NOT check this.isHost here.
   *
   * The recording was already successfully started by the backend.
   * Therefore the same recording should be allowed to stop.
   *
   * Backend remains responsible for authorization.
   */


  if (!this.mediaRecorder) {

    console.warn(
      'MediaRecorder does not exist.'
    );

    this.isRecording =
      false;

    return;
  }


  /*
   * Save the recording ID before stopping.
   * MediaRecorder.onstop() will use this ID for upload.
   */
  const recordingId =
    this.currentRecordingId;


  /*
   * Stop browser recording.
   *
   * IMPORTANT:
   * Do not stop camera/microphone tracks here.
   * MediaRecorder needs to fire the final dataavailable event.
   */
  if (
    this.mediaRecorder.state === 'recording' ||
    this.mediaRecorder.state === 'paused'
  ) {

    console.log(
      'Stopping MediaRecorder...'
    );

    this.mediaRecorder.stop();

  } else {

    console.log(
      'MediaRecorder already inactive.'
    );

  }


  this.isRecording =
    false;


  /*
   * Tell backend that the recording has stopped.
   */
  if (
    recordingId !== null
  ) {

    this.meetingService
      .stopRecording(
        recordingId
      )
      .subscribe({

        next: (response: any) => {

          console.log(
            'Backend recording stopped successfully:',
            response
          );

        },

        error: (error: any) => {

          console.error(
            'Backend stop recording failed:',
            error
          );

        }

      });

  } else {

    console.warn(
      'No recording ID available while stopping recording.'
    );

  }

}



/* ====================================================================== */
/* UPLOAD RECORDING                                                       */
/* ====================================================================== */

private uploadRecordedVideo(): void {

  console.log(
    'Preparing recording upload...'
  );


  if (
    this.recordedChunks.length === 0
  ) {

    console.error(
      'No recorded chunks available.'
    );

    alert(
      'No recording data was captured.'
    );

    return;
  }


  if (
    this.currentRecordingId === null
  ) {

    console.error(
      'Recording ID is missing.'
    );

    alert(
      'Recording ID is missing.'
    );

    return;
  }


  const videoBlob =
    new Blob(
      this.recordedChunks,
      {
        type:
          'video/webm'
      }
    );


  console.log(
    'FINAL RECORDING',
    {
      recordingId:
        this.currentRecordingId,
      chunks:
        this.recordedChunks.length,
      size:
        videoBlob.size,
      type:
        videoBlob.type
    }
  );


  if (
    videoBlob.size === 0
  ) {

    console.error(
      'Recording Blob is empty.'
    );

    alert(
      'Recording is empty.'
    );

    return;
  }


  const recordingId =
    this.currentRecordingId;


  this.meetingService
    .uploadRecording(
      recordingId,
      videoBlob
    )
    .subscribe({

      next: (response: any) => {

        console.log(
          'RECORDING UPLOAD SUCCESS',
          response
        );


        /*
         * Show success only after the recording file
         * has successfully reached the backend.
         */
        this.showRecordingSuccess();


        this.recordedChunks =
          [];

        this.mediaRecorder =
          null;

        this.currentRecordingId =
          null;

      },


      error: (error: any) => {

        console.error(
          'RECORDING UPLOAD FAILED',
          error
        );


        alert(
          `Recording upload failed. HTTP ${error?.status || 'Unknown'}`
        );

      }

    });

}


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
getParticipantDisplayName(
  participant: any
): string {

  if (!participant) {

    return 'Participant';

  }


  return (
    participant.username ||
    participant.name ||
    participant.email ||
    'Participant'
  );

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
getNameInitials(name: string): string {

  if (!name) {

    return 'U';

  }


  const parts =
    name
      .trim()
      .split(/\s+/);


  if (parts.length >= 2) {

    return (
      parts[0][0] +
      parts[1][0]
    ).toUpperCase();

  }


  return name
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

    this.cleanupDynamicRecording();

  /* ============================================================ */
  /* STOP RECORDING FIRST                                         */
  /* ============================================================ */

  if (
    this.mediaRecorder &&
    this.mediaRecorder.state !== 'inactive'
  ) {

    console.log(
      'Cleanup: stopping active recording...'
    );

    this.mediaRecorder.stop();

  }


  /* ============================================================ */
  /* STOP RECORDING STREAM                                        */
  /* ============================================================ */

  if (this.recordingStream) {

    this.recordingStream
      .getTracks()
      .forEach((track: MediaStreamTrack) => {

        if (track.readyState !== 'ended') {
          track.stop();
        }

      });

    this.recordingStream = null;

  }


  /* ============================================================ */
  /* STOP TIMER                                                    */
  /* ============================================================ */

  if (this.timerInterval) {

    clearInterval(
      this.timerInterval
    );

    this.timerInterval = null;

  }


  /* ============================================================ */
  /* STOP CAMERA/MIC                                               */
  /* ============================================================ */

  this.stopMediaTracks(
    this.mediaStream
  );

  this.stopMediaTracks(
    this.screenStream
  );


  this.mediaStream = null;

  this.screenStream = null;

  this.isScreenSharing = false;

  this.isRecording = false;

  this.isEmojiPickerOpen = false;

  this.isChatOpen = false;

  this.isPeopleOpen = false;

  // keep the rest of your existing cleanup code below
    /*
     * Reset Add Participants UI.
     */
    


    this.unreadChatCount =
      0;


    this.participantCount =
      0;

    this.participants =
      [];

    this.isAddingParticipant =
      false;

    if (this.participantNotificationTimer) {
      clearTimeout(this.participantNotificationTimer);
      this.participantNotificationTimer = null;
    }

    this.participantNotificationMessage =
      '';

    this.participantMicStates =
      [];

      this.selectedParticipantIndex =
  null;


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
    this.chatService.disconnectMeeting();

  }

}