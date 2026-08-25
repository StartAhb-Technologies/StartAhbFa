import {
  Component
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
} from 'src/app/core/services/meeting.service';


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
  // SERVICE
  // =====================================================

  constructor(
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


  // =====================================================
  // HOST
  // =====================================================

  hostEmail: string = '';


  // =====================================================
  // PARTICIPANTS
  // =====================================================

  participantInput: string = '';

  participants: string[] = [];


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

    const host =
      this.hostEmail
        .trim()
        .toLowerCase();

    if (host === email) {

      alert(
        'Host cannot be added as a participant'
      );

      return;
    }

    if (
      this.participants.includes(email)
    ) {

      alert(
        'Participant already added'
      );

      return;
    }

    this.participants.push(email);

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
  // FORMAT DATE
  // Angular: yyyy-MM-dd
  // Java:    dd-MM-yyyy
  // =====================================================

  formatDateForBackend(
    date: string
  ): string {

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
  // FORMAT TIME
  // Angular: HH:mm
  // Java:    hh:mm a
  // =====================================================

  formatTimeForBackend(
    time: string
  ): string {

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

    return `${formattedHours}:${minutes} ${period}`;
  }


  // =====================================================
  // SCHEDULE MEETING
  // =====================================================

  scheduleMeeting(): void {

    // ---------------------------------------------------
    // TITLE
    // ---------------------------------------------------

    if (!this.title.trim()) {

      alert(
        'Please enter meeting title'
      );

      return;
    }


    // ---------------------------------------------------
    // DATE
    // ---------------------------------------------------

    if (!this.date) {

      alert(
        'Please select date'
      );

      return;
    }


    // ---------------------------------------------------
    // START TIME
    // ---------------------------------------------------

    if (!this.startTime) {

      alert(
        'Please select start time'
      );

      return;
    }


    // ---------------------------------------------------
    // DURATION
    // ---------------------------------------------------

    if (
      !this.duration ||
      Number(this.duration) <= 0
    ) {

      alert(
        'Please select duration'
      );

      return;
    }


    // ---------------------------------------------------
    // HOST
    // ---------------------------------------------------

    const emailPattern =
      /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

    const hostEmail =
      this.hostEmail
        .trim()
        .toLowerCase();

    if (!hostEmail) {

      alert(
        'Please enter host email'
      );

      return;
    }

    if (
      !emailPattern.test(hostEmail)
    ) {

      alert(
        'Please enter a valid host email'
      );

      return;
    }


    // ---------------------------------------------------
    // PARTICIPANTS
    // ---------------------------------------------------

    if (
      this.participants.length === 0
    ) {

      alert(
        'At least one participant is required'
      );

      return;
    }


    // ---------------------------------------------------
    // CALCULATE END TIME
    // ---------------------------------------------------

    this.calculateEndTime();

    if (!this.endTime) {

      alert(
        'Unable to calculate end time'
      );

      return;
    }


    // ---------------------------------------------------
    // FORMAT DATE
    // ---------------------------------------------------

    const formattedDate =
      this.formatDateForBackend(
        this.date
      );


    // ---------------------------------------------------
    // FORMAT START TIME
    // ---------------------------------------------------

    const formattedStartTime =
      this.formatTimeForBackend(
        this.startTime
      );


    // ---------------------------------------------------
    // FORMAT END TIME
    // ---------------------------------------------------

    const formattedEndTime =
      this.formatTimeForBackend(
        this.endTime
      );


    // ---------------------------------------------------
    // CHECK FORMATTED VALUES
    // ---------------------------------------------------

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
    // CREATE JAVA REQUEST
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
        String(this.duration),

      participants:
        [...this.participants]
    };


    // ===================================================
    // DEBUG
    // ===================================================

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


    // ===================================================
    // CALL JAVA BACKEND
    // ===================================================

    this.meetingService
      .scheduleNewMeeting(request)
      .subscribe({

        // ===============================================
        // SUCCESS
        // ===============================================

        next: (response: any) => {

          console.log(
            '================================='
          );

          console.log(
            'MEETING SUCCESS'
          );

          console.log(
            '================================='
          );

          console.log(
            'Response:',
            response
          );

          alert(
            'Meeting scheduled successfully!'
          );

          this.router.navigate([
            '/layout/meeting-landing'
          ]);
        },


        // ===============================================
        // ERROR
        // ===============================================

        error: (error: any) => {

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
            'Error:',
            error?.error
          );


          // ---------------------------------------------
          // STATUS 0
          // ---------------------------------------------

          if (
            error?.status === 0
          ) {

            alert(
              'Cannot connect to Java backend.\n\n' +
              'Expected backend:\n' +
              'http://localhost:8083'
            );

            return;
          }


          // ---------------------------------------------
          // STATUS 400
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
          // STATUS 404
          // ---------------------------------------------

          if (
            error?.status === 404
          ) {

            alert(
              'Meeting API endpoint not found.\n\n' +
              'Expected:\n' +
              'http://localhost:8083/api/newMeeting/scheduleMeeting'
            );

            return;
          }


          // ---------------------------------------------
          // STATUS 500
          // ---------------------------------------------

          if (
            error?.status === 500
          ) {

            alert(
              'Java backend returned HTTP 500.\n\n' +
              'Check the Spring Boot terminal.'
            );

            return;
          }


          // ---------------------------------------------
          // OTHER
          // ---------------------------------------------

          alert(
            `Failed to schedule meeting.\nHTTP Status: ${error?.status}`
          );
        }

      });
  }


  // =====================================================
  // CANCEL
  // =====================================================

  cancel(): void {

    this.router.navigate([
      '/layout/meeting-landing'
    ]);
  }

}