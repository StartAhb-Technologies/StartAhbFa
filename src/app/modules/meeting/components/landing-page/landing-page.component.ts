import { Component, OnInit, OnDestroy, EventEmitter, Output } from '@angular/core';
import { CommonModule, DatePipe } from '@angular/common';
import { MatIconModule } from '@angular/material/icon';
import { MatDialog, MatDialogModule } from '@angular/material/dialog';
import { Router } from '@angular/router';
import { Subscription, interval } from 'rxjs';
import { FormsModule } from '@angular/forms';


import { MeetingService } from 'src/app/core/services/meeting.service';
import { UserService } from 'src/app/core/services/userservice/user.service';
import {
  MeetingDto,
  MeetingType,
  MeetingStatus
} from 'src/app/models/MeetingDto.model';

// import { ScheduleMeetingComponent } from '../schedule-meeting/schedule-meeting.component';
import { JoinMeetingComponent } from '../join-meeting/join-meeting.component';
import { Notification } from 'src/app/models/Notification.model';
import { UserDataService } from 'src/app/core/services/user-data.service';
import { TokenService } from 'src/app/core/services/tokenservice/token.service';
import { AttendanceComponent } from '../attendance/attendance.component';
import { CalendarComponent } from '../calender/calender.component';


/*
 * LocalStorage meeting structure
 */
interface LocalScheduledMeeting {
  meetingId: string;
  title: string;
  description: string;
  date: string;
  startTime: string;
  endTime: string;
  duration: number;
  participants: any[];
  status: string;
  createdAt: string;
}

// interface Notification {
//   id: number;
//   title: string;
//   message: string;
//   icon: string;
//   time: string;
//   read: boolean;
// }


@Component({
  selector: 'app-landing-page',
  standalone: true,

  imports: [
    CommonModule,
    // DatePipe,
    MatIconModule,
    MatDialogModule,
    FormsModule,
    AttendanceComponent,
    CalendarComponent,
  ],

  templateUrl: './landing-page.component.html',

  styleUrls: ['./landing-page.component.scss']
})


