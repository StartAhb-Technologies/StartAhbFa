import {
  Component,
  Inject
} from '@angular/core';

import {
  CommonModule
} from '@angular/common';

import {
  FormsModule
} from '@angular/forms';

import {
  Router
} from '@angular/router';

import {
  MeetingService,
  ScheduleMeetingRequest
} from '../../../../core/services/meeting.service';
import { environment } from '../../../../../environments/environment';

interface ScheduledMeeting {
  meetingId: string;
  title: string;
  description: string;
  date: string;
  startTime: string;
  endTime: string;
  duration: number;
  //hostEmail: string;
  participants: string[];
  status: string;
  createdAt: string;
}

@Component({
  selector: 'app-new-meeting',

  standalone: true,

  imports: [
    CommonModule,
    FormsModule
  ],

  templateUrl:
    './new-meeting.component.html',

  styleUrls: [
    './new-meeting.component.scss'
  ]
})
export class NewMeetingComponent {

  // =====================================================
  // CONSTRUCTOR
  // =====================================================

  constructor(
    @Inject(MeetingService)
    private readonly meetingService: MeetingService,
    private readonly router: Router
  ) {}


  // =====================================================
  // FORM VALUES
  // =====================================================

  title: string = '';

  date: string = '';

  startTime: string = '';

  endTime: string = '';

  duration: number = 30;

  // Host email
  //hostEmail: string = '';


  // =====================================================
  // PARTICIPANTS
  // =====================================================

  participantInput: string = '';

  participants: string[] = [];

// =====================================================
// MEETING CREATED POPUP
// =====================================================

showMeetingCreatedPopup: boolean = false;

createdMeetingId: string = '';

createdMeetingTitle: string = '';

createdMeetingDate: string = '';

createdMeetingStartTime: string = '';

createdMeetingEndTime: string = '';

createdMeetingHost: string = 'You';

copiedMeetingId: boolean = false;
  // =====================================================
  // CALCULATE END TIME
  // =====================================================

  calculateEndTime(): void {

    if (
      !this.startTime ||
      !this.duration
    ) {

      this.endTime = '';

      return;
    }


    const parts =
      this.startTime.split(':');


    if (
      parts.length !== 2
    ) {

      this.endTime = '';

      return;
    }


    const hours =
      Number(parts[0]);

    const minutes =
      Number(parts[1]);


    if (
      Number.isNaN(hours) ||
      Number.isNaN(minutes)
    ) {

      this.endTime = '';

      return;
    }


    const startDate =
      new Date();


    startDate.setHours(
      hours,
      minutes,
      0,
      0
    );


    startDate.setMinutes(
      startDate.getMinutes() +
      Number(this.duration)
    );


    const endHours =
      String(
        startDate.getHours()
      ).padStart(2, '0');


    const endMinutes =
      String(
        startDate.getMinutes()
      ).padStart(2, '0');


    this.endTime =
      `${endHours}:${endMinutes}`;
  }


  // =====================================================
  // ADD PARTICIPANT
  // =====================================================

  addParticipant(): void {

    const email =
      this.participantInput
        .trim()
        .toLowerCase();


    if (!email) {

      return;
    }


    const emailPattern =
      /^[^\s@]+@[^\s@]+\.[^\s@]+$/;


    if (
      !emailPattern.test(email)
    ) {

      alert(
        'Please enter a valid participant email'
      );

      return;
    }


    // const host =
    //   this.hostEmail
    //     .trim()
    //     .toLowerCase();


    // if (
    //   host === email
    // ) {

    //   alert(
    //     'Host cannot be added as a participant'
    //   );

    //   return;
    // }


    if (
      this.participants.includes(email)
    ) {

      alert(
        'Participant already added'
      );

      return;
    }


    this.participants.push(
      email
    );


    this.participantInput = '';
  }


  // =====================================================
  // REMOVE PARTICIPANT
  // =====================================================

  removeParticipant(
    index: number
  ): void {

    if (
      index < 0 ||
      index >= this.participants.length
    ) {

      return;
    }


    this.participants.splice(
      index,
      1
    );
  }


  // =====================================================
  // FORMAT DATE FOR JAVA
  //
  // Angular:
  // yyyy-MM-dd
  //
  // Java:
  // dd-MM-yyyy
  // =====================================================

  formatDateForBackend(
    date: string
  ): string {

    if (!date) {

      return '';
    }


    const parts =
      date.split('-');


    if (
      parts.length !== 3
    ) {

      return '';
    }


    const year =
      parts[0];

    const month =
      parts[1];

    const day =
      parts[2];


    return `${day}-${month}-${year}`;
  }


