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
import { UserDataService } from 'src/app/core/services/user-data.service';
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

interface Notification {
  id: number;
  title: string;
  message: string;
  icon: string;
  time: string;
  read: boolean;
}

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


  constructor(
    private meetingService: MeetingService,
    private dialog: MatDialog,
    private userDataService: UserDataService,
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
    this.loadLocalScheduledMeetings();

    /*
     * Load backend meetings.
     */
    this.loadUpcomingMeetings();

    /*
     * Refresh backend + local meetings every minute.
     */
    this.meetingRefreshSubscription =
      interval(60000).subscribe(() => {

        this.loadUpcomingMeetings();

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

    this.meetingService.getUpcomingMeetings().subscribe({

      next: (res) => {

        /*
         * Convert backend meetings
         * into safe Date objects.
         */
        const backendMeetings: MeetingDto[] = res

          .map((meeting: any) => {

            const startTime = this.combineDateAndTime(
            meeting.date,
            meeting.startTime
          );

          const endTime = this.combineDateAndTime(
            meeting.date,
            meeting.endTime
          );

          return {
            ...meeting,
            startTime: startTime,
            endTime: endTime
          } as MeetingDto;

        })

          // .filter((meeting) => {

          //   if (!meeting.startTime) {
          //     return false;
          //   }

          //   const start =
          //     this.toDate(meeting.startTime);

          //   return start !== undefined && start.getTime() > new Date().getTime();

          // });


        /*
         * Keep backend meetings.
         */
        this.upcomingMeetings = backendMeetings;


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


        /*
         * Backend failed.
         *
         * LocalStorage meetings should still work.
         */
        this.loadLocalScheduledMeetings();

      }

    });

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

  const user =
    this.userDataService.getCurrentUserData();

  if (!user) {
    return false;
  }

  /*
   * IMPORTANT:
   *
   * Change `hostId` below to the actual
   * host field returned by your backend.
   */

  return String((meeting as any).hostId) === String(user.id);
}

viewParticipants(meeting: MeetingDto): void {

  this.openMeetingMenuId = null;

  console.log(
    'View participants:',
    meeting.meetingId
  );

}

addParticipants(meeting: MeetingDto): void {

  this.openMeetingMenuId = null;

  console.log(
    'Add participants:',
    meeting.meetingId
  );

}

removeParticipant(meeting: MeetingDto): void {

  this.openMeetingMenuId = null;

  console.log(
    'Remove participant:',
    meeting.meetingId
  );

}

deleteMeeting(meeting: MeetingDto): void {

  this.openMeetingMenuId = null;

  const confirmed =
    confirm(
      `Are you sure you want to delete "${meeting.title}"?`
    );

  if (!confirmed) {
    return;
  }

  console.log(
    'Delete meeting:',
    meeting.meetingId
  );

}


  private combineDateAndTime(
  date: string | Date,
  time: string
): Date | undefined {

  if (!date || !time) {
    return undefined;
  }

  const dateValue =
    date instanceof Date
      ? date.toISOString().split('T')[0]
      : date;

  const fixedDate =
    dateValue.includes('T')
      ? dateValue.split('T')[0]
      : dateValue;

  const result =
    new Date(`${fixedDate}T${time}`);

  if (isNaN(result.getTime())) {
    return undefined;
  }

  return result;
}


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

  private toDate(
    value: string | Date | undefined
  ): Date | undefined {

    if (!value) {
      return undefined;
    }


    if (value instanceof Date) {
      return value;
    }


    const date =
      new Date(value);


    return isNaN(date.getTime())
      ? undefined
      : date;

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

  const getMinutesAgo = (time: string): number => {

    const value = time.toLowerCase().trim();

    if (value.includes('just now')) {
      return 0;
    }

    const match = value.match(/(\d+)\s*(min|minute|hour|day)/);

    if (!match) {
      return Number.MAX_SAFE_INTEGER;
    }

    const number = Number(match[1]);
    const unit = match[2];

    if (unit === 'min' || unit === 'minute') {
      return number;
    }

    if (unit === 'hour') {
      return number * 60;
    }

    if (unit === 'day') {
      return number * 24 * 60;
    }

    return Number.MAX_SAFE_INTEGER;
  };

  return [...this.notifications].sort(
    (a, b) => getMinutesAgo(a.time) - getMinutesAgo(b.time)
  );
}

toggleNotifications(): void {

  // Closing the notification panel
  if (this.showNotifications) {

    // Mark notifications as viewed/read
    this.notifications = this.notifications.map(notification => ({
      ...notification,
      read: true
    }));

    this.showNotifications = false;

    return;
  }

  // Opening the notification panel
  this.showNotifications = true;
}

markAllAsRead(): void {

  this.notifications = this.notifications.map(notification => ({
    ...notification,
    read: true
  }));

}

openNotification(notification: Notification): void {
  this.notifications = this.notifications.map(item => {

    if (item.id === notification.id) {
      return {
        ...item,
        read: true
      };
    }

    return item;
  });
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