export class LandingPageComponent
  implements OnInit, OnDestroy {


  activePage: string = 'dashboard';

  currentTime: string = '';

  currentDate: string = '';

currentTime: string = '';
currentDate: string = '';

  // =========================================================
  // UPCOMING MEETINGS
  // =========================================================

  upcomingMeetings: MeetingDto[] = [];


  // =========================================================
  // UPCOMING MEETING PARTICIPANTS
  // =========================================================

 selectedUpcomingMeeting:
  MeetingDto | null = null;

upcomingParticipants:
  any[] = [];

availableParticipants:
  any[] = [];

selectedParticipantEmails:
  string[] = [];

participantSearchText:
  string = '';

isUpcomingParticipantsOpen:
  boolean = false;

isAddingUpcomingParticipant:
  boolean = false;

isLoadingUpcomingParticipants:
  boolean = false;

isLoadingAvailableParticipants:
  boolean = false;

isAddingParticipants:
  boolean = false;

isRemovingParticipant:
  boolean = false;

upcomingParticipantMessage:
  string = '';

upcomingParticipantMessageType:
  'success' | 'error' | '' = '';


showNotifications = false;

showSettings = false;


  settings = {
    turnOffVideo: false,
    muteMicrophone: false,
    autoConnectAudio: 'Wi-Fi or cellular data',
    showVideoPreview: true,
    muteUnmuteSound: true
  };


  activeTab: 'unread' | 'read' = 'unread';


  // =========================================================
  // PAGE
  // =========================================================

  showPage(page: string): void {

    this.activePage = page;

  }


  // =========================================================
  // NOTIFICATIONS
  // =========================================================

  notifications: Notification[] = [

    {
      id: 1,
      title: 'New meeting scheduled',
      message: 'Team Standup scheduled at 10:00 AM',
      icon: 'groups',
      time: '2 min ago',
      read: false
    },

    {
      id: 2,
      title: 'Meeting reminder',
      message: 'Design Review meeting in 30 minutes',
      icon: 'event',
      time: '15 min ago',
      read: false
    },

    {
      id: 3,
      title: 'New meeting invitation',
      message: 'You were invited to Project Discussion',
      icon: 'person_add',
      time: '1 hour ago',
      read: false
    },

    {
      id: 4,
      title: 'Project updated',
      message: 'Project status updated successfully',
      icon: 'assignment_turned_in',
      time: 'Yesterday',
      read: true
    },

    {
      id: 5,
      title: 'Meeting ended',
      message: 'Spring Planning meeting has ended',
      icon: 'done_all',
      time: '2 days ago',
      read: true
    }

  ];


  private timeSubscription!: Subscription;

  private meetingRefreshSubscription!: Subscription;


  // =========================================================
  // CONSTRUCTOR
  // =========================================================

  constructor(
    private meetingService: MeetingService,

    private dialog: MatDialog,

    private userDataService: UserDataService,
    private userService: UserService,
    private router: Router,

    private tokenService: TokenService
  ) {}


  // =========================================================
  // INITIALIZE
  // =========================================================

  ngOnInit(): void {

    this.updateDateTime();


    this.timeSubscription =
      interval(1000)
        .subscribe(() => {

          this.updateDateTime();

        });


    /*
     * Load localStorage meetings first.
     */
    //this.loadLocalScheduledMeetings();


    /*
     * Load backend meetings.
     */
    this.loadUpcomingMeetings();


    /*
     * Refresh backend + local meetings every minute.
     */
    this.meetingRefreshSubscription =
      interval(60000)
        .subscribe(() => {

          this.loadUpcomingMeetings();

        });


    const user =
      this.userDataService
        .getCurrentUserData();


    const userId =
      user?.id;


    if (!userId) {

      console.warn(
        'User not available. Showing local meetings only.'
      );

      return;

    }

  }




  // =========================================================
  // LOAD BACKEND UPCOMING MEETINGS
  // =========================================================

  private loadUpcomingMeetings(): void {

    this.meetingService
      .getUpcomingMeetings()
      .subscribe({

        next: (res) => {

          /*
           * Get the currently authenticated username/email
           * directly from the JWT.
           */
          const currentUserEmail =
            String(
              this.tokenService.getUsername() ||
              ''
            )
              .trim()
              .toLowerCase();


          const backendMeetings:
            MeetingDto[] =

            res.map(
              (meeting: any) => {

                const startTime =
                  this.combineDateAndTime(
                    meeting.date,
                    meeting.startTime
                  );


                const endTime =
                  this.combineDateAndTime(
                    meeting.date,
                    meeting.endTime
                  );


                const hostEmail =
                  String(
                    meeting.hostEmail ||
                    ''
                  )
                    .trim()
                    .toLowerCase();


                const isHost =
                  !!currentUserEmail &&
                  !!hostEmail &&
                  currentUserEmail === hostEmail;


                console.log(
                  '========== HOST CHECK =========='
                );

                console.log(
                  'JWT USERNAME:',
                  currentUserEmail
                );

                console.log(
                  'MEETING HOST EMAIL:',
                  hostEmail
                );

                console.log(
                  'IS HOST:',
                  isHost
                );

                console.log(
                  'MEETING:',
                  meeting
                );

                console.log(
                  '================================'
                );


                /*
                 * Keep hostEmail from backend
                 * and store the calculated host flag.
                 */
                return {

                  ...meeting,

                  hostEmail:
                    meeting.hostEmail,

                  startTime:
                    startTime,

                  endTime:
                    endTime,

                  isHost:
                    isHost

                } as MeetingDto;

              }
            );


          this.upcomingMeetings =
            backendMeetings;


          /*
           * Add localStorage meetings.
           */
          this.loadLocalScheduledMeetings();

        },


        error: (err) => {

          console.error(
            'Error loading backend meetings:',
            err
          );


          this.loadLocalScheduledMeetings();

        }

      });

  }


  // =========================================================
  // CHECK WHETHER CURRENT USER IS THE HOST
  // =========================================================

  isMeetingHost(
    meeting: MeetingDto
  ): boolean {

    return !!(
      (meeting as any).isHost
    );

  }

getHostName(
  meeting: MeetingDto
): string {

  const user =
    this.userDataService
      .getCurrentUserData();

  const hostEmail =
    String(
      meeting.hostEmail || ''
    )
      .trim()
      .toLowerCase();

  const currentUserEmail =
    String(
      this.tokenService.getUsername() || ''
    )
      .trim()
      .toLowerCase();


  /*
   * If this meeting belongs to the
   * currently logged-in user, use the
   * user's name from UserDataService.
   */
  if (
    hostEmail &&
    hostEmail === currentUserEmail
  ) {

    const fullName =
      user?.name ||
      user?.fullName ||
      user?.displayName;

    if (fullName) {
      return fullName;
    }


    if (
      user?.firstName ||
      user?.lastName
    ) {

      return [
        user?.firstName,
        user?.lastName
      ]
        .filter(Boolean)
        .join(' ');

    }

  }


  /*
   * Fallback when host name is not
   * available from the current user.
   */
  return meeting.hostEmail || 'N/A';

}
  // =========================================================
  // VIEW PARTICIPANTS
  // =========================================================
viewParticipants(
  meeting: MeetingDto
): void {

  if (!meeting.meetingId) {

    console.warn(
      'Meeting ID is missing.'
    );

    return;

  }

  this.selectedUpcomingMeeting =
    meeting;

  this.isUpcomingParticipantsOpen =
    true;

  this.isAddingUpcomingParticipant =
    false;

  this.participantSearchText =
    '';

  this.selectedParticipantEmails =
    [];

  this.upcomingParticipantMessage =
    '';

  this.upcomingParticipantMessageType =
    '';

  /*
   * Load both:
   *
   * 1. Already-added participants
   * 2. Users available to add
   */
  this.loadUpcomingParticipants(
    meeting.meetingId
  );

  this.loadAvailableParticipants();

}


  // =========================================================
  // LOAD UPCOMING MEETING PARTICIPANTS
  // =========================================================

 private loadUpcomingParticipants(
  meetingId: string
): void {

  this.isLoadingUpcomingParticipants =
    true;

  this.meetingService
    .getMeetingParticipants(
      meetingId
    )
    .subscribe({

      next: (participants) => {

        this.upcomingParticipants =
          Array.isArray(participants)
            ? participants
            : [];

        this.isLoadingUpcomingParticipants =
          false;

      console.log(
        this.upcomingMeetings
      );

    },

        console.error(
          'Error loading meeting participants:',
          err
        );

        this.upcomingParticipants =
          [];

        this.isLoadingUpcomingParticipants =
          false;

        this.showUpcomingParticipantMessage(
          'Failed to load participants.',
          'error'
        );

    }

  });

}
private loadAvailableParticipants(): void {
  this.isLoadingAvailableParticipants = true;

  this.userService.getAllUsers().subscribe({
    next: (users: any[]) => {
      console.log('ALL USERS FROM USER SERVICE:', users);

      this.availableParticipants = users || [];
      this.isLoadingAvailableParticipants = false;
    },
    error: (err) => {
      console.error('Failed to load available users:', err);
      this.availableParticipants = [];
      this.isLoadingAvailableParticipants = false;
    }
  });
}
getParticipantEmail(
  participant: any
): string {

  return String(
    participant?.email ||
    participant?.userEmail ||
    participant?.username ||
    ''
  )
    .trim()
    .toLowerCase();

}


