import { Component, OnInit, OnDestroy, EventEmitter, Output } from '@angular/core';
import { CommonModule, DatePipe } from '@angular/common';
import { MatIconModule } from '@angular/material/icon';
import { MatDialog, MatDialogModule } from '@angular/material/dialog';
import { Router } from '@angular/router';
import { Subscription, interval } from 'rxjs';
import { FormsModule } from '@angular/forms';


import { MeetingService } from 'src/app/core/services/meeting.service';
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
import { RecordingsComponent } from '../recordings/recordings.component';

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
    DatePipe,
    MatIconModule,
    MatDialogModule,
    FormsModule,
    AttendanceComponent,
    CalendarComponent,
     RecordingsComponent,
  ],

  templateUrl: './landing-page.component.html',

  styleUrls: ['./landing-page.component.scss']

  
})


export class LandingPageComponent implements OnInit, OnDestroy {

  


 activePage: string = 'dashboard';

currentTime: string = '';
currentDate: string = '';

upcomingMeetings: MeetingDto[] = [];
openMeetingMenuId: string | null = null;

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

showPage(page: string): void {
  this.activePage = page;
}

notifications: Notification[] = [];

// notifications: Notification[] = [
//   {
//     id: 1,
//     title: 'New meeting scheduled',
//     message: 'Team Standup scheduled at 10:00 AM',
//     icon: 'groups',
//     time: '2 min ago',
//     read: false
//   },
//   {
//     id: 2,
//     title: 'Meeting reminder',
//     message: 'Design Review meeting in 30 minutes',
//     icon: 'event',
//     time: '15 min ago',
//     read: false
//   },
//   {
//     id: 3,
//     title: 'New meeting invitation',
//     message: 'You were invited to Project Discussion',
//     icon: 'person_add',
//     time: '1 hour ago',
//     read: false
//   },
//   {
//     id: 4,
//     title: 'Project updated',
//     message: 'Project status updated successfully',
//     icon: 'assignment_turned_in',
//     time: 'Yesterday',
//     read: true
//   },
//   {
//     id: 5,
//     title: 'Meeting ended',
//     message: 'Spring Planning meeting has ended',
//     icon: 'done_all',
//     time: '2 days ago',
//     read: true
//   }
// ];

private loadNotifications(): void {

  this.meetingService.getNotifications().subscribe({

    next: (notifications: Notification[]) => {

      this.notifications = notifications;

      console.log(
        'Notifications loaded:',
        this.notifications
      );

    },

    error: (err) => {

      console.error(
        'Error loading notifications:',
        err
      );

      this.notifications = [];

    }

  });

}

  private timeSubscription!: Subscription;
  private meetingRefreshSubscription!: Subscription;


  constructor(
    private meetingService: MeetingService,
    private dialog: MatDialog,
    private userDataService: UserDataService,
    private tokenService: TokenService,
    private router: Router
  ) {}

  


  // =========================================================
  // INITIALIZE
  // =========================================================

  ngOnInit(): void {

    // Display current time
    this.updateDateTime();

    // Update time every second
    this.timeSubscription = interval(1000).subscribe(() => {
      this.updateDateTime();
    });


    /*
     * IMPORTANT:
     *
     * Load localStorage meetings first.
     *
     * This works even if backend/user is unavailable.
     */
    //this.loadLocalScheduledMeetings();

    /*
     * Load backend meetings.
     */
    this.loadUpcomingMeetings();

     // LOAD NOTIFICATIONS
    this.loadNotifications();

    /*
     * Refresh backend + local meetings every minute.
     */
    this.meetingRefreshSubscription =
      interval(60000).subscribe(() => {

        this.loadUpcomingMeetings();

         // Refresh notifications too
        this.loadNotifications();

      });


    /*
     * Get current user.
     *
     * Backend functionality still uses your existing
     * UserDataService.
     */
    const user = this.userDataService.getCurrentUserData();

    const userId = user?.id;


    /*
     * If user is not available,
     * don't stop localStorage functionality.
     */
    if (!userId) {

      console.warn(
        'User not available. Showing local meetings only.'
      );

      return;
    }


  }




