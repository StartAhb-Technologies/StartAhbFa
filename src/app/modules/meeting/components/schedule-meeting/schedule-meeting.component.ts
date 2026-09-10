import {
  Component,
  Inject,
  OnInit
} from '@angular/core';

import {
  FormBuilder,
  FormGroup,
  Validators,
  ReactiveFormsModule
} from '@angular/forms';

import {
  CommonModule
} from '@angular/common';

import {
  MatFormFieldModule
} from '@angular/material/form-field';

import {
  MatInputModule
} from '@angular/material/input';

import {
  MatCheckboxModule
} from '@angular/material/checkbox';

import {
  MatButtonModule
} from '@angular/material/button';

import {
  MatIconModule
} from '@angular/material/icon';

import {
  MatDialogRef,
  MAT_DIALOG_DATA,
  MatDialogModule
} from '@angular/material/dialog';

import {
  MatDatepickerModule
} from '@angular/material/datepicker';

import {
  MatNativeDateModule
} from '@angular/material/core';

import {
  MeetingService
} from '../../../../core/services/meeting.service';

import {
  MeetingDto,
  MeetingType
} from '../../../../models/MeetingDto.model';

import {
  UserDataService
} from '../../../../core/services/user-data.service';


@Component({
  selector: 'app-schedule-meeting',

  standalone: true,

  templateUrl:
    './schedule-meeting.component.html',

  styleUrls: [
    './schedule-meeting.component.scss'
  ],

  imports: [
    CommonModule,
    ReactiveFormsModule,

    MatFormFieldModule,
    MatInputModule,
    MatCheckboxModule,
    MatButtonModule,
    MatIconModule,

    MatDialogModule,

    MatDatepickerModule,
    MatNativeDateModule
  ]
})
export class ScheduleMeetingComponent
  implements OnInit {

  // =====================================================
  // FORM
  // =====================================================

  meetingForm!: FormGroup;


  // =====================================================
  // MINIMUM DATE/TIME
  // =====================================================

  minDateTime: Date = new Date();


  // =====================================================
  // CONSTRUCTOR
  // =====================================================

  constructor(
    private fb: FormBuilder,

    private meetingService: MeetingService,

    private userDataService: UserDataService,

    public dialogRef:
      MatDialogRef<ScheduleMeetingComponent>,

    @Inject(MAT_DIALOG_DATA)
    public readonly data: any
  ) {}


  // =====================================================
  // INITIALIZATION
  // =====================================================

  ngOnInit(): void {

    const user =
      this.userDataService
        .getCurrentUserData();


    // ===================================================
    // CURRENT TIME + 30 MINUTES
    // ===================================================

    const now =
      new Date();

    now.setMinutes(
      now.getMinutes() + 30
    );

    this.minDateTime =
      now;


    // ===================================================
    // FORM
    // ===================================================

    this.meetingForm =
      this.fb.group({

        title: [
          '',
          Validators.required
        ],

        description: [
          ''
        ],

        startTime: [
          '',
          Validators.required
        ],

        endTime: [
          '',
          Validators.required
        ],

        password: [
          ''
        ],

        lobbyEnabled: [
          true
        ],

        recordingEnabled: [
          false
        ],

        maxParticipants: [
          100,
          [
            Validators.required,
            Validators.min(1),
            Validators.max(500)
          ]
        ],

        participantIds: [
          []
        ],

        hostId: [
          user?.id ?? null
        ],

        type: [
          MeetingType.SCHEDULED
        ]

      });

  }


  // =====================================================
  // SUBMIT
  // =====================================================

  onSubmit(): void {

    // ===================================================
    // FORM VALIDATION
    // ===================================================

    if (
      this.meetingForm.invalid
    ) {

      this.meetingForm.markAllAsTouched();

      alert(
        'Please fill all required fields.'
      );

      return;
    }


    // ===================================================
    // GET FORM VALUES
    // ===================================================

    const formValue =
      this.meetingForm.getRawValue();


    // ===================================================
    // CONVERT START TIME
    // Used ONLY for validation
    // ===================================================

    const startTime =
      new Date(
        formValue.startTime
      );


    // ===================================================
    // CONVERT END TIME
    // Used ONLY for validation
    // ===================================================

    const endTime =
      new Date(
        formValue.endTime
      );


    // ===================================================
    // VALIDATE DATES
    // ===================================================

    if (
      Number.isNaN(
        startTime.getTime()
      ) ||
      Number.isNaN(
        endTime.getTime()
      )
    ) {

      alert(
        'Please enter valid start and end times.'
      );

      return;
    }


    // ===================================================
    // MINIMUM START TIME
    // ===================================================

    const minimumStartTime =
      new Date(
        Date.now() +
        30 * 60 * 1000
      );


    if (
      startTime < minimumStartTime
    ) {

      alert(
        'Start time must be at least 30 minutes after current time.'
      );

      return;
    }


    // ===================================================
    // END TIME VALIDATION
    // ===================================================

    if (
      endTime <= startTime
    ) {

      alert(
        'End time must be after start time.'
      );

      return;
    }


    // ===================================================
    // GET RAW DATETIME-LOCAL VALUES
    //
    // Example:
    // 2026-09-09T12:30
    // ===================================================

    const startDateTime =
      String(
        formValue.startTime
      );

    const endDateTime =
      String(
        formValue.endTime
      );


    // ===================================================
    // EXTRACT DATE DIRECTLY
    //
    // IMPORTANT:
    // Do NOT use toISOString() here.
    // This prevents the date from moving
    // one day backward because of UTC.
    // ===================================================

    const datePart =
      startDateTime.split('T')[0];


    const dateParts =
      datePart.split('-');


    if (
      dateParts.length !== 3
    ) {

      alert(
        'Invalid meeting date.'
      );

      return;
    }


    const year =
      dateParts[0];

    const month =
      dateParts[1];

    const day =
      dateParts[2];


    const formattedDate =
      `${day}-${month}-${year}`;


    // ===================================================
    // EXTRACT TIME DIRECTLY
    // ===================================================

    const startTimePart =
      startDateTime.split('T')[1];

    const endTimePart =
      endDateTime.split('T')[1];


    if (
      !startTimePart ||
      !endTimePart
    ) {

      alert(
        'Invalid meeting time.'
      );

      return;
    }


    // ===================================================
    // FORMAT START TIME FOR JAVA
    // ===================================================

    const formattedStartTime =
      this.formatTimeForBackend(
        startTimePart
      );


    // ===================================================
    // FORMAT END TIME FOR JAVA
    // ===================================================

    const formattedEndTime =
      this.formatTimeForBackend(
        endTimePart
      );


    // ===================================================
    // VALIDATE FORMATTED VALUES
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
    // CREATE MEETING DTO
    // ===================================================

    const meeting: MeetingDto = {

      ...formValue,

      date:
        formattedDate,

      startTime:
        formattedStartTime,

      endTime:
        formattedEndTime,

      type:
        MeetingType.SCHEDULED

    };


    // ===================================================
    // DEBUG
    // ===================================================

    console.log(
      '================================='
    );

    console.log(
      'SENDING SCHEDULED MEETING'
    );

    console.log(
      '================================='
    );

    console.log(
      'Original startTime:',
      formValue.startTime
    );

    console.log(
      'Original endTime:',
      formValue.endTime
    );

    console.log(
      'Formatted Date:',
      formattedDate
    );

    console.log(
      'Formatted Start Time:',
      formattedStartTime
    );

    console.log(
      'Formatted End Time:',
      formattedEndTime
    );

    console.log(
      'Meeting Request:',
      meeting
    );


    // ===================================================
    // CALL JAVA BACKEND
    // ===================================================

    this.meetingService
      .createMeeting(
        meeting
      )
      .subscribe({

        // ===============================================
        // SUCCESS
        // ===============================================

        next: (
          createdMeeting: MeetingDto
        ) => {

          console.log(
            'Meeting created successfully:',
            createdMeeting
          );


          alert(
            'Meeting scheduled successfully!'
          );


          this.dialogRef.close(
            createdMeeting
          );

        },


        // ===============================================
        // ERROR
        // ===============================================

        error: (
          error: any
        ) => {

          console.error(
            'Scheduling error:',
            error
          );


          if (
            error?.status === 400
          ) {

            alert(
              error?.error?.message ||
              'Invalid meeting details.'
            );

            return;
          }


          if (
            error?.status === 0
          ) {

            alert(
              'Cannot connect to backend. ' +
              'Please check whether Spring Boot is running.'
            );

            return;
          }


          alert(
            'Error scheduling meeting.'
          );

        }

      });

  }


  // =====================================================
  // FORMAT TIME FOR JAVA
  //
  // Angular datetime-local:
  // HH:mm
  //
  // Java:
  // hh:mm a
  //
  // Example:
  // 12:30 -> 12:30 PM
  // 14:00 -> 02:00 PM
  // 00:30 -> 12:30 AM
  // =====================================================

  private formatTimeForBackend(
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
      Number(
        parts[0]
      );


    const minutes =
      parts[1];


    if (
      Number.isNaN(hours) ||
      Number.isNaN(
        Number(minutes)
      )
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
  // CLOSE
  // =====================================================

  onClose(): void {

    this.dialogRef.close();

  }

}