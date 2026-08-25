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

import { CommonModule } from '@angular/common';

import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatCheckboxModule } from '@angular/material/checkbox';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';

import {
  MatDialogRef,
  MAT_DIALOG_DATA,
  MatDialogModule
} from '@angular/material/dialog';

import { MatDatepickerModule } from '@angular/material/datepicker';
import { MatNativeDateModule } from '@angular/material/core';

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
      this.userDataService.getCurrentUserData();


    // Current time + 30 minutes

    const now = new Date();

    now.setMinutes(
      now.getMinutes() + 30
    );

    this.minDateTime = now;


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

    // Form validation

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
    // ===================================================

    const startTime =
      new Date(
        formValue.startTime
      );


    // ===================================================
    // CONVERT END TIME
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
    // CREATE EXISTING MEETING DTO
    // =====================================================

    const meeting: MeetingDto = {

      ...formValue,

      startTime: startTime,

      endTime: endTime,

      type: MeetingType.SCHEDULED

    };


    // ===================================================
    // DEBUG
    // ===================================================

    console.log(
      'Sending meeting:',
      meeting
    );


    // ===================================================
    // EXISTING MEETING API
    // ===================================================

    this.meetingService
      .createMeeting(meeting)
      .subscribe({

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
  // CLOSE
  // =====================================================

  onClose(): void {

    this.dialogRef.close();
  }

}