  // =========================================================
  // LOAD BACKEND MEETINGS
  // =========================================================

private loadUpcomingMeetings(): void {

  this.meetingService
    .getUpcomingMeetings()
    .subscribe({

      next: (res) => {

        // Get the REAL email first.
        // Do not prefer getUsername(), because it may return "chanikya".
        const currentUserEmail = String(
          this.userDataService.getCurrentUserData()?.email ||
          this.userDataService.getCurrentUserData()?.userEmail ||
          this.tokenService.getUsername() ||
          ''
        )
          .trim()
          .toLowerCase();

        const localHostMeetingIds = new Set<string>();
        const localHostMeetingKeys = new Set<string>();

        const normalize = (value: any): string =>
          String(value ?? '')
            .trim()
            .toLowerCase();

        const makeMeetingKey = (
          title: any,
          date: any,
          startTime: any
        ): string =>
          [
            normalize(title),
            normalize(date),
            normalize(startTime)
          ].join('|');

        // =====================================================
        // LOCAL HOST MEETINGS
        // =====================================================

        try {

          const storedData =
            localStorage.getItem('scheduledMeetings');

          if (storedData) {

            const storedMeetings =
              JSON.parse(storedData);

            if (Array.isArray(storedMeetings)) {

              storedMeetings.forEach(
                (meeting: any) => {

                  if (meeting?.meetingId) {

                    localHostMeetingIds.add(
                      normalize(
                        meeting.meetingId
                      )
                    );

                  }

                  if (
                    meeting?.title &&
                    meeting?.date &&
                    meeting?.startTime
                  ) {

                    localHostMeetingKeys.add(
                      makeMeetingKey(
                        meeting.title,
                        meeting.date,
                        meeting.startTime
                      )
                    );

                  }

                }
              );

            }

          }

        } catch (error) {

          console.warn(
            'Could not read local scheduled meetings.',
            error
          );

        }

        // =====================================================
        // CONVERT BACKEND MEETINGS
        // =====================================================

        const backendMeetings: MeetingDto[] =
          (Array.isArray(res) ? res : [])
            .map((meeting: any) => {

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

              const meetingId =
                normalize(
                  meeting?.meetingId ||
                  meeting?.id
                );

              // Check backend host information.
              const backendSaysHost =
                this.isCurrentUserHost(
                  meeting
                );

              // Check locally scheduled meetings.
              const localSaysHost =
                (!!meetingId &&
                  localHostMeetingIds.has(
                    meetingId
                  )) ||
                localHostMeetingKeys.has(
                  makeMeetingKey(
                    meeting?.title,
                    meeting?.date,
                    meeting?.startTime
                  )
                );

              const isHost =
                backendSaysHost ||
                localSaysHost;

              // =================================================
              // RESOLVE HOST EMAIL
              // =================================================

              const backendHostEmail =
                String(
                  meeting?.hostEmail ||
                  meeting?.host?.email ||
                  meeting?.host?.userEmail ||
                  meeting?.createdByEmail ||
                  meeting?.organizerEmail ||
                  ''
                )
                  .trim()
                  .toLowerCase();

              // Example:
              //
              // backendHostEmail = "chanikya"
              // currentUserEmail = "chanikya@gmail.com"
              //
              // emailUsername = "chanikya"
              //
              // Therefore:
              // resolvedHostEmail = "chanikya@gmail.com"

              const emailUsername =
                currentUserEmail.includes('@')
                  ? currentUserEmail.split('@')[0]
                  : '';

              const resolvedHostEmail =
                backendHostEmail === emailUsername &&
                currentUserEmail.includes('@')
                  ? currentUserEmail
                  : backendHostEmail;

              // =================================================
              // DEBUG
              // =================================================

              console.log(
                '========== UPCOMING MEETING HOST CHECK =========='
              );

              console.log(
                'Current User Email:',
                currentUserEmail
              );

              console.log(
                'Meeting ID:',
                meetingId
              );

              console.log(
                'Backend Host:',
                backendSaysHost
              );

              console.log(
                'Local Host:',
                localSaysHost
              );

              console.log(
                'FINAL IS HOST:',
                isHost
              );

              console.log(
                'Backend Host Email:',
                backendHostEmail
              );

              console.log(
                'Resolved Host Email:',
                resolvedHostEmail
              );

              console.log(
                'Backend Host Name:',
                meeting?.hostName
              );

              console.log(
                'Full Meeting:',
                meeting
              );

              console.log(
                '================================================='
              );

              // =================================================
              // RETURN MEETING
              // =================================================

              return {

                ...meeting,

                hostEmail:
                  resolvedHostEmail,

                hostName:
                  meeting?.hostName ||
                  meeting?.host?.name ||
                  meeting?.host?.fullName ||
                  meeting?.host?.displayName ||
                  undefined,

                startTime,

                endTime,

                isHost

              } as MeetingDto;

            });

        // =====================================================
        // UPDATE UPCOMING MEETINGS
        // =====================================================

        this.upcomingMeetings =
          backendMeetings;

        this.loadLocalScheduledMeetings();

      },

      // =======================================================
      // ERROR
      // =======================================================

      error: (err: any) => {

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


  private isCurrentUserHost(meeting: any): boolean {

    const user = this.userDataService.getCurrentUserData();

    const normalize = (value: any): string =>
      String(value ?? '').trim().toLowerCase();

    const currentUserEmails = [
      this.tokenService.getUsername(),
      user?.email,
      user?.userEmail
    ].map(normalize).filter(Boolean);

    const currentUserNames = [
      user?.name,
      user?.fullName,
      user?.displayName,
      user?.username,
      user?.firstName,
      user?.lastName,
      [user?.firstName, user?.lastName].filter(Boolean).join(' ')
    ].map(normalize).filter(Boolean);

    currentUserEmails.forEach(email => {
      if (email.includes('@')) {
        const username = email.split('@')[0];
        if (username) currentUserNames.push(normalize(username));
      }
    });

    const hostEmails = [
      meeting?.hostEmail,
      meeting?.host?.email,
      meeting?.host?.userEmail,
      meeting?.host?.username,
      meeting?.createdByEmail,
      meeting?.createdBy?.email,
      meeting?.createdBy?.userEmail,
      meeting?.organizerEmail,
      meeting?.organizer?.email,
      meeting?.organizer?.userEmail,
      meeting?.creatorEmail,
      meeting?.creator?.email,
      meeting?.creator?.userEmail
    ].map(normalize).filter(Boolean);

    const emailMatch = currentUserEmails.some(email => hostEmails.includes(email));

    if (emailMatch) {
      console.log('CURRENT USER IS HOST - EMAIL MATCH', { currentUserEmails, hostEmails });
      return true;
    }

    const hostNames = [
      meeting?.hostName,
      meeting?.host?.name,
      meeting?.host?.fullName,
      meeting?.host?.displayName,
      meeting?.host?.username,
      meeting?.host?.firstName,
      meeting?.host?.lastName,
      meeting?.createdByName,
      meeting?.createdBy?.name,
      meeting?.createdBy?.fullName,
      meeting?.createdBy?.displayName,
      meeting?.createdBy?.username,
      meeting?.organizerName,
      meeting?.organizer?.name,
      meeting?.organizer?.fullName,
      meeting?.organizer?.displayName,
      meeting?.creatorName,
      meeting?.creator?.name,
      meeting?.creator?.fullName,
      meeting?.creator?.displayName
    ].map(normalize).filter(Boolean);

    if (meeting?.hostEmail && !String(meeting.hostEmail).includes('@')) {
      hostNames.push(normalize(meeting.hostEmail));
    }

    // -------------------------------------------------------
    // 2. EXACT NAME / USERNAME MATCH
    // -------------------------------------------------------

    const nameMatch =
      currentUserNames.some(name =>
        hostNames.includes(name)
      );

    if (nameMatch) {
      return true;
    }

    return false;
  }

  toggleMeetingMenu(meeting: MeetingDto, event: Event): void {

    event.stopPropagation();

    if (!this.isMeetingHost(meeting)) {
      return;
    }

    if (this.openMeetingMenuId === meeting.meetingId) {

      this.openMeetingMenuId = null;

    } else {

      this.openMeetingMenuId =
      meeting.meetingId ?? null;
    }
  }

  isMeetingHost(meeting: MeetingDto): boolean {

    if (
      (meeting as any)?.isHost === true ||
      (meeting as any)?.isHost === 'true'
    ) {
      return true;
    }

    return this.isCurrentUserHost(meeting);
  }


getHostName(meeting: MeetingDto): string {

  const user =
    this.userDataService.getCurrentUserData();

  /*
   * Host email already resolved in loadUpcomingMeetings().
   * Example:
   *
   * backend hostEmail = "chanikya"
   * logged-in email   = "chanikya@gmail.com"
   *
   * resolved hostEmail = "chanikya@gmail.com"
   */

  const hostEmail =
    String(
      (meeting as any)?.hostEmail || ''
    )
      .trim()
      .toLowerCase();

  if (hostEmail.includes('@')) {
    return hostEmail;
  }

  /*
   * If the backend still gives only "chanikya",
   * use the logged-in user's actual email.
   */

  const currentUserEmail =
    String(
      user?.email ||
      user?.userEmail ||
      ''
    )
      .trim()
      .toLowerCase();

  const hostUsername =
    hostEmail;

  const currentUsername =
    currentUserEmail.includes('@')
      ? currentUserEmail.split('@')[0]
      : '';

  if (
    hostUsername &&
    currentUsername &&
    hostUsername === currentUsername
  ) {
    return currentUserEmail;
  }

  /*
   * Final fallback.
   */

  return (
    hostEmail ||
    currentUserEmail ||
    'Unknown'
  );
}


formatMeetingDate(
  meeting: MeetingDto
): string {

  // Use original display date first
  const date =
    meeting.displayDate ||
    (typeof meeting.date === 'string'
      ? meeting.date
      : '');

  if (!date) {
    return '';
  }

  const parts =
    date.split('-');

  if (parts.length !== 3) {
    return date;
  }

  const day =
    Number(parts[0]);

  const month =
    Number(parts[1]);

  const year =
    Number(parts[2]);

  const monthNames = [
    'Jan',
    'Feb',
    'Mar',
    'Apr',
    'May',
    'Jun',
    'Jul',
    'Aug',
    'Sep',
    'Oct',
    'Nov',
    'Dec'
  ];

  return `${monthNames[month - 1]} ${day}`;
}


formatMeetingStartTime(
  meeting: MeetingDto
): string {

  if (meeting.displayStartTime) {
    return meeting.displayStartTime;
  }

  if (typeof meeting.startTime === 'string') {
    return meeting.startTime;
  }

  return '';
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


    if (value instanceof Date) {
      return value;
    }


    /*
     * Convert:
     *
     * 2026-08-19 14:30
     *
     * to:
     *
     * 2026-08-19T14:30
     */
    const fixedValue =
      value.includes(' ')
        ? value.replace(' ', 'T')
        : value;


    const date =
      new Date(fixedValue);


    if (isNaN(date.getTime())) {
      return undefined;
    }


    return date;

  }


  // =========================================================
  // CONVERT STRING | DATE TO DATE
  // =========================================================

  private combineDateAndTime(
    dateValue: string | Date | undefined,
    timeValue: string | undefined
  ): string | undefined {
    if (!dateValue || !timeValue) {
      return undefined;
    }

    const date = this.toDate(dateValue);
    if (!date) {
      return undefined;
    }

    const normalizedTime = String(timeValue).trim();
    const timeMatch = normalizedTime.match(/^(\d{1,2}):(\d{2})\s*(AM|PM)?$/i);

    if (!timeMatch) {
      return `${date.toISOString().split('T')[0]}T${normalizedTime}`;
    }

    let hours = Number(timeMatch[1]);
    const minutes = Number(timeMatch[2]);
    const meridiem = timeMatch[3]?.toUpperCase();

    if (meridiem === 'AM' && hours === 12) {
      hours = 0;
    }

    if (meridiem === 'PM' && hours !== 12) {
      hours += 12;
    }

    const localDate = new Date(date);
    localDate.setHours(hours, minutes, 0, 0);

    return localDate.toISOString();
  }

  private toDate(
  value: string | Date | undefined
): Date | undefined {

  if (!value) {
    return undefined;
  }

  // Already a Date object
  if (value instanceof Date) {

    return isNaN(value.getTime())
      ? undefined
      : value;
  }

  const raw =
    value.trim();


  // ============================================
  // FORMAT: YYYY-MM-DD
  // Example: 2026-09-05
  // ============================================

  const isoDate =
    raw.match(
      /^(\d{4})-(\d{1,2})-(\d{1,2})$/
    );

  if (isoDate) {

    const year =
      Number(isoDate[1]);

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

    const now = new Date();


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

  viewParticipants(meeting: MeetingDto): void {
    console.log('View participants', meeting);
  }

  addParticipants(meeting: MeetingDto): void {
    console.log('Add participants', meeting);
  }

  removeParticipant(meeting: MeetingDto): void {
    console.log('Remove participant', meeting);
  }

  deleteMeeting(meeting: MeetingDto): void {
    console.log('Delete meeting', meeting);
  }


  // =========================================================
  // NEW MEETING BUTTON
  // =========================================================

  openNewMeeting(): void {

    /*
     * IMPORTANT:
     *
     * Do NOT call onCreateMeeting() here.
     *
     * New Meeting button should open
     * the New Meeting form.
     */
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


    const instantMeeting: MeetingDto = {

      title: 'Instant Meeting',

      type: MeetingType.INSTANT,

      lobbyEnabled: false

    };


    this.meetingService
      .createMeeting(instantMeeting)
      .subscribe({

        next: (meeting) => {

          alert(
            `Meeting Created!\n\n` +
            `Meeting ID: ${meeting.meetingId}\n` +
            `Meeting Code: ${meeting.meetingCode}`
          );


          if (meeting.meetingCode) {

            navigator.clipboard
              .writeText(
                meeting.meetingCode
              );

          }


          if (meeting.meetingId) {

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
      .writeText(code);


    alert(
      'Meeting code copied!'
    );

  }

  copiedMeetingId: string | null = null;

copyMeetingId(meetingId?: string): void {

  if (!meetingId) {
    return;
  }

  navigator.clipboard.writeText(meetingId).then(() => {

    this.copiedMeetingId = meetingId;

    setTimeout(() => {
      this.copiedMeetingId = null;
    }, 2000);

  }).catch(error => {

    console.error('Failed to copy Meeting ID:', error);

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


    /*
     * If this is a localStorage meeting,
     * you can later connect this to your backend.
     */
    this.router.navigate([
      '/layout/meet',
      meeting.meetingId
    ]);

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
      startTime.getTime()
      -
      now.getTime();


    return (
      timeDiff <= 5 * 60 * 1000 &&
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


    /*
     * No locally scheduled meetings.
     */
    if (!storedData) {
      return;
    }


    let storedMeetings:
      LocalScheduledMeeting[] = [];


    // -------------------------------------------------------
    // READ JSON
    // -------------------------------------------------------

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


    // -------------------------------------------------------
    // CONVERT LOCAL STORAGE DATA
    // -------------------------------------------------------

    const localMeetings:
      MeetingDto[] =
      storedMeetings

        .map((meeting) => {

          /*
           * Create start Date.
           */
          const startTime =
            new Date(
              `${meeting.date}T${meeting.startTime}`
            );


          /*
           * Create end Date.
           */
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
              MeetingStatus.SCHEDULED

          } as MeetingDto;

        });


    // -------------------------------------------------------
    // ONLY FUTURE MEETINGS
    // -------------------------------------------------------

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


    // -------------------------------------------------------
    // PREVENT DUPLICATES
    // -------------------------------------------------------

    const existingIds =
      new Set<string>();


    this.upcomingMeetings
      .forEach((meeting) => {

        if (meeting.meetingId) {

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


    // -------------------------------------------------------
    // MERGE BACKEND + LOCAL
    // -------------------------------------------------------

    this.upcomingMeetings = [

      ...this.upcomingMeetings,

      ...newLocalMeetings

    ];


    // -------------------------------------------------------
    // SORT BY START TIME
    // -------------------------------------------------------

    this.upcomingMeetings.sort(
      (a, b) => {

        /*
         * IMPORTANT:
         *
         * startTime can be string OR Date.
         *
         * Therefore we convert it using
         * toDate() before getTime().
         */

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

get unreadNotifications(): Notification[] {
  return this.notifications.filter(
    notification => !notification.read
  );
}

get readNotifications(): Notification[] {
  return this.notifications.filter(
    notification => notification.read
  );
}

/* Latest notification first */
/* Latest notification first */
get sortedNotifications(): Notification[] {

  return [...this.notifications].sort(
    (a, b) => {

      const dateA =
        new Date(a.createdAt).getTime();

      const dateB =
        new Date(b.createdAt).getTime();

      return dateB - dateA;

    }
  );

}

getNotificationTime(
  notification: Notification
): string {

  if (!notification.createdAt) {
    return '';
  }

  const created =
    new Date(notification.createdAt);

  const now =
    new Date();

  const difference =
    now.getTime() - created.getTime();

  const minutes =
    Math.floor(
      difference / (1000 * 60)
    );

  if (minutes < 1) {
    return 'Just now';
  }

  if (minutes < 60) {
    return `${minutes} min ago`;
  }

  const hours =
    Math.floor(minutes / 60);

  if (hours < 24) {
    return `${hours} hour${hours > 1 ? 's' : ''} ago`;
  }

  const days =
    Math.floor(hours / 24);

  if (days < 7) {
    return `${days} day${days > 1 ? 's' : ''} ago`;
  }

  return created.toLocaleDateString();

}

toggleNotifications(): void {

  if (this.showNotifications) {

    this.showNotifications = false;

    return;
  }

  this.showNotifications = true;

   // Load latest notifications
  this.loadNotifications();

}

markAllAsRead(): void {

  this.meetingService.markAllNotificationsAsRead().subscribe({next: () => {

    this.notifications =this.notifications.map(notification => ({...notification,read: true}));

  },

    error: (err) => {console.error('Failed to mark notifications as read:',err);}

  });

}

openNotification(notification: Notification): void {

  if (!notification.read) {

    this.meetingService.markNotificationAsRead(notification.id).subscribe({

      next: () => {

        this.notifications =this.notifications.map(item => {

          if (item.id === notification.id) {

            return {...item,read: true};

          }

          return item;

        });

  },

    error: (err) => {
      console.error('Failed to mark notification as read:',err);

    }
  });

}

  /*
   * If notification belongs to a meeting,
   * open that meeting.
   */
  if (notification.meetingId) {

    this.router.navigate([
      '/layout/meet',
      notification.meetingId
    ]);

  }

}

getNotificationTitle(
  notification: Notification
): string {

  const message =
    notification.message?.toLowerCase() || '';


  if (message.includes('invite')) {
    return 'Meeting Invitation';
  }


  if (message.includes('scheduled')) {
    return 'Meeting Scheduled';
  }


  if (message.includes('started')) {
    return 'Meeting Started';
  }


  if (message.includes('ended')) {
    return 'Meeting Ended';
  }


  if (message.includes('cancel')) {
    return 'Meeting Cancelled';
  }


  if (message.includes('join')) {
    return 'Meeting Update';
  }


  return 'Notification';

}

getNotificationIcon(
  notification: Notification
): string {

  const message =
    notification.message?.toLowerCase() || '';


  if (message.includes('invite')) {
    return 'person_add';
  }


  if (message.includes('scheduled')) {
    return 'event';
  }


  if (message.includes('started')) {
    return 'play_circle';
  }


  if (message.includes('ended')) {
    return 'done_all';
  }


  if (message.includes('cancel')) {
    return 'event_busy';
  }


  if (message.includes('join')) {
    return 'groups';
  }


  return 'notifications';

}


  // =========================================================
  // DESTROY
  // =========================================================

  ngOnDestroy(): void {

    if (this.timeSubscription) {

      this.timeSubscription.unsubscribe();

    }


    if (
      this.meetingRefreshSubscription
    ) {

      this.meetingRefreshSubscription
        .unsubscribe();

    }

  }

  toggleSettings(event: Event): void {
  event.stopPropagation();

  this.showSettings = !this.showSettings;

  this.showNotifications = false;
}

closeSettings(): void {
  this.showSettings = false;
}

toggleAutoAudio(): void {
  this.settings.autoConnectAudio =
    this.settings.autoConnectAudio === 'Wi-Fi or cellular data'
      ? 'Off'
      : 'Wi-Fi or cellular data';
}

}