getParticipantName(
  participant: any
): string {

  const fullName =
    participant?.name ||
    participant?.fullName ||
    participant?.displayName;

  if (fullName) {

    return String(fullName).trim();

  }

  const firstName =
    participant?.firstName || '';

  const lastName =
    participant?.lastName || '';

  const combinedName =
    `${firstName} ${lastName}`.trim();

  return combinedName ||
    this.getParticipantEmail(participant);

}


getFilteredAvailableParticipants(): any[] {

  const search =
    this.participantSearchText
      .trim()
      .toLowerCase();

  const existingEmails =
    new Set(
      this.upcomingParticipants
        .map(participant =>
          this.getParticipantEmail(
            participant
          )
        )
        .filter(Boolean)
    );

  return this.availableParticipants
    .filter(user => {

      const email =
        this.getParticipantEmail(user);

      /*
       * Never show users who are already
       * participants.
       */
      if (
        !email ||
        existingEmails.has(email)
      ) {

        return false;

      }

      if (!search) {

        return true;

      }

      const name =
        this.getParticipantName(user)
          .toLowerCase();

      return (
        name.includes(search) ||
        email.includes(search)
      );

    });

}


isParticipantSelected(
  user: any
): boolean {

  const email =
    this.getParticipantEmail(user);

  return this.selectedParticipantEmails
    .includes(email);

}


toggleParticipantSelection(
  user: any
): void {

  const email =
    this.getParticipantEmail(user);

  if (!email) {

    return;

  }

  const index =
    this.selectedParticipantEmails
      .indexOf(email);

  if (index >= 0) {

    this.selectedParticipantEmails =
      this.selectedParticipantEmails
        .filter(
          selectedEmail =>
            selectedEmail !== email
        );

  } else {

    this.selectedParticipantEmails =
      [
        ...this.selectedParticipantEmails,
        email
      ];

  }

}

  // =========================================================
  // ADD PARTICIPANT FROM UPCOMING MEETING
  // =========================================================

  addUpcomingParticipant(): void {

  const meetingId =
    this.selectedUpcomingMeeting
      ?.meetingId;

  if (!meetingId) {

    return;

  }

  if (
    this.selectedParticipantEmails.length === 0
  ) {

    this.showUpcomingParticipantMessage(
      'Select at least one participant.',
      'error'
    );

    return;

  }

  this.isAddingParticipants =
    true;

  this.upcomingParticipantMessage =
    '';

  this.upcomingParticipantMessageType =
    '';

  this.meetingService
    .addParticipants(
      meetingId,
      this.selectedParticipantEmails
    )
    .subscribe({

      next: () => {

        this.isAddingParticipants =
          false;

        this.selectedParticipantEmails =
          [];

        this.participantSearchText =
          '';

        this.isAddingUpcomingParticipant =
          false;

        /*
         * Reload the complete participant list.
         *
         * This is important because the backend
         * may return only the newly-created
         * participant records.
         */
        this.loadUpcomingParticipants(
          meetingId
        );

        this.showUpcomingParticipantMessage(
          'Participants added successfully.',
          'success'
        );

      },

      error: (err) => {

        console.error(
          'Error adding participants:',
          err
        );

        this.isAddingParticipants =
          false;

        this.showUpcomingParticipantMessage(
          'Failed to add participants.',
          'error'
        );

      }

    });

}
  // =========================================================
  // CANCEL ADD PARTICIPANT
  // =========================================================
cancelAddUpcomingParticipant(): void {

  this.participantSearchText =
    '';

  this.selectedParticipantEmails =
    [];

  this.isAddingUpcomingParticipant =
    false;

  this.upcomingParticipantMessage =
    '';

  this.upcomingParticipantMessageType =
    '';

}

  // =========================================================
  // REMOVE UPCOMING MEETING PARTICIPANT
  // =========================================================
removeUpcomingParticipant(
  participant: any
): void {

  const meetingId =
    this.selectedUpcomingMeeting
      ?.meetingId;

  if (!meetingId) {

    return;

  }

  const participantEmail =
    this.getParticipantEmail(
      participant
    );

  if (!participantEmail) {

    this.showUpcomingParticipantMessage(
      'Participant email is not available.',
      'error'
    );

    return;

  }

  this.isRemovingParticipant =
    true;

  this.meetingService
    .removeParticipants(
      meetingId,
      [participantEmail]
    )
    .subscribe({

      next: () => {

        this.isRemovingParticipant =
          false;

        this.loadUpcomingParticipants(
          meetingId
        );

        this.showUpcomingParticipantMessage(
          'Participant removed successfully.',
          'success'
        );

      },

      error: (err) => {

        console.error(
          'Error removing participant:',
          err
        );

        this.isRemovingParticipant =
          false;

        this.showUpcomingParticipantMessage(
          'Failed to remove participant.',
          'error'
        );

      }

    });

}


  // =========================================================
  // CLOSE UPCOMING PARTICIPANTS
  // =========================================================

 closeUpcomingParticipants(): void {

  this.isUpcomingParticipantsOpen =
    false;

  this.selectedUpcomingMeeting =
    null;

  this.upcomingParticipants =
    [];

  this.availableParticipants =
    [];

  this.selectedParticipantEmails =
    [];

  this.participantSearchText =
    '';

  this.upcomingParticipantMessage =
    '';

  this.upcomingParticipantMessageType =
    '';

  this.isAddingUpcomingParticipant =
    false;

  this.isAddingParticipants =
    false;

}
  // =========================================================
  // ADD PARTICIPANTS
  // =========================================================
  //
  // Kept for compatibility with any
  // existing code that may call this method.
  //

  addParticipants(
    meeting: MeetingDto
  ): void {

    this.viewParticipants(
      meeting
    );

    this.isAddingUpcomingParticipant =
      true;

  }