  // =====================================================
  // FORMAT TIME FOR JAVA
  //
  // Angular:
  // HH:mm
  //
  // Java:
  // hh:mm a
  //
  // Example:
  // 13:00 -> 01:00 PM
  // 20:30 -> 08:30 PM
  // =====================================================

  formatTimeForBackend(
    time: string
  ): string {

    if (!time) {

      return '';
    }


    const parts =
      time.split(':');


    if (
      parts.length < 2
    ) {

      return '';
    }


    let hours =
      Number(parts[0]);


    const minutes =
      parts[1];


    if (
      Number.isNaN(hours)
    ) {

      return '';
    }


    const period =
      hours >= 12
        ? 'PM'
        : 'AM';


    if (
      hours === 0
    ) {

      hours = 12;

    } else if (
      hours > 12
    ) {

      hours =
        hours - 12;
    }


    const formattedHours =
      String(hours)
        .padStart(2, '0');


    return (
      `${formattedHours}:${minutes} ${period}`
    );
  }


  // =====================================================
  // SCHEDULE MEETING
  // =====================================================

  scheduleMeeting(): void {

    // ===================================================
    // 1. VALIDATE TITLE
    // ===================================================

    if (
      !this.title.trim()
    ) {

      alert(
        'Please enter meeting title'
      );

      return;
    }


    // ===================================================
    // 2. VALIDATE DATE
    // ===================================================

    if (
      !this.date
    ) {

      alert(
        'Please select date'
      );

      return;
    }


    // ===================================================
    // 3. VALIDATE START TIME
    // ===================================================

    if (
      !this.startTime
    ) {

      alert(
        'Please select start time'
      );

      return;
    }


    // ===================================================
    // 4. VALIDATE DURATION
    // ===================================================

    if (
      !this.duration ||
      Number(this.duration) <= 0
    ) {

      alert(
        'Please select duration'
      );

      return;
    }


  

    // ===================================================
    // 6. VALIDATE PARTICIPANTS
    // ===================================================

    if (
      this.participants.length === 0
    ) {

      alert(
        'At least one participant is required'
      );

      return;
    }


    // ===================================================
    // 7. CALCULATE END TIME
    // ===================================================

    this.calculateEndTime();


    if (!this.endTime) {

      alert(
        'Unable to calculate end time'
      );

      return;
    }


    // ===================================================
    // 8. FORMAT DATE
    // ===================================================

    console.log('SELECTED DATE FROM INPUT:', this.date);

    const formattedDate =
      this.formatDateForBackend(
        this.date
      );

      console.log('FORMATTED DATE SENT TO BACKEND:', formattedDate);


    // ===================================================
    // 9. FORMAT START TIME
    // ===================================================

    const formattedStartTime =
      this.formatTimeForBackend(
        this.startTime
      );


    // ===================================================
    // 10. FORMAT END TIME
    // ===================================================

    const formattedEndTime =
      this.formatTimeForBackend(
        this.endTime
      );


    // ===================================================
    // 11. VALIDATE FORMATTED VALUES
    // ===================================================

    if (
      !formattedDate ||
      !formattedStartTime ||
      !formattedEndTime
    ) {

      alert(
        'Invalid date or time.'
      );

      return;
    }


    // ===================================================
    // 12. CREATE JAVA REQUEST
    // ===================================================

    const request: ScheduleMeetingRequest = {

      title:
        this.title.trim(),

      date:
        formattedDate,

      startTime:
        formattedStartTime,

      endTime:
        formattedEndTime,

      duration:
        this.duration.toString(),

      participants:
        [...this.participants]
    };


    // ===================================================
    // 13. DEBUG
    // =====================================================

    console.log(
      '================================='
    );

    console.log(
      'SENDING MEETING REQUEST'
    );

    console.log(
      '================================='
    );

    console.log(
      'Request:',
      request
    );

    console.log(
      'Title:',
      request.title
    );

    console.log(
      'Date:',
      request.date
    );

    console.log(
      'Start Time:',
      request.startTime
    );

    console.log(
      'End Time:',
      request.endTime
    );

    console.log(
      'Duration:',
      request.duration
    );

    console.log(
      'Participants:',
      request.participants
    );


    // ===================================================
    // 14. CALL JAVA BACKEND
    // ===================================================

    this.meetingService
      .scheduleNewMeeting(request)
      .subscribe({

        // ===============================================
        // SUCCESS
        // ===============================================
next: (response: any) => {

  console.log(
    'MEETING CREATED SUCCESSFULLY'
  );

  console.log(
    'Response:',
    response
  );


  // =====================================================
  // GET CREATED MEETING DETAILS
  // =====================================================

  this.createdMeetingId =
    response?.meetingId ||
    response?.id ||
    '';

    // =====================================================
// SAVE THIS MEETING AS CREATED BY CURRENT USER
// =====================================================

if (this.createdMeetingId) {

  const savedMeetings = JSON.parse(
    localStorage.getItem('hostCreatedMeetings') || '[]'
  );

  if (!savedMeetings.includes(this.createdMeetingId)) {

    savedMeetings.push(
      this.createdMeetingId
    );

  }

  localStorage.setItem(
    'hostCreatedMeetings',
    JSON.stringify(savedMeetings)
  );

  console.log(
    'Host meeting saved:',
    this.createdMeetingId
  );
}


  this.createdMeetingTitle =
    response?.title ||
    this.title.trim();


  this.createdMeetingDate =
    this.date;


  this.createdMeetingStartTime =
    this.startTime;


  this.createdMeetingEndTime =
    this.endTime;


  this.createdMeetingHost =
    response?.hostName ||
    response?.createdByName ||
    response?.hostEmail ||
    'You';


  // =====================================================
  // RESET COPY STATE
  // =====================================================

  this.copiedMeetingId = false;


  // =====================================================
  // OPEN POPUP
  // =====================================================

  this.showMeetingCreatedPopup = true;


  // IMPORTANT:
  // DO NOT NAVIGATE HERE
},


        // ===============================================
        // ERROR
        // ===============================================

        error: (
          error: any
        ) => {

          console.error(
            '================================='
          );

          console.error(
            'MEETING API ERROR'
          );

          console.error(
            '================================='
          );


          console.error(
            'Status:',
            error?.status
          );


          console.error(
            'URL:',
            error?.url
          );


          console.error(
            'Error Body:',
            error?.error
          );


          // ---------------------------------------------
          // CONNECTION ERROR
          // ---------------------------------------------

          if (
            error?.status === 0
          ) {

            alert(
              'Cannot connect to Java backend.\n\n' +
              'Expected backend:\n' +
              environment.meetingBaseUrl
            );

            return;
          }


          // ---------------------------------------------
          // BAD REQUEST
          // ---------------------------------------------

          if (
            error?.status === 400
          ) {

            alert(
              error?.error?.message ||
              'Java rejected the meeting data.'
            );

            return;
          }


          // ---------------------------------------------
          // NOT FOUND
          // ---------------------------------------------

          if (
            error?.status === 404
          ) {

            alert(
              'Meeting API endpoint not found.\n\n' +
              'Expected:\n' +
              `${environment.meetingBaseUrl}/api/newMeeting/scheduleMeeting`
            );

            return;
          }


          // ---------------------------------------------
          // SERVER ERROR
          // ---------------------------------------------

          if (
            error?.status === 500
          ) {

            alert(
              'Java backend returned HTTP 500.\n\n' +
              'Check the Network Response for the exact backend error.'
            );

            return;
          }


          // ---------------------------------------------
          // OTHER ERROR
          // ---------------------------------------------

          alert(
            `Failed to schedule meeting.\n` +
            `HTTP Status: ${error?.status}`
          );
        }

      });
  }
  // =====================================================
  // CANCEL
  // =====================================================

