import { Component, OnInit } from '@angular/core';
import { MatIconModule } from '@angular/material/icon';
import { CommonModule } from '@angular/common';

interface Participant {
  name: string;
  email: string;
  joinedAt: string;
  leftAt?: string;
  duration: string;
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

  ngOnInit(): void {
    this.loadMeetings();
  }

  loadMeetings(): void {

    /*
     * Temporary frontend data.
     *
     * Later replace this with your backend API call.
     */

    this.meetings = [

      {
        id: 'meeting-101',
        title: 'Team Project Discussion',
        hostName: 'John Smith',
        hostEmail: 'john@example.com',
        startTime: 'Aug 25, 7:30 PM',
        endTime: 'Aug 25, 8:30 PM',

        totalParticipants: 5,
        joinedParticipants: 4,

        participants: [

          {
            name: 'John Smith',
            email: 'john@example.com',
            joinedAt: '7:29 PM',
            leftAt: '8:30 PM',
            duration: '61 min'
          },

          {
            name: 'Rahul Kumar',
            email: 'rahul@example.com',
            joinedAt: '7:32 PM',
            leftAt: '8:28 PM',
            duration: '56 min'
          },

          {
            name: 'Priya Sharma',
            email: 'priya@example.com',
            joinedAt: '7:35 PM',
            leftAt: '8:30 PM',
            duration: '55 min'
          },

          {
            name: 'David Wilson',
            email: 'david@example.com',
            joinedAt: '7:40 PM',
            leftAt: '8:25 PM',
            duration: '45 min'
          }

        ]
      },


      {
        id: 'meeting-102',
        title: 'Sprint Planning',
        hostName: 'Alex Johnson',
        hostEmail: 'alex@example.com',
        startTime: 'Aug 26, 10:00 AM',
        endTime: 'Aug 26, 11:00 AM',

        totalParticipants: 6,
        joinedParticipants: 5,

        participants: [

          {
            name: 'Alex Johnson',
            email: 'alex@example.com',
            joinedAt: '9:58 AM',
            leftAt: '11:00 AM',
            duration: '62 min'
          },

          {
            name: 'Michael Brown',
            email: 'michael@example.com',
            joinedAt: '10:02 AM',
            leftAt: '10:55 AM',
            duration: '53 min'
          },

          {
            name: 'Sarah Williams',
            email: 'sarah@example.com',
            joinedAt: '10:05 AM',
            leftAt: '11:00 AM',
            duration: '55 min'
          },

          {
            name: 'Robert Davis',
            email: 'robert@example.com',
            joinedAt: '10:10 AM',
            leftAt: '10:50 AM',
            duration: '40 min'
          },

          {
            name: 'Emma Wilson',
            email: 'emma@example.com',
            joinedAt: '10:15 AM',
            leftAt: '10:58 AM',
            duration: '43 min'
          }

        ]
      }

    ];
  }


  selectMeeting(meeting: Meeting): void {

    this.selectedMeeting = meeting;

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

}