// =========================================================
// EDIT MEETING
// =========================================================

isEditMeetingOpen: boolean = false;

isUpdatingMeeting: boolean = false;

selectedEditMeeting: MeetingDto | null = null;

editMeetingTitle: string = '';

editMeetingDate: string = '';

editMeetingDuration: number = 0;

editMeetingStartTime: string = '';

editMeetingEndTime: string = '';

editMeetingMessage: string = '';

editMeetingMessageType: 'success' | 'error' | '' = '';


editMeeting(
  meeting: MeetingDto
): void {

  if (!meeting.meetingId) {

    console.warn(
      'Meeting ID is missing.'
    );

    return;

  }

  this.selectedEditMeeting = meeting;

  this.editMeetingTitle =
    meeting.title || '';

  const startTime =
    this.toDate(
      meeting.startTime
    );

  const endTime =
    this.toDate(
      meeting.endTime
    );

  /*
   * HTML date input requires:
   * yyyy-MM-dd
   */
  if (startTime) {

    const year =
      startTime.getFullYear();

    const month =
      String(
        startTime.getMonth() + 1
      ).padStart(2, '0');

    const day =
      String(
        startTime.getDate()
      ).padStart(2, '0');

    this.editMeetingDate =
      `${year}-${month}-${day}`;

  } else {

    this.editMeetingDate = '';

  }


  /*
   * HTML time input requires:
   * HH:mm
   */
  this.editMeetingStartTime =
    startTime
      ? `${String(
          startTime.getHours()
        ).padStart(2, '0')}:${String(
          startTime.getMinutes()
        ).padStart(2, '0')}`
      : '';


  this.editMeetingEndTime =
    endTime
      ? `${String(
          endTime.getHours()
        ).padStart(2, '0')}:${String(
          endTime.getMinutes()
        ).padStart(2, '0')}`
      : '';


  /*
   * Calculate duration from existing
   * start and end time.
   */
  if (startTime && endTime) {

    this.editMeetingDuration =
      Math.round(
        (
          endTime.getTime() -
          startTime.getTime()
        ) /
        (1000 * 60)
      );

  } else {

    this.editMeetingDuration = 0;

  }


  this.editMeetingMessage = '';

  this.editMeetingMessageType = '';

  this.isUpdatingMeeting = false;

  this.isEditMeetingOpen = true;

}
saveEditedMeeting(): void {

  if (!this.selectedEditMeeting?.meetingId) {

    return;

  }

  if (!this.editMeetingTitle.trim()) {

    this.showEditMeetingMessage(
      'Meeting title is required.',
      'error'
    );

    return;

  }

  if (!this.editMeetingDate) {

    this.showEditMeetingMessage(
      'Meeting date is required.',
      'error'
    );

    return;

  }

  if (!this.editMeetingStartTime) {

    this.showEditMeetingMessage(
      'Start time is required.',
      'error'
    );

    return;

  }

  if (!this.editMeetingEndTime) {

    this.showEditMeetingMessage(
      'End time is required.',
      'error'
    );

    return;

  }


  /*
   * Make sure end time is after start time.
   */
  const startDate =
    new Date(
      `${this.editMeetingDate}T${this.editMeetingStartTime}`
    );

  const endDate =
    new Date(
      `${this.editMeetingDate}T${this.editMeetingEndTime}`
    );


  if (
    isNaN(startDate.getTime()) ||
    isNaN(endDate.getTime())
  ) {

    this.showEditMeetingMessage(
      'Please enter valid date and time values.',
      'error'
    );

    return;

  }


  if (
    endDate.getTime() <=
    startDate.getTime()
  ) {

    this.showEditMeetingMessage(
      'End time must be after start time.',
      'error'
    );

    return;

  }


  /*
   * Calculate duration automatically.
   */
  const durationMinutes =
    Math.round(
      (
        endDate.getTime() -
        startDate.getTime()
      ) /
      (1000 * 60)
    );


  this.editMeetingDuration =
    durationMinutes;


  /*
   * Convert date from:
   * yyyy-MM-dd
   *
   * to backend format:
   * dd-MM-yyyy
   */
  const [
    year,
    month,
    day
  ] =
    this.editMeetingDate.split('-');


  const formattedDate =
    `${day}-${month}-${year}`;


  /*
   * Convert time from:
   * HH:mm
   *
   * to backend format:
   * hh:mm AM/PM
   */
  const formattedStartTime =
    this.formatTimeForEdit(
      this.editMeetingStartTime
    );


  const formattedEndTime =
    this.formatTimeForEdit(
      this.editMeetingEndTime
    );


  const updatedMeeting: MeetingDto = {

    ...this.selectedEditMeeting,

    title:
      this.editMeetingTitle.trim(),

    date:
      formattedDate,

    startTime:
      formattedStartTime,

    endTime:
      formattedEndTime,

    duration:
      durationMinutes

  };


  this.isUpdatingMeeting =
    true;

  this.editMeetingMessage =
    '';

  this.editMeetingMessageType =
    '';


  this.meetingService
    .updateUpcomingMeeting(
      this.selectedEditMeeting.meetingId,
      updatedMeeting
    )
    .subscribe({

      next: (updatedMeetingResponse) => {

        this.isUpdatingMeeting =
          false;


        /*
         * Update the meeting directly
         * in the Upcoming Meetings list.
         */
        const index =
          this.upcomingMeetings.findIndex(
            meeting =>
              meeting.meetingId ===
              this.selectedEditMeeting?.meetingId
          );


        if (index !== -1) {

          const updatedStartTime =
            this.combineDateAndTime(
              formattedDate,
              formattedStartTime
            );


          const updatedEndTime =
            this.combineDateAndTime(
              formattedDate,
              formattedEndTime
            );


          this.upcomingMeetings[index] = {

            ...this.upcomingMeetings[index],

            title:
              updatedMeeting.title,

            date:
              formattedDate,

            startTime:
              updatedStartTime,

            endTime:
              updatedEndTime,

             duration:
             durationMinutes

          };

        }


        this.showEditMeetingMessage(
          'Meeting updated successfully.',
          'success'
        );


        /*
         * Close the edit card after
         * a short delay so the success
         * message can be seen.
         */
        setTimeout(() => {

          this.closeEditMeeting();

        }, 1200);

      },

      error: (err) => {

        console.error(
          'Error updating meeting:',
          err
        );

        this.isUpdatingMeeting =
          false;

        this.showEditMeetingMessage(
          'Failed to update meeting.',
          'error'
        );

      }

    });

}
private formatTimeForEdit(
  time: string
): string {

  const [
    hoursString,
    minutes
  ] =
    time.split(':');

  let hours =
    Number(hoursString);

  const period =
    hours >= 12
      ? 'PM'
      : 'AM';

  if (hours === 0) {

    hours = 12;

  } else if (hours > 12) {

    hours -= 12;

  }

  return `${String(hours).padStart(2, '0')}:${minutes} ${period}`;

}


