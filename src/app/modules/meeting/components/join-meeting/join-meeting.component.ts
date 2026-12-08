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
import { firstValueFrom } from 'rxjs';
import { UserDataService } from 'src/app/core/services/user-data.service';
import { MeetingService } from 'src/app/core/services/meeting.service';
import { MeetingDto } from 'src/app/models/MeetingDto.model';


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
   private recordingStorageMode: 'DATABASE' | 'LOCAL' | null = null;
   private recordingStream: MediaStream | null = null;

   // Dynamic recording compositor. Supports Record->Share and Share->Record.
   private recordingCanvas: HTMLCanvasElement | null = null;
   private recordingCanvasContext: CanvasRenderingContext2D | null = null;
   private recordingAnimationFrame: number | null = null;
   private recordingFrameRequest: number | null = null;
   private recordingFrameVideo: HTMLVideoElement | null = null;
   private recordingDrawTimer: number | null = null;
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


  /* ====================================================================== */
  /* CONSTRUCTOR                                                            */
  /* ====================================================================== */

  constructor(

    private fb: FormBuilder,

    private userDataService: UserDataService,

    private meetingService: MeetingService,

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

      const userData: any = user as any;

      this.currentUserEmail =
        String(
          userData?.email ||
          userData?.userEmail ||
          userData?.username ||
          ''
        )
          .trim()
          .toLowerCase();

      const fullName =
        `${userData?.firstName || ''} ${userData?.lastName || ''}`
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

    this.isChatOpen =
      false;

    this.isPeopleOpen =
      false;

    this.isAddParticipantsOpen =
      false;

    this.participantToAdd =
      '';

    this.unreadChatCount =
      0;


    /*
     * The current user is the first participant.
     */
    this.participantCount =
      1;


    /*
     * Reset remote participant UI mute states.
     */
    this.participantMicStates =
      [];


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

  loadParticipants(): void {

    if (!this.meetingId) {

      this.participantCount =
        1;

      this.participantMicStates =
        [];

      return;

    }


    this.meetingService

      .getParticipants(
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
             * API participants + current user.
             */
            this.participantCount =
              otherParticipants.length + 1;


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


            this.participantCount =
              1;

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
  /* ADD PARTICIPANT - UI ONLY                                             */
  /* ====================================================================== */

  addParticipant(): void {

    const participant =
      this.participantToAdd.trim();


    /*
     * Backend is not implemented yet.
     *
     * Therefore we intentionally DO NOT:
     *
     * - add temporary participant data
     * - modify participantCount
     * - modify participantMicStates
     * - call any API
     *
     * This method only represents the UI action for now.
     */

    if (!participant) {

      return;

    }


    console.log(
      'Add participant UI action:',
      participant
    );


    /*
     * Keep the entered value out of the meeting data.
     *
     * When BE is ready, this method will be replaced
     * with the actual add-participant API call.
     */
    this.participantToAdd =
      '';

    this.isAddParticipantsOpen =
      false;

  }


  /* ====================================================================== */
  /* CANCEL ADD PARTICIPANTS                                                */
  /* ====================================================================== */

  cancelAddParticipants(): void {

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


    const newMessage:
      ChatMessage = {

      id:
        `msg-${Date.now()}-${Math.random()
          .toString(36)
          .slice(2, 8)}`,

      sender:
        this.userName,

      avatar:
        this.getUserInitials(),

      content:
        message,

      time:
        timeStr,

      isSystem:
        false

    };


    this.chatMessages.push(
      newMessage
    );


    this.newChatMessage =
      '';


    setTimeout(() => {

      this.scrollChatToBottom();

    }, 50);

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

    /* =====================================================
     * STOP SCREEN SHARE
     * ===================================================== */

    if (this.isScreenSharing) {

      this.stopScreenSharing();

      return;
    }


    /* =====================================================
     * BROWSER SUPPORT
     * ===================================================== */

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

      /*
       * IMPORTANT:
       *
       * Do not force displaySurface to "monitor".
       *
       * Chrome must be allowed to show all three choices:
       *
       * 1. Chrome Tab
       * 2. Window
       * 3. Entire Screen
       *
       * These options are Chrome-specific getDisplayMedia
       * preferences, so the object is cast to "any" to keep
       * TypeScript versions from rejecting the extra fields.
       */
      const displayMediaOptions: any = {

        video: {
          cursor: 'always',

          /*
           * Use ideal values only.
           * Do NOT use "exact" constraints because that can
           * prevent some Chrome sharing surfaces from working.
           */
          width: {
            ideal: 1920
          },

          height: {
            ideal: 1080
          },

          frameRate: {
            ideal: 30,
            max: 60
          }
        },

        /*
         * Ask Chrome for audio when the selected surface supports it.
         */
        audio: true,

        /*
         * Allow the current browser tab to appear in the
         * Chrome Tab list.
         */
        selfBrowserSurface: 'include',

        /*
         * Allow Chrome's "share this tab/window instead"
         * surface switching when supported.
         */
        surfaceSwitching: 'include',

        /*
         * Allow monitor/Entire Screen sources.
         */
        monitorTypeSurfaces: 'include',

        /*
         * Allow system/tab audio when Chrome provides it.
         */
        systemAudio: 'include'
      };


      /*
       * Chrome now displays:
       *
       * Chrome Tab | Window | Entire Screen
       */
      const stream =
        await navigator.mediaDevices
          .getDisplayMedia(
            displayMediaOptions
          );


      const videoTrack =
        stream.getVideoTracks()[0];


      if (!videoTrack) {

        this.stopMediaTracks(
          stream
        );

        return;
      }


      /* =====================================================
       * SAVE SCREEN STREAM
       * ===================================================== */

      this.screenStream =
        stream;

      this.isScreenSharing =
        true;


      /*
       * IMPORTANT:
       *
       * This works for both orders:
       *
       * A. Recording -> Screen Share
       * B. Screen Share -> Recording
       *
       * If recording has already created its hidden video
       * element, it is updated immediately.
       *
       * If recording has not started yet, createDynamicRecordingStream()
       * will attach this stream when recording starts.
       */
      this.syncRecordingScreenVideo();

      this.syncRecordingScreenAudio();


      /* =====================================================
       * SHOW SELECTED TAB / WINDOW / SCREEN IN MEETING UI
       * ===================================================== */

      this.attachScreenVideo();


      /* =====================================================
       * LOG CAPTURE TYPE
       * ===================================================== */

      const settings =
        videoTrack.getSettings();

      console.log(
        '================================='
      );

      console.log(
        'SCREEN SHARE STARTED'
      );

      console.log(
        'Recording active:',
        this.isRecording
      );

      console.log(
        'Capture surface:',
        settings.displaySurface
      );

      console.log(
        'Video track label:',
        videoTrack.label
      );

      console.log(
        'Video dimensions:',
        {
          width: settings.width,
          height: settings.height,
          frameRate: settings.frameRate
        }
      );

      console.log(
        'Screen stream:',
        this.screenStream
      );

      console.log(
        'Recording screen stream:',
        this.recordingScreenStream
      );

      console.log(
        '================================='
      );


      /* =====================================================
       * USER STOPS SHARING FROM CHROME'S SHARE BAR
       * ===================================================== */

      videoTrack.onended =
        () => {

          console.log(
            'Screen sharing ended by browser/user.'
          );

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


    /*
     * Use the ORIGINAL MediaStream.
     *
     * This means the meeting preview and the recording both
     * receive exactly the same selected Chrome source.
     */
    video.srcObject =
      this.screenStream;

    video.muted =
      true;

    video.autoplay =
      true;

    video.playsInline =
      true;

    video.setAttribute(
      'playsinline',
      ''
    );


    video.onloadedmetadata =
      () => {

        video.play()
          .catch(error => {

            console.warn(
              'Screen share playback failed:',
              error
            );

          });

      };


    video.play()
      .catch(() => {});

  }


  /* ====================================================================== */
  /* STOP SCREEN SHARE                                                      */
  /* ====================================================================== */

  private stopScreenSharing(): void {

    console.log(
      '===== STOPPING SCREEN SHARE ====='
    );


    /*
     * Stop the browser's capture tracks.
     */
    const currentScreenStream =
      this.screenStream;

    this.stopMediaTracks(
      currentScreenStream
    );


    /*
     * Clear the active screen stream.
     *
     * IMPORTANT:
     * Do this BEFORE synchronization so the recording
     * compositor receives null and immediately returns
     * to the camera.
     */
    this.screenStream =
      null;

    this.isScreenSharing =
      false;


    /*
     * Tell the recording compositor that screen sharing
     * has ended.
     *
     * The MediaRecorder itself is NOT stopped.
     */
    this.syncRecordingScreenVideo();

    this.syncRecordingScreenAudio();


    /*
     * Clear the meeting screen-share preview.
     */
    const video =
      this.screenShareRef
        ?.nativeElement;


    if (video) {

      video.pause();

      video.onloadedmetadata =
        null;

      video.srcObject =
        null;

    }


    console.log(
      'Screen share stopped. Recording continues with camera.'
    );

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

  console.log(
    'Start recording requested.'
  );


  /* ============================================================
     1. CAMERA / MICROPHONE CHECK
     ============================================================ */

  if (!this.mediaStream) {

    alert(
      'Camera and microphone are not ready.'
    );

    return;
  }


  /* ============================================================
     2. PREVENT DUPLICATE RECORDING
     ============================================================ */

  if (
    this.mediaRecorder &&
    this.mediaRecorder.state !== 'inactive'
  ) {

    console.warn(
      'Recording is already running.'
    );

    return;
  }


  /* ============================================================
     3. ASK BACKEND FOR RECORDING PERMISSION
     ============================================================ */

  let permission: any;

  try {

    permission =
      await firstValueFrom(
        this.meetingService
          .getRecordingPermission(
            this.meetingId
          )
      );

    console.log(
      'Recording permission:',
      permission
    );

  }

  catch (error: any) {

    console.error(
      'Failed to get recording permission:',
      error
    );

    if (error?.status === 401) {

      alert(
        'Your session has expired. Please log in again.'
      );

    } else {

      alert(
        'Unable to check recording permission.'
      );
    }

    return;
  }


  /* ============================================================
     4. USER MUST HAVE RECORDING PERMISSION
     ============================================================ */

  if (
    !permission ||
    permission.canRecord !== true
  ) {

    alert(
      'You are not allowed to record this meeting.'
    );

    return;
  }


  /* ============================================================
     5. SAVE STORAGE MODE

     HOST        -> DATABASE
     PARTICIPANT -> LOCAL
     ============================================================ */

  const storage =
    String(
      permission.storage || ''
    ).toUpperCase();

  if (
    storage !== 'DATABASE' &&
    storage !== 'LOCAL'
  ) {

    console.error(
      'Invalid recording storage mode:',
      permission
    );

    alert(
      'Recording storage mode is not available.'
    );

    return;
  }

  this.recordingStorageMode =
    storage as 'DATABASE' | 'LOCAL';


  console.log(
    'Recording storage mode:',
    this.recordingStorageMode
  );


  /* ============================================================
     6. RESET RECORDING STATE
     ============================================================ */

  this.recordedChunks = [];

  this.currentRecordingId = null;


  /* ============================================================
     7. SELECT SUPPORTED MIME TYPE
     ============================================================ */

  let mimeType = '';

  if (
    MediaRecorder.isTypeSupported(
      'video/webm;codecs=vp9,opus'
    )
  ) {

    mimeType =
      'video/webm;codecs=vp9,opus';

  }

  else if (
    MediaRecorder.isTypeSupported(
      'video/webm;codecs=vp8,opus'
    )
  ) {

    mimeType =
      'video/webm;codecs=vp8,opus';

  }

  else if (
    MediaRecorder.isTypeSupported(
      'video/webm'
    )
  ) {

    mimeType =
      'video/webm';

  }

  else {

    alert(
      'Your browser does not support video recording.'
    );

    this.recordingStorageMode =
      null;

    return;
  }


  /* ============================================================
     8. HOST ONLY -> CREATE DATABASE RECORD

     PARTICIPANT DOES NOT CALL startRecording()
     ============================================================ */

  if (
    this.recordingStorageMode ===
    'DATABASE'
  ) {

    try {

      const recording =
        await firstValueFrom(
          this.meetingService
            .startRecording(
              this.meetingId
            )
        );


      console.log(
        'Backend recording started:',
        recording
      );


      if (!recording?.id) {

        alert(
          'Could not create recording.'
        );

        this.recordingStorageMode =
          null;

        return;
      }


      this.currentRecordingId =
        Number(
          recording.id
        );

    }

    catch (error: any) {

      console.error(
        'Backend start recording failed:',
        error
      );

      this.currentRecordingId =
        null;

      this.recordingStorageMode =
        null;

      if (
        error?.status === 401
      ) {

        alert(
          'Your session has expired. Please log in again.'
        );

      }

      else if (
        error?.status === 403
      ) {

        alert(
          'Only the host can create a database recording.'
        );

      }

      else {

        alert(
          'Unable to start backend recording.'
        );
      }

      return;
    }

  }

  else {

    /* ==========================================================
       PARTICIPANT -> LOCAL RECORDING ONLY

       No backend recording row is created.
       ========================================================== */

    this.currentRecordingId =
      null;

    console.log(
      'Participant recording mode: LOCAL'
    );
  }


  /* ============================================================
     9. CREATE THE SAME DYNAMIC RECORDING STREAM

     This keeps your existing screen-share behavior:

       Record -> Screen Share
       Screen Share -> Record
       Stop Screen Share -> Camera

     Do not change createDynamicRecordingStream().
     ============================================================ */

  try {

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
        .map(
          track => ({
            kind:
              track.kind,

            label:
              track.label,

            readyState:
              track.readyState
          })
        )
    );


    /* ==========================================================
       10. CREATE MEDIA RECORDER
       ========================================================== */

    this.mediaRecorder =
      new MediaRecorder(
        this.recordingStream,
        {
          mimeType
        }
      );


    /* ==========================================================
       11. COLLECT RECORDING CHUNKS
       ========================================================== */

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


    /* ==========================================================
       12. RECORDING START
       ========================================================== */

    this.mediaRecorder.onstart =
      () => {

        console.log(
          '===== MEDIA RECORDER STARTED ====='
        );

        console.log(
          'Storage mode:',
          this.recordingStorageMode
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


    /* ==========================================================
       13. RECORDING STOP

       HOST        -> upload to backend
       PARTICIPANT -> download locally
       ========================================================== */

    this.mediaRecorder.onstop =
      () => {

        console.log(
          '===== MEDIA RECORDER STOPPED ====='
        );


        /*
         * Cleanup happens AFTER the final
         * dataavailable event.
         */

        this.cleanupDynamicRecording();


        if (
          this.recordingStorageMode ===
          'DATABASE'
        ) {

          console.log(
            'HOST RECORDING -> BACKEND UPLOAD'
          );

          this.uploadRecordedVideo();

        }

        else if (
          this.recordingStorageMode ===
          'LOCAL'
        ) {

          console.log(
            'PARTICIPANT RECORDING -> LOCAL DOWNLOAD'
          );

          this.downloadRecordedVideo();

        }

      };


    /* ==========================================================
       14. MEDIA RECORDER ERROR
       ========================================================== */

    this.mediaRecorder.onerror =
      (event: Event) => {

        console.error(
          'MediaRecorder error:',
          event
        );
      };


    /* ==========================================================
       15. START MEDIA RECORDER
       ========================================================== */

    this.mediaRecorder.start(
      1000
    );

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

    this.isRecording =
      false;

    this.mediaRecorder =
      null;

    this.currentRecordingId =
      null;

    this.recordingStorageMode =
      null;

    this.cleanupDynamicRecording();

    alert(
      error?.message ||
      'Unable to start recording.'
    );
  }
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

  const recordingVideo =
    this.recordingScreenVideo;


  /*
   * Recording may not have started yet.
   *
   * That is normal for:
   *
   * Screen Share -> Recording
   */
  if (!recordingVideo) {
    return;
  }


  /*
   * If the source object has not changed, there is nothing
   * to reattach.
   */
  if (
    this.recordingScreenStream ===
    this.screenStream
  ) {
    return;
  }


  /*
   * Detach the previous source.
   */
  try {

    recordingVideo.pause();

  } catch {
    // Ignore pause errors.
  }


  recordingVideo.onloadedmetadata =
    null;

  recordingVideo.srcObject =
    null;


  /*
   * Store the NEW source.
   *
   * This can be:
   *
   * null
   *     -> camera-only recording
   *
   * getDisplayMedia() stream
   *     -> Chrome Tab / Window / Entire Screen
   */
  this.recordingScreenStream =
    this.screenStream;


  if (!this.recordingScreenStream) {

    console.log(
      'RECORDING: screen source removed; camera is active.'
    );

    return;
  }


  /*
   * Make sure there is a live video track.
   */
  const liveVideoTrack =
    this.recordingScreenStream
      .getVideoTracks()
      .find(
        track =>
          track.readyState === 'live'
      );


  if (!liveVideoTrack) {

    console.warn(
      'RECORDING: no live screen video track found.'
    );

    return;
  }


  /*
   * IMPORTANT:
   *
   * Attach the ORIGINAL MediaStream instead of creating a
   * second MediaStream containing only the video track.
   *
   * This works consistently for:
   *
   * - Chrome Tab
   * - Window
   * - Entire Screen
   */
  recordingVideo.srcObject =
    this.recordingScreenStream;

  recordingVideo.autoplay =
    true;

  recordingVideo.muted =
    true;

  recordingVideo.playsInline =
    true;

  recordingVideo.setAttribute(
    'playsinline',
    ''
  );


  /*
   * Wait for metadata before drawing to canvas.
   */
  recordingVideo.onloadedmetadata =
    () => {

      recordingVideo.play()
        .then(() => {

          console.log(
            'RECORDING: screen video is ready.',
            {
              surface:
                liveVideoTrack
                  .getSettings()
                  .displaySurface,

              width:
                recordingVideo.videoWidth,

              height:
                recordingVideo.videoHeight
            }
          );

        })
        .catch(error => {

          console.warn(
            'RECORDING: screen video play failed:',
            error
          );

        });

    };


  /*
   * Also attempt playback immediately.
   *
   * The element is muted, so autoplay is allowed.
   */
  recordingVideo.play()
    .catch(() => {});


  console.log(
    'RECORDING: screen source attached.',
    {
      label:
        liveVideoTrack.label,

      readyState:
        liveVideoTrack.readyState,

      displaySurface:
        liveVideoTrack
          .getSettings()
          .displaySurface,

      width:
        liveVideoTrack
          .getSettings()
          .width,

      height:
        liveVideoTrack
          .getSettings()
          .height
    }
  );

}


/* ====================================================================== */
/* DYNAMIC RECORDING CANVAS                                               */
/* ====================================================================== */

private startDynamicRecordingCanvasLoop(): void {

  const drawFrame = () => {

    if (
      !this.recordingCanvas ||
      !this.recordingCanvasContext
    ) {
      return;
    }


    /*
     * Keep the recording source synchronized.
     */
    this.syncRecordingScreenVideo();
    this.syncRecordingScreenAudio();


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


    /*
     * Always paint an opaque frame.
     * This prevents transparent/blank canvas frames.
     */
    context.fillStyle = '#000';

    context.fillRect(
      0,
      0,
      width,
      height
    );


    const hasLiveScreenTrack =
      !!this.screenStream &&
      this.screenStream
        .getVideoTracks()
        .some(
          track =>
            track.readyState === 'live'
        );


    /* ================================================================
     * SCREEN SHARE
     * ================================================================ */
    if (
      hasLiveScreenTrack &&
      screenVideo &&
      screenVideo.readyState >= 2 &&
      screenVideo.videoWidth > 0 &&
      screenVideo.videoHeight > 0
    ) {

      this.drawRecordingVideoContain(
        context,
        screenVideo,
        width,
        height
      );


      /* ============================================================
       * CAMERA OVERLAY
       * ============================================================ */
      if (
        cameraVideo &&
        this.isCameraOn &&
        cameraVideo.readyState >= 2 &&
        cameraVideo.videoWidth > 0 &&
        cameraVideo.videoHeight > 0
      ) {

        const cameraWidth =
          Math.round(width * 0.20);

        const cameraHeight =
          Math.round(
            cameraWidth *
            cameraVideo.videoHeight /
            cameraVideo.videoWidth
          );

        const margin = 18;


        context.save();

        context.fillStyle =
          'rgba(0,0,0,0.45)';

        context.fillRect(
          width - cameraWidth - margin - 4,
          height - cameraHeight - margin - 4,
          cameraWidth + 8,
          cameraHeight + 8
        );


        context.translate(
          width - margin - cameraWidth,
          height - margin
        );

        context.scale(-1, 1);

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


    /* ================================================================
     * CAMERA ONLY
     * ================================================================ */
    else if (
      cameraVideo &&
      cameraVideo.readyState >= 2 &&
      cameraVideo.videoWidth > 0 &&
      cameraVideo.videoHeight > 0
    ) {

      context.save();

      context.translate(width, 0);
      context.scale(-1, 1);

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
     * ================================================================
     * IMPORTANT FIX
     * ================================================================
     *
     * Do NOT use requestAnimationFrame() here.
     *
     * When the user shares another window/tab, this Angular page can
     * become a background page. Chrome can throttle requestAnimationFrame
     * in background pages, which causes the canvas recording to stop
     * updating after the first second.
     *
     * Prefer requestVideoFrameCallback(), which follows the actual video
     * frames. Fall back to a short timer for browsers that do not support
     * it yet.
     */

    /*
     * IMPORTANT: use an independent timer for the compositor.
     *
     * Do NOT depend on requestAnimationFrame() or
     * requestVideoFrameCallback(). When Chrome shares a tab/window or
     * the entire screen, the meeting page can be backgrounded and those
     * callbacks can be throttled/stopped. The timer keeps the canvas
     * producing frames for MediaRecorder regardless of which capture
     * surface Chrome selected.
     */
    this.recordingDrawTimer =
      window.setTimeout(
        () => drawFrame(),
        33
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
    this.recordingFrameRequest !== null &&
    this.recordingFrameVideo
  ) {

    try {
      (this.recordingFrameVideo as any).cancelVideoFrameCallback(
        this.recordingFrameRequest
      );
    } catch {
      // Ignore callback cancellation errors.
    }

    this.recordingFrameRequest =
      null;

    this.recordingFrameVideo =
      null;
  }


  if (this.recordingDrawTimer !== null) {

    clearTimeout(
      this.recordingDrawTimer
    );

    this.recordingDrawTimer =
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
   *
   * HOST:
   *   recording ID exists.
   *
   * PARTICIPANT:
   *   recording ID is null.
   */
  const recordingId =
    this.currentRecordingId;


  /*
   * Save storage mode before MediaRecorder.onstop()
   * runs asynchronously.
   */
  const storageMode =
    this.recordingStorageMode;


  /*
   * Stop ONLY the MediaRecorder.
   *
   * Do NOT stop camera/microphone here.
   * Do NOT stop screen sharing here.
   *
   * The final dataavailable event must be produced first.
   */
  if (
    this.mediaRecorder.state === 'recording' ||
    this.mediaRecorder.state === 'paused'
  ) {

    console.log(
      'Stopping MediaRecorder...'
    );

    this.mediaRecorder.stop();

  }

  else {

    console.log(
      'MediaRecorder already inactive.'
    );

  }


  this.isRecording =
    false;


  /*
   * IMPORTANT:
   *
   * Only HOST/DATABASE recording has a backend recording ID.
   *
   * Participant/LOCAL recording NEVER calls backend stop.
   */

  if (
    storageMode === 'DATABASE' &&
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

  }

  else if (
    storageMode === 'LOCAL'
  ) {

    console.log(
      'Participant local recording stopped. No backend stop API called.'
    );

  }

  else {

    console.warn(
      'Recording stopped without a valid storage mode.'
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

/* ====================================================================== */
/* DOWNLOAD LOCAL PARTICIPANT RECORDING                                  */
/* ====================================================================== */

private downloadRecordedVideo(): void {

  console.log(
    'Preparing local participant recording...'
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

    this.mediaRecorder =
      null;

    this.recordingStorageMode =
      null;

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
    'LOCAL RECORDING',
    {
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


  /*
   * Create a temporary browser URL.
   */

  const url =
    URL.createObjectURL(
      videoBlob
    );


  /*
   * Create a temporary download link.
   */

  const link =
    document.createElement(
      'a'
    );


  link.href =
    url;


  link.download =
    `meeting-recording-${Date.now()}.webm`;


  document.body.appendChild(
    link
  );


  /*
   * Browser downloads the recording
   * to the user's normal Downloads folder.
   */

  link.click();


  document.body.removeChild(
    link
  );


  /*
   * Release the temporary object URL.
   */

  setTimeout(() => {

    URL.revokeObjectURL(
      url
    );

  }, 1000);


  console.log(
    'Participant recording downloaded locally.'
  );


  /*
   * Reset local recording state.
   */

  this.recordedChunks =
    [];

  this.mediaRecorder =
    null;

  this.currentRecordingId =
    null;

  this.recordingStorageMode =
    null;


  this.showRecordingSuccess();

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
    this.isAddParticipantsOpen =
      false;

    this.participantToAdd =
      '';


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

  }


  /* ====================================================================== */
  /* DESTROY                                                                */
  /* ====================================================================== */

  ngOnDestroy(): void {

    this.cleanupStreams();

  }

}