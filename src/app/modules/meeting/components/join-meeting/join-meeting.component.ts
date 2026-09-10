import {
  Component,
  OnInit,
  OnDestroy,
  ViewChild,
  ElementRef,
  Optional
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

  meetingTitle = '';


  /* ====================================================================== */
  /* MEDIA                                                                  */
  /* ====================================================================== */

  mediaStream: MediaStream | null = null;

  screenStream: MediaStream | null = null;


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
  isAddParticipantsOpen = false;

  participantToAdd = '';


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

      const fullName =
        `${user.firstName || ''} ${user.lastName || ''}`
          .trim();


      if (fullName) {

        this.userName =
          fullName;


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


  /* ====================================================================== */
  /* PARTICIPANTS                                                           */
  /* ====================================================================== */
/* ====================================================================== */
/* PARTICIPANTS                                                           */
/* ====================================================================== */

loadParticipants(): void {

  if (!this.meetingId) {

    this.participantCount =
      1;

    this.participants =
      [];

    this.participantMicStates =
      [];

    return;

  }


  this.meetingService

    .getMeetingParticipants(
      this.meetingId
    )

    .subscribe({

      next:
        (participants: any[]) => {

          const otherParticipants =
            Array.isArray(participants)
              ? participants
              : [];


          /*
           * Store backend participants.
           */
          this.participants =
            otherParticipants;


          /*
           * Backend participants + current user.
           */
          this.participantCount =
            otherParticipants.length + 1;


          /*
           * Preserve existing UI mute state
           * when the list is refreshed.
           */
          const oldStates =
            this.participantMicStates;


          this.participantMicStates =
            otherParticipants.map(
              (_participant, index) =>
                oldStates[index] !== undefined
                  ? oldStates[index]
                  : true
            );


          console.log(
            'Participants from API:',
            otherParticipants
          );


          console.log(
            'Total participant count including current user:',
            this.participantCount
          );

        },


      error:
        (error: any) => {

          console.error(
            'Failed to load participants:',
            error
          );


          /*
           * Even if backend loading fails,
           * current user is still in the meeting.
           */
          this.participantCount =
            1;

          this.participants =
            [];

          this.participantMicStates =
            [];

        }

    });

}



  /* ====================================================================== */
  /* PEOPLE - ADD PARTICIPANTS UI                                          */
  /* ====================================================================== */
toggleAddParticipants(): void {

  this.isAddParticipantsOpen =
    !this.isAddParticipantsOpen;


  if (!this.isAddParticipantsOpen) {

    this.participantToAdd =
      '';

  }

}

/* ====================================================================== */
/* ADD PARTICIPANT - BACKEND                                              */
/* ====================================================================== */

addParticipant(): void {

  const participant =
    this.participantToAdd.trim();


  if (
    !participant ||
    this.isAddingParticipant
  ) {

    return;

  }


  if (!this.meetingId) {

    this.showParticipantNotification(
      'Unable to add participant because the meeting ID is missing.',
      'error'
    );

    return;

  }


  /*
   * Prevent duplicate participants.
   *
   * Compare the entered email with the emails
   * already returned by the backend.
   *
   * toLowerCase() makes the check case-insensitive.
   */
  const participantAlreadyExists =
    this.participants.some(
      (existingParticipant: any) => {

        const existingEmail =
          (
            existingParticipant?.email ||
            existingParticipant?.username ||
            existingParticipant?.name ||
            ''
          )
            .trim()
            .toLowerCase();

        return (
          existingEmail ===
          participant.toLowerCase()
        );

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

    this.isPeopleOpen =
      !this.isPeopleOpen;


    /*
     * Whenever People drawer is closed,
     * also close the Add Participants UI.
     */
    if (!this.isPeopleOpen) {

      this.isAddParticipantsOpen =
        false;

      this.participantToAdd =
        '';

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

          track.enabled =
            this.isMicOn;

        });

    }


    console.log(
      'My microphone:',
      this.isMicOn
        ? 'UNMUTED'
        : 'MUTED'
    );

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
this.chatService.disconnectMeeting();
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
    this.isAddParticipantsOpen =
      false;

    this.participantToAdd =
      '';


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

  }

  


  /* ====================================================================== */
  /* DESTROY                                                                */
  /* ====================================================================== */

  ngOnDestroy(): void {

    this.cleanupStreams();
    this.chatService.disconnectMeeting();

  }

}