private showEditMeetingMessage(
  message: string,
  type: 'success' | 'error'
): void {

  this.editMeetingMessage =
    message;

  this.editMeetingMessageType =
    type;

}
closeEditMeeting(): void {

  this.isEditMeetingOpen =
    false;

  this.selectedEditMeeting =
    null;

  this.editMeetingTitle =
    '';

  this.editMeetingDate =
    '';

  this.editMeetingDuration =
    0;

  this.editMeetingStartTime =
    '';

  this.editMeetingEndTime =
    '';

  this.editMeetingMessage =
    '';

  this.editMeetingMessageType =
    '';

  this.isUpdatingMeeting =
    false;

}
  // =========================================================
  // DELETE MEETING
  // =========================================================

  // =========================================================
// DELETE MEETING
// =========================================================

isDeleteMeetingOpen: boolean = false;

isDeletingMeeting: boolean = false;

selectedDeleteMeeting: MeetingDto | null = null;

deleteMeetingMessage: string = '';

deleteMeetingMessageType: 'success' | 'error' | '' = '';


deleteMeeting(
  meeting: MeetingDto
): void {

  if (!meeting.meetingId) {

    console.warn(
      'Meeting ID is missing.'
    );

    return;

  }

  this.selectedDeleteMeeting =
    meeting;

  this.deleteMeetingMessage =
    '';

  this.deleteMeetingMessageType =
    '';

  this.isDeletingMeeting =
    false;

  this.isDeleteMeetingOpen =
    true;

}


confirmDeleteMeeting(): void {

  if (
    !this.selectedDeleteMeeting?.meetingId
  ) {

    return;

  }

  const meetingId =
    this.selectedDeleteMeeting.meetingId;


  this.isDeletingMeeting =
    true;

  this.deleteMeetingMessage =
    '';

  this.deleteMeetingMessageType =
    '';


  this.meetingService
    .deleteUpcomingMeeting(
      meetingId
    )
    .subscribe({

      next: () => {

        console.log(
          'Meeting deleted successfully:',
          meetingId
        );


        /*
         * Remove the meeting immediately
         * from the Upcoming Meetings UI.
         */
        this.upcomingMeetings =
          this.upcomingMeetings.filter(
            item =>
              item.meetingId !==
              meetingId
          );


        this.isDeletingMeeting =
          false;

        this.deleteMeetingMessage =
          'Meeting deleted successfully.';

        this.deleteMeetingMessageType =
          'success';


        /*
         * Close the confirmation card
         * after showing the success message.
         */
        setTimeout(() => {

          this.closeDeleteMeeting();

        }, 1000);

      },

      error: (err) => {

        console.error(
          'Error deleting meeting:',
          err
        );

        this.isDeletingMeeting =
          false;

        this.deleteMeetingMessage =
          'Failed to delete meeting.';

        this.deleteMeetingMessageType =
          'error';

      }

    });

}


