import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';

interface ScheduledMeeting {
  meetingId: string;
  title: string;
  description: string;
  date: string;
  startTime: string;
  endTime: string;
  duration: number;
  hostEmail: string;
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

  templateUrl: './new-meeting.component.html',
  styleUrls: ['./new-meeting.component.scss']
})
export class NewMeetingComponent {

  // =====================================================
  // FORM VALUES
  // =====================================================

  title: string = '';
  description: string = '';
  date: string = '';
  startTime: string = '';
  endTime: string = '';
  duration: number = 30;

  // Host email
  hostEmail: string = '';

  // Participant input
  participantInput: string = '';


  // =====================================================
  // PARTICIPANTS
  // =====================================================

  participants: string[] = [];


  // =====================================================
  // CONSTRUCTOR
  // =====================================================

  constructor(
    private router: Router
  ) {}


  // =====================================================
  // CALCULATE END TIME
  // =====================================================

  calculateEndTime(): void {

    // If start time or duration is missing
    if (!this.startTime || !this.duration) {

      this.endTime = '';

      return;
    }

    // Convert HH:mm into hours and minutes
    const [hours, minutes] =
      this.startTime.split(':').map(Number);

    // Create date object
    const startDate = new Date();

    startDate.setHours(hours);
    startDate.setMinutes(minutes);
    startDate.setSeconds(0);
    startDate.setMilliseconds(0);

    // Add duration
    startDate.setMinutes(
      startDate.getMinutes() + Number(this.duration)
    );

    // Get end hours
    const endHours =
      String(startDate.getHours()).padStart(2, '0');

    // Get end minutes
    const endMinutes =
      String(startDate.getMinutes()).padStart(2, '0');

    // Set end time
    this.endTime =
      `${endHours}:${endMinutes}`;
  }


  // =====================================================
  // ADD PARTICIPANT
  // =====================================================

  addParticipant(): void {

    const email =
      this.participantInput.trim().toLowerCase();

    // Empty email
    if (!email) {
      return;
    }

    // Email validation
    const emailPattern =
      /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

    if (!emailPattern.test(email)) {

      alert('Please enter a valid participant email');

      return;
    }

    // Check whether participant is the host
    if (
      this.hostEmail.trim().toLowerCase() === email
    ) {

      alert('Host cannot be added as a participant');

      return;
    }

    // Prevent duplicate participant
    if (this.participants.includes(email)) {

      alert('Participant already added');

      return;
    }

    // Add participant
    this.participants.push(email);

    // Clear input
    this.participantInput = '';
  }


  // =====================================================
  // REMOVE PARTICIPANT
  // =====================================================

  removeParticipant(index: number): void {

    this.participants.splice(index, 1);

  }


  // =====================================================
  // SCHEDULE MEETING
  // =====================================================

  scheduleMeeting(): void {

    // =================================================
    // VALIDATE TITLE
    // =================================================

    if (!this.title.trim()) {

      alert('Please enter meeting title');

      return;
    }


    // =================================================
    // VALIDATE DATE
    // =================================================

    if (!this.date) {

      alert('Please select date');

      return;
    }


    // =================================================
    // VALIDATE START TIME
    // =================================================

    if (!this.startTime) {

      alert('Please select start time');

      return;
    }


    // =================================================
    // VALIDATE DURATION
    // =================================================

    if (!this.duration) {

      alert('Please select duration');

      return;
    }


    // =================================================
    // VALIDATE HOST EMAIL
    // =================================================

    const emailPattern =
      /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

    if (!this.hostEmail.trim()) {

      alert('Please enter host email');

      return;
    }

    if (!emailPattern.test(this.hostEmail.trim())) {

      alert('Please enter a valid host email');

      return;
    }


    // =================================================
    // CALCULATE END TIME
    // =================================================

    this.calculateEndTime();


    // =================================================
    // VALIDATE END TIME
    // =================================================

    if (!this.endTime) {

      alert('Unable to calculate end time');

      return;
    }


    // =================================================
    // CREATE MEETING OBJECT
    // =================================================

    const meeting: ScheduledMeeting = {

      meetingId:
        'LOCAL-' + Date.now(),

      title:
        this.title.trim(),

      description:
        this.description.trim(),

      date:
        this.date,

      startTime:
        this.startTime,

      endTime:
        this.endTime,

      duration:
        Number(this.duration),

      hostEmail:
        this.hostEmail.trim().toLowerCase(),

      participants:
        [...this.participants],

      status:
        'SCHEDULED',

      createdAt:
        new Date().toISOString()
    };


    // =================================================
    // GET EXISTING MEETINGS
    // =================================================

    const existingData =
      localStorage.getItem('scheduledMeetings');


    let meetings: ScheduledMeeting[] = [];


    if (existingData) {

      try {

        meetings =
          JSON.parse(existingData);

      } catch (error) {

        console.error(
          'Error reading localStorage:',
          error
        );

        meetings = [];
      }
    }


    // =================================================
    // ADD NEW MEETING
    // =================================================

    meetings.push(meeting);


    // =================================================
    // SAVE TO LOCAL STORAGE
    // =================================================

    localStorage.setItem(
      'scheduledMeetings',
      JSON.stringify(meetings)
    );


    // =================================================
    // CONSOLE
    // =================================================

    console.log(
      'Meeting saved:',
      meeting
    );


    // =================================================
    // NAVIGATE TO MEETING LANDING
    // =================================================

    this.router.navigate([
      '/layout/meeting-landing'
    ]);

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