  cancel(): void {
    this.router.navigate(['/layout/meeting-landing']);
  }


formatCreatedMeetingDate(date: string): string {
  if (!date) {
    return '';
  }

  const parts = date.split('-');

  if (parts.length !== 3) {
    return date;
  }

  const year = Number(parts[0]);
  const month = Number(parts[1]);
  const day = Number(parts[2]);

  const meetingDate = new Date(
    year,
    month - 1,
    day
  );

  return meetingDate.toLocaleDateString('en-IN', {
    weekday: 'long',
    day: '2-digit',
    month: 'long',
    year: 'numeric'
  });
}


formatCreatedMeetingTime(time: string): string {
  if (!time) {
    return '';
  }

  return this.formatTimeForBackend(time);
}


copyMeetingId(): void {

  if (!this.createdMeetingId) {
    return;
  }

  navigator.clipboard
    .writeText(this.createdMeetingId)
    .then(() => {

      this.copiedMeetingId = true;

      setTimeout(() => {
        this.copiedMeetingId = false;
      }, 2000);

    })
    .catch(error => {

      console.error(
        'Failed to copy meeting ID:',
        error
      );

    });
}


closeMeetingCreatedPopup(): void {

  this.showMeetingCreatedPopup = false;

  this.router.navigate([
    '/layout/meeting-landing'
  ]);
}
}