closeDeleteMeeting(): void {

  this.isDeleteMeetingOpen =
    false;

  this.isDeletingMeeting =
    false;

  this.selectedDeleteMeeting =
    null;

  this.deleteMeetingMessage =
    '';

  this.deleteMeetingMessageType =
    '';

}
private showUpcomingParticipantMessage(
  message: string,
  type: 'success' | 'error'
): void {

  this.upcomingParticipantMessage =
    message;

  this.upcomingParticipantMessageType =
    type;

  setTimeout(() => {

    this.upcomingParticipantMessage =
      '';

    this.upcomingParticipantMessageType =
      '';

  }, 3000);

}

  // =========================================================
  // MEETING DURATION
  // =========================================================

  getMeetingDuration(
    meeting: MeetingDto
  ): string {

    if (
      !meeting.startTime ||
      !meeting.endTime
    ) {

      return '';

    }


    const start =
      this.toDate(
        meeting.startTime
      );


    const end =
      this.toDate(
        meeting.endTime
      );


    if (
      !start ||
      !end
    ) {

      return '';

    }


    const durationMs =
      end.getTime() -
      start.getTime();


    const durationMinutes =
      Math.round(
        durationMs /
        (1000 * 60)
      );


    if (
      durationMinutes <= 0
    ) {

      return '';

    }


    const hours =
      Math.floor(
        durationMinutes / 60
      );


    const minutes =
      durationMinutes %
      60;


    if (
      hours > 0 &&
      minutes > 0
    ) {

      return `${hours} hr ${minutes} min`;

    }


    if (
      hours > 0
    ) {

      return `${hours} hr`;

    }


    return `${minutes} min`;

  }
getMeetingDate(
  meeting: MeetingDto
): string {

  /*
   * startTime is already created by
   * combineDateAndTime() using the
   * backend date + backend time.
   *
   * Therefore use that local Date directly
   * instead of parsing meeting.date again.
   */
  const date =
    this.toDate(
      meeting.startTime
    );

  if (!date) {

    return 'N/A';

  }

  return date.toLocaleDateString(
    'en-US',
    {
      weekday: 'short',
      month: 'short',
      day: 'numeric',
      year: 'numeric'
    }
  );

}


getMeetingStartTime(
  meeting: MeetingDto
): string {

  const date =
    this.toDate(meeting.startTime);

  if (!date) {
    return 'N/A';
  }

  return date.toLocaleTimeString(
    'en-US',
    {
      hour: 'numeric',
      minute: '2-digit',
      hour12: true
    }
  );
}


getMeetingEndTime(
  meeting: MeetingDto
): string {

  const date =
    this.toDate(meeting.endTime);

  if (!date) {
    return 'N/A';
  }

  return date.toLocaleTimeString(
    'en-US',
    {
      hour: 'numeric',
      minute: '2-digit',
      hour12: true
    }
  );
}

  // =========================================================
  // COMBINE DATE + TIME
  // =========================================================

  private combineDateAndTime(
    date: string | Date,
    time: string
  ): Date | undefined {

    if (
      !date ||
      !time
    ) {

      return undefined;

    }


  const dateValue =
  date instanceof Date
    ? date.toISOString().split('T')[0]
    : String(date).trim();


let fixedDate = dateValue;

if (
  /^\d{2}-\d{2}-\d{4}$/.test(dateValue)
) {

  const [day, month, year] =
    dateValue.split('-');

  fixedDate =
    `${year}-${month}-${day}`;

} else if (
  dateValue.includes('T')
) {

  fixedDate =
    dateValue.split('T')[0];

}

   const normalizedTime =
  String(time)
    .trim()
    .toUpperCase();

let hoursMinutes = '';
let period = '';

const timeMatch =
  normalizedTime.match(
    /^(\d{1,2}):(\d{2})\s*(AM|PM)$/
  );

if (timeMatch) {

  let hours =
    Number(timeMatch[1]);

  const minutes =
    Number(timeMatch[2]);

  period =
    timeMatch[3];

  if (period === 'PM' && hours !== 12) {
    hours += 12;
  }

  if (period === 'AM' && hours === 12) {
    hours = 0;
  }

  hoursMinutes =
    `${String(hours).padStart(2, '0')}:${String(minutes).padStart(2, '0')}`;

} else {

  hoursMinutes =
    normalizedTime;

}


const result =
  new Date(
    `${fixedDate}T${hoursMinutes}:00`
  );

    if (
      isNaN(
        result.getTime()
      )
    ) {

      return undefined;

    }


    return result;

  }

formatMeetingEndTime(
  meeting: MeetingDto
): string {

  if (meeting.displayEndTime) {
    return meeting.displayEndTime;
  }

  if (typeof meeting.endTime === 'string') {
    return meeting.endTime;
  }

  return '';
}
// formatMeetingTime(
//   time: string | undefined
// ): string {

//   if (!time) {

//     return '';

//   }


//   return time;

