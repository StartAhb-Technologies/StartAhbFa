import { CommonModule } from '@angular/common';
import { Component, OnInit, OnDestroy } from '@angular/core';
import { RouterModule } from '@angular/router';
import { AuthService } from 'src/app/core/services/authservice/auth.service';
import { TimesheetService } from 'src/app/core/services/timesheet/timesheet.service';

@Component({
  selector: 'app-admin-home',
  standalone: true,
  imports: [CommonModule, RouterModule],
  templateUrl: './admin-home.component.html',
  styleUrl: './admin-home.component.scss'
})
export class AdminHomeComponent implements OnInit, OnDestroy {

  // Attendance properties
  status: string = 'OUT';
  checkInTime: string = '00:00:00';
  todayDate: Date = new Date();

  isAttendanceLoading: boolean = false;
  isAttendanceSaving: boolean = false;
  attendanceError: string = '';

  private elapsedSeconds: number = 0;
  private timerInterval: ReturnType<typeof setInterval> | null = null;

  constructor(
    private authService: AuthService,
    private timesheetService: TimesheetService
  ) {}

  // Runs when Admin Home component is initialized
  ngOnInit(): void {
    this.loadStatus();
  }

  // Runs when Admin Home component is destroyed
  ngOnDestroy(): void {
    this.stopTimer();
  }

  // Get attendance status from existing backend API
  loadStatus(): void {

    const token = this.authService.getAccessToken();

    if (!token) {
      this.attendanceError = 'Authentication token not found.';
      return;
    }

    this.isAttendanceLoading = true;
    this.attendanceError = '';

    this.timesheetService.getCheckoutStatus(token).subscribe({

      next: (response: any) => {

        console.log('Attendance status:', response);

const backendStatus = String(response.status || '').toUpperCase();

this.status = ['IN', 'CHECKED_IN'].includes(backendStatus)
  ? 'IN'
  : 'OUT';
        this.stopTimer();

        if (this.status === 'IN' && response.last_check_in) {

          const lastCheckIn = new Date(
            response.last_check_in
          ).getTime();

          const now = Date.now();

          this.elapsedSeconds = Math.floor(
            (now - lastCheckIn) / 1000
          );

          this.checkInTime = this.formatTime(
            this.elapsedSeconds
          );

          this.startTimer();

        } else {

          this.elapsedSeconds = 0;

          if (response.total_hours_today) {

            const [hh, mm, ss] =
              response.total_hours_today.split(':').map(Number);

            this.elapsedSeconds =
              hh * 3600 + mm * 60 + ss;
          }

          this.checkInTime = this.formatTime(
            this.elapsedSeconds
          );
        }

        this.isAttendanceLoading = false;
      },

      error: (error) => {

        console.error('Unable to load attendance:', error);

        this.attendanceError =
          'Unable to load attendance status. Please try again.';

        this.isAttendanceLoading = false;
      }

    });
  }

  // Decide whether to check in or check out
  toggleStatus(): void {

    if (this.isAttendanceSaving || this.isAttendanceLoading) {
      return;
    }

    if (this.status === 'OUT') {
      this.checkIn();
    } else {
      this.checkOut();
    }
  }

  // Check-in using the existing TimesheetService
  checkIn(): void {

    const token = this.authService.getAccessToken();

    if (!token) {
      this.attendanceError = 'Authentication token not found.';
      return;
    }

    this.isAttendanceSaving = true;
    this.attendanceError = '';

    this.timesheetService.checkIn(token).subscribe({

      next: (response: any) => {

        console.log('Check-in successful:', response);

        this.isAttendanceSaving = false;

        // Reload the actual status from backend
        this.loadStatus();
      },

      error: (error) => {

        console.error('Check-in failed:', error);

        this.attendanceError =
          'Check-in failed. Please try again.';

        this.isAttendanceSaving = false;
      }

    });
  }

  // Check-out using the existing TimesheetService
  checkOut(): void {

    const token = this.authService.getAccessToken();

    if (!token) {
      this.attendanceError = 'Authentication token not found.';
      return;
    }

    this.isAttendanceSaving = true;
    this.attendanceError = '';

    const totalHours = this.formatTime(this.elapsedSeconds);

    this.timesheetService.checkOut(totalHours, token).subscribe({

      next: (response: any) => {

        console.log('Check-out successful:', response);

        this.stopTimer();

        this.isAttendanceSaving = false;

        // Reload the actual status from backend
        this.loadStatus();
      },

      error: (error) => {

        console.error('Check-out failed:', error);

        this.attendanceError =
          'Check-out failed. Please try again.';

        this.isAttendanceSaving = false;
      }

    });
  }

  // Start the elapsed-time counter
  startTimer(): void {

    if (this.timerInterval) {
      return;
    }

    this.timerInterval = setInterval(() => {

      this.elapsedSeconds++;

      this.checkInTime = this.formatTime(
        this.elapsedSeconds
      );

    }, 1000);
  }

  // Stop the elapsed-time counter
  stopTimer(): void {

    if (this.timerInterval) {

      clearInterval(this.timerInterval);

      this.timerInterval = null;
    }
  }

  // Convert seconds into HH:mm:ss
  formatTime(totalSeconds: number): string {

    const hours = Math.floor(totalSeconds / 3600);

    const minutes = Math.floor(
      (totalSeconds % 3600) / 60
    );

    const seconds = totalSeconds % 60;

    return `${this.pad(hours)}:${this.pad(minutes)}:${this.pad(seconds)}`;
  }

  // Add zero before single-digit numbers
  pad(value: number): string {

    return value.toString().padStart(2, '0');
  }

}
