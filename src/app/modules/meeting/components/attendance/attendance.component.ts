import { Component, OnInit } from '@angular/core';
import { MatIconModule } from '@angular/material/icon';
import { CommonModule } from '@angular/common';
//import { forkJoin } from 'rxjs';

import { MeetingService } from 'src/app/core/services/meeting.service';

import { meetingAttendanceDto } from 'src/app/models/meetingAttendanceDto.model';

interface Participant {
  name: string;
  email: string;
  joinedAt: string;
  leftAt?: string | null;
  durationMinutes: number;
}

interface Meeting {
  id: string;
  title: string;
  hostName: string;
  hostEmail: string;
  startTime: string;
  endTime: string;
  totalParticipants: number;
  joinedParticipants: number;
  participants: Participant[];
}
@Component({
  selector: 'app-attendance',
  standalone: true,

  imports: [
    CommonModule,
    MatIconModule
  ],

  templateUrl: './attendance.component.html',
  styleUrl: './attendance.component.scss'
})
export class AttendanceComponent implements OnInit {

  meetings: Meeting[] = [];

  selectedMeeting: Meeting | null = null;

  constructor(private readonly meetingService: MeetingService) {}

  ngOnInit(): void {
    this.loadMeetings();
  }
  
  loadMeetings(): void {
    this.meetingService.getScheduledMeetings().subscribe({
      next: (meetings) => {
        console.log('Scheduled Meetings:', meetings);
        this.meetings = meetings.map(meeting => ({

          id: meeting.meetingId || '',
          title: meeting.title || '',
          hostName: '',
          hostEmail: meeting.hostEmail || '',
          startTime:meeting.startTime? meeting.startTime.toString(): '',
          endTime:meeting.endTime? meeting.endTime.toString(): '',
          totalParticipants: 0,
          joinedParticipants: 0,
          participants: []
        }));
      },
      
      error: (error: any) => {
        console.error('Failed to load meetings:', error);
      }
    });
  }


 selectMeeting( meeting: Meeting): void {
  

  this.selectedMeeting = {
    ...meeting,
    participants: []

  };

  // Fetch attendance from backend
  this.loadMeetingAttendance(meeting.id);

}


  backToMeetings(): void {

    this.selectedMeeting = null;

  }


  getInitials(name: string): string {

    return name
      .split(' ')
      .map(part => part.charAt(0))
      .join('')
      .substring(0, 2)
      .toUpperCase();

  }

  // ===================================================
// LOAD MEETING ATTENDANCE
// ===================================================

loadMeetingAttendance(meetingId: string): void {
  this.meetingService.getMeetingAttendance(meetingId).subscribe({
    next: (response: meetingAttendanceDto[]) => {

        console.log('Meeting Attendance:',response);

        if (this.selectedMeeting) {
          this.selectedMeeting.participants = response.map(participant => ({
                name:participant.name,
                email:participant.email,
                joinedAt:participant.joinedAt,
                leftAt:participant.leftAt,
                durationMinutes:participant.durationMinutes,
              })
            );


          // Number of attendance records returned
          this.selectedMeeting.joinedParticipants = response.length;

        }

      },

      error: (error: any) => {

        console.error('Failed to fetch meeting attendance:', error);
      }

    });
  }

}