// }


  // =========================================================
  // SAFE DATE CONVERSION
  // =========================================================

  private parseDateSafely(
    value: string | Date | undefined
  ): Date | undefined {

    if (!value) {

      return undefined;

    }


    if (
      value instanceof Date
    ) {

      return value;

    }


    const fixedValue =
      value.includes(' ')
        ? value.replace(
            ' ',
            'T'
          )
        : value;


    const date =
      new Date(
        fixedValue
      );


    if (
      isNaN(
        date.getTime()
      )
    ) {

      return undefined;

    }


    return date;

  }


  // =========================================================
  // CONVERT STRING | DATE TO DATE
  // =========================================================

  private toDate(
  value: string | Date | undefined
): Date | undefined {

    if (!value) {

      return undefined;

    }

  // Already a Date object
  if (value instanceof Date) {

    if (
      value instanceof Date
    ) {

      return value;

    }

  const raw =
    value.trim();

    const date =
      new Date(
        value
      );

  // ============================================
  // FORMAT: YYYY-MM-DD
  // Example: 2026-09-05
  // ============================================

    return isNaN(
      date.getTime()
    )
      ? undefined
      : date;

    const month =
      Number(isoDate[2]) - 1;

    const day =
      Number(isoDate[3]);

    // Create LOCAL date
    return new Date(
      year,
      month,
      day,
      12,
      0,
      0,
      0
    );
  }


  // ============================================
  // FORMAT: DD-MM-YYYY
  // Example: 05-09-2026
  // ============================================

  const ddMmYyyy =
    raw.match(
      /^(\d{1,2})-(\d{1,2})-(\d{4})$/
    );

  if (ddMmYyyy) {

    const day =
      Number(ddMmYyyy[1]);

    const month =
      Number(ddMmYyyy[2]) - 1;

    const year =
      Number(ddMmYyyy[3]);

    // Create LOCAL date
    return new Date(
      year,
      month,
      day,
      12,
      0,
      0,
      0
    );
  }


  // ============================================
  // FULL DATETIME FALLBACK
  // ============================================

  const parsed =
    new Date(raw);

  return isNaN(parsed.getTime())
    ? undefined
    : parsed;

}


  // =========================================================
  // CURRENT TIME
  // =========================================================

  private updateDateTime(): void {

    const now =
      new Date();


    this.currentTime =
      now.toLocaleTimeString(
        [],
        {
          hour: '2-digit',
          minute: '2-digit',
          second: '2-digit'
        }
      );


    this.currentDate =
      now.toDateString();

  }


  // =========================================================
  // NEW MEETING BUTTON
  // =========================================================

  openNewMeeting(): void {

    this.router.navigate(
      ['/layout/new-meeting']
    );

  }


  // =========================================================
  // INSTANT MEETING
  // =========================================================

  onCreateMeeting(): void {

    const user =
      this.userDataService
        .getCurrentUserData();


    const userId =
      user?.id;


    if (!userId) {

      console.error(
        'User not logged in'
      );

      return;

    }


    const instantMeeting:
      MeetingDto = {

      title:
        'Instant Meeting',

      type:
        MeetingType.INSTANT,

      lobbyEnabled:
        false

    };


    this.meetingService
      .createMeeting(
        instantMeeting
      )
      .subscribe({

        next: (meeting) => {

          alert(
            `Meeting Created!\n\n` +
            `Meeting ID: ${meeting.meetingId}\n` +
            `Meeting Code: ${meeting.meetingCode}`
          );


          if (
            meeting.meetingCode
          ) {

            navigator.clipboard
              .writeText(
                meeting.meetingCode
              );

          }


          if (
            meeting.meetingId
          ) {

            this.router.navigate([
              '/layout/meet',
              meeting.meetingId
            ]);

          }

        },


        error: (err) => {

          console.error(
            'Create meeting error:',
            err
          );


          alert(
            'Failed to create meeting'
          );

        }

      });

  }


  // =========================================================
  // JOIN MEETING
  // =========================================================

  onJoinMeeting(): void {

    this.dialog.open(
      JoinMeetingComponent,
      {
        width: '450px',
        disableClose: true
      }
    );

  }


  // =========================================================
  // SCHEDULE MEETING
  // =========================================================

  // onScheduleMeeting(): void {

  //   this.dialog.open(
  //     ScheduleMeetingComponent,
  //     {
  //       width: '520px',
  //       height: 'auto',
  //       maxHeight: '90vh',
  //       disableClose: true,
  //       autoFocus: true,
  //       panelClass: 'compact-dialog'
  //     }
  //   );

  // }


  // =========================================================
  // SCREEN SHARE
  // =========================================================

  onShareScreen(): void {

    console.log(
      'Share screen'
    );

  }


  // =========================================================
  // COPY MEETING CODE
  // =========================================================

  copyCode(
    code?: string
  ): void {

    if (!code) {

      return;

    }


    navigator.clipboard
      .writeText(
        code
      );


    alert(
      'Meeting code copied!'
    );

  }


  // =========================================================
  // COPY MEETING ID
  // =========================================================

  copiedMeetingId:
    string | null = null;
 copyMeetingMessage: string = '';

 copyMeetingId(
  meetingId?: string
): void {

  if (!meetingId) {

    return;

  }

  navigator.clipboard
    .writeText(meetingId)
    .then(() => {

      this.copiedMeetingId =
        meetingId;

      this.copyMeetingMessage =
        'Meeting ID copied successfully.';

      setTimeout(() => {

        this.copiedMeetingId =
          null;

        this.copyMeetingMessage =
          '';

      }, 2000);

    })
    .catch(error => {

      console.error(
        'Failed to copy Meeting ID:',
        error
      );

      this.copyMeetingMessage =
        'Failed to copy Meeting ID.';

      setTimeout(() => {

        this.copyMeetingMessage =
          '';

      }, 2000);

    });

}


  // =========================================================
  // JOIN UPCOMING MEETING
  // =========================================================

  joinUpcomingMeeting(
    meeting: MeetingDto
  ): void {

    if (!meeting.meetingId) {

      return;

    }


    const dialogRef =
      this.dialog.open(
        JoinMeetingComponent,
        {
          width: '450px',
          disableClose: true
        }
      );


    dialogRef
      .componentInstance
      .joinForm
      .patchValue({

        meetingId:
          meeting.meetingId

      });

  }


  // =========================================================
  // HIGHLIGHT MEETING
  // =========================================================

  shouldHighlight(
    meeting: MeetingDto
  ): boolean {

    if (!meeting.startTime) {

      return false;

    }


    const startTime =
      this.toDate(
        meeting.startTime
      );


    if (!startTime) {

      return false;

    }


    const now =
      new Date();


    const timeDiff =
      startTime.getTime() -
      now.getTime();


    return (
      timeDiff <=
        5 * 60 * 1000 &&
      timeDiff > 0
    );

  }


  // =========================================================
  // MEETING STATUS
  // =========================================================

  getMeetingStatus(
    meeting: MeetingDto
  ): string {

    if (
      meeting.status ===
      MeetingStatus.ACTIVE
    ) {

      return 'ACTIVE';

    }


    if (
      meeting.status ===
      MeetingStatus.ENDED
    ) {

      return 'ENDED';

    }


    return 'SCHEDULED';

  }


  // =========================================================
  // LOAD LOCAL STORAGE MEETINGS
  // =========================================================

  private loadLocalScheduledMeetings(): void {

    const storedData =
      localStorage.getItem(
        'scheduledMeetings'
      );


    if (!storedData) {

      return;

    }


    let storedMeetings:
      LocalScheduledMeeting[] = [];


    try {

      storedMeetings =
        JSON.parse(
          storedData
        );

    } catch (error) {

      console.error(
        'Error reading scheduled meetings from localStorage:',
        error
      );

      return;

    }


    const localMeetings:
      MeetingDto[] =
      storedMeetings

        .map((meeting) => {

          const startTime =
            new Date(
              `${meeting.date}T${meeting.startTime}`
            );


          const endTime =
            new Date(
              `${meeting.date}T${meeting.endTime}`
            );


          return {

            meetingId:
              meeting.meetingId,

            title:
              meeting.title,

            description:
              meeting.description,

            startTime:
              startTime,

            endTime:
              endTime,

            status:
              MeetingStatus.SCHEDULED,

            isHost:
              true

          } as MeetingDto;

        });


    const validLocalMeetings =
      localMeetings.filter(
        (meeting) => {

          const start =
            this.toDate(
              meeting.startTime
            );


          if (!start) {

            return false;

          }


          return (
            start.getTime() >
            new Date().getTime()
          );

        }
      );


    const existingIds =
      new Set<string>();


    this.upcomingMeetings
      .forEach((meeting) => {

        if (
          meeting.meetingId
        ) {

          existingIds.add(
            meeting.meetingId
          );

        }

      });


    const newLocalMeetings =
      validLocalMeetings.filter(
        (meeting) => {

          return (
            !meeting.meetingId ||
            !existingIds.has(
              meeting.meetingId
            )
          );

        }
      );


    this.upcomingMeetings = [

      ...this.upcomingMeetings,

      ...newLocalMeetings

    ];


    this.upcomingMeetings.sort(
      (a, b) => {

        const dateA =
          this.toDate(
            a.startTime
          );


        const dateB =
          this.toDate(
            b.startTime
          );


        const timeA =
          dateA
            ? dateA.getTime()
            : 0;


        const timeB =
          dateB
            ? dateB.getTime()
            : 0;


        return timeA - timeB;

      }
    );

  }


  // =========================================================
  // NOTIFICATIONS
  // =========================================================

  get unreadNotifications(): Notification[] {

    return this.notifications.filter(
      notification =>
        !notification.read
    );

  }


  get readNotifications(): Notification[] {

    return this.notifications.filter(
      notification =>
        notification.read
    );

  }


  get sortedNotifications(): Notification[] {

    const getMinutesAgo =
      (time: string): number => {

        const value =
          time.toLowerCase()
            .trim();


        if (
          value.includes(
            'just now'
          )
        ) {

          return 0;

        }


        const match =
          value.match(
            /(\d+)\s*(min|minute|hour|day)/
          );


        if (!match) {

          return Number.MAX_SAFE_INTEGER;

        }


        const number =
          Number(
            match[1]
          );


        const unit =
          match[2];


        if (
          unit === 'min' ||
          unit === 'minute'
        ) {

          return number;

        }


        if (
          unit === 'hour'
        ) {

          return number * 60;

        }


        if (
          unit === 'day'
        ) {

          return number * 24 * 60;

        }


        return Number.MAX_SAFE_INTEGER;

      };


    return [
      ...this.notifications
    ].sort(
      (a, b) =>
        getMinutesAgo(a.time) -
        getMinutesAgo(b.time)
    );

  }


  toggleNotifications(): void {

    if (
      this.showNotifications
    ) {

      this.notifications =
        this.notifications.map(
          notification => ({
            ...notification,
            read: true
          })
        );


      this.showNotifications =
        false;


      return;

    }


    this.showNotifications =
      true;

  }


  markAllAsRead(): void {

    this.notifications =
      this.notifications.map(
        notification => ({
          ...notification,
          read: true
        })
      );

  }


  openNotification(
    notification: Notification
  ): void {

    this.notifications =
      this.notifications.map(
        item => {

          if (
            item.id ===
            notification.id
          ) {

            return {

              ...item,

              read: true

            };

          }


          return item;

        }
      );

  }


  ngOnDestroy(): void {

    if (
      this.timeSubscription
    ) {

      this.timeSubscription.unsubscribe();

    }


    if (
      this.meetingRefreshSubscription
    ) {

      this.meetingRefreshSubscription
        .unsubscribe();

    }

  }


  // =========================================================
  // SETTINGS
  // =========================================================

  toggleSettings(
    event: Event
  ): void {

    event.stopPropagation();


    this.showSettings =
      !this.showSettings;


    this.showNotifications =
      false;

  }


  closeSettings(): void {

    this.showSettings =
      false;

  }


  toggleAutoAudio(): void {

    this.settings.autoConnectAudio =
      this.settings.autoConnectAudio ===
        'Wi-Fi or cellular data'
        ? 'Off'
        : 'Wi-Fi or cellular data';

  }

}