import { Component, OnInit } from '@angular/core';
import {
  FormBuilder,
  FormGroup,
  Validators
} from '@angular/forms';

@Component({
  selector: 'app-apply-leave',
  templateUrl: './apply-leave.component.html',
  styleUrls: ['./apply-leave.component.scss']
})
export class ApplyLeaveComponent implements OnInit {

  applyLeaveForm!: FormGroup;

  previewMode: 'employee' | 'manager' = 'employee';

  selectedTab = 'apply';

  leaveBalances = [
    {
      title: 'Annual Leave',
      remaining: 12,
      color: '#2563EB',
      icon: 'calendar_today'
    },
    {
      title: 'Sick Leave',
      remaining: 6,
      color: '#EF4444',
      icon: 'medical_services'
    },
    {
      title: 'Casual Leave',
      remaining: 4,
      color: '#16A34A',
      icon: 'event_available'
    },
    {
      title: 'Total Leave',
      remaining: 22,
      color: '#7C3AED',
      icon: 'assignment'
    }
  ];

  leaveTypes = [
    'Annual Leave',
    'Sick Leave',
    'Casual Leave',
    'Work From Home',
    'Maternity Leave',
    'Paternity Leave'
  ];

  constructor(
    private fb: FormBuilder
  ) {}

  ngOnInit(): void {
    this.initializeForm();
  }

  initializeForm(): void {

    this.applyLeaveForm = this.fb.group({

      leaveType: [
        '',
        Validators.required
      ],

      startDate: [
        '',
        Validators.required
      ],

      endDate: [
        '',
        Validators.required
      ],

      halfDay: [
        false
      ],

      reason: [
        '',
        [
          Validators.required,
          Validators.minLength(10),
          Validators.maxLength(500)
        ]
      ]

    });

  }

  selectTab(tab: string): void {
    this.selectedTab = tab;
  }

  switchPreview(mode: 'employee' | 'manager'): void {
    this.previewMode = mode;
  }

  resetForm(): void {
    this.applyLeaveForm.reset();

    this.applyLeaveForm.patchValue({
      halfDay: false
    });
  }

  submitLeave(): void {

    if (this.applyLeaveForm.invalid) {

      this.applyLeaveForm.markAllAsTouched();

      return;

    }

    const payload = {

      leaveType:
        this.applyLeaveForm.value.leaveType,

      startDate:
        this.applyLeaveForm.value.startDate,

      endDate:
        this.applyLeaveForm.value.endDate,

      halfDay:
        this.applyLeaveForm.value.halfDay,

      reason:
        this.applyLeaveForm.value.reason

    };

    console.log('Leave Request');

    console.log(payload);

    alert('Leave Request Submitted Successfully');

    this.resetForm();

  }

  get f() {
    return this.applyLeaveForm.controls;
  }

}