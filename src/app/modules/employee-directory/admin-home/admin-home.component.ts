
import { CommonModule } from '@angular/common';
import { Component, OnInit, OnDestroy } from '@angular/core';
import { RouterModule } from '@angular/router';
import { AuthService } from 'src/app/core/services/authservice/auth.service';
import { TimesheetService } from 'src/app/core/services/timesheet/timesheet.service';
import { EmployeeService } from 'src/app/core/services/hr-employee/employee.service';

@Component({
  selector: 'app-admin-home',
  standalone: true,
  imports: [CommonModule, RouterModule],
  templateUrl: './admin-home.component.html',
  styleUrl: './admin-home.component.scss'
})
export class AdminHomeComponent implements OnInit, OnDestroy {

  status = 'OUT';
  checkInTime = '00:00:00';
  todayDate = new Date();

  isAttendanceLoading = false;
  isAttendanceSaving = false;
  attendanceError = '';

  totalStaff = 0;
  activeProjects = 0;
  pendingSheets = 0;

  pendingTimesheets: any[] = [];
  recentActivities: any[] = [];

  isDashboardLoading = false;
  dashboardError = '';
  approvingId: number | string | null = null;

  private elapsedSeconds = 0;
  private timerInterval: ReturnType<typeof setInterval> | null = null;

  constructor(
  private authService: AuthService,
  private timesheetService: TimesheetService,
  private employeeService: EmployeeService
) {}

  ngOnInit(): void {
    this.loadStatus();
    this.loadDashboard();
    this.loadTotalStaff();
  }

  ngOnDestroy(): void {
    this.stopTimer();
  }

loadDashboard(): void {
  const token = this.authService.getAccessToken();

  if (!token) {
    this.dashboardError = 'Authentication token not found.';
    return;
  }

  this.isDashboardLoading = true;
  this.dashboardError = '';

  this.timesheetService.getAllTimesheets(token).subscribe({
    next: (response: any) => {
      console.log('TIMESHEET DATA:', response.data);

      const records = response?.data ?? [];

      // Display both pending and approved timesheets
      this.pendingTimesheets = records.filter((item: any) =>
        ['PENDING', 'APPROVED'].includes(
          String(item.status || '').toUpperCase()
        )
      );

      // Count only pending timesheets
      this.pendingSheets = this.pendingTimesheets.filter(
        (item: any) =>
          String(item.status || '').toUpperCase() === 'PENDING'
      ).length;

      this.isDashboardLoading = false;
    },
    error: (error) => {
      console.error('Timesheet API error:', error);
      this.dashboardError = 'Unable to load timesheets.';
      this.isDashboardLoading = false;
    }
  });
}




approveTimesheet(id: number | string): void {
  const token = this.authService.getAccessToken();

  if (!token || this.approvingId !== null) {
    return;
  }

  this.approvingId = id;

  this.timesheetService.approveTimesheet(id, token).subscribe({
    next: () => {
      this.approvingId = null;

      // Reload all timesheets so the approved row remains visible
      this.loadDashboard();
    },
    error: (error) => {
      console.error('Timesheet approval failed:', error);
      this.dashboardError = 'Unable to approve timesheet.';
      this.approvingId = null;
    }
  });
}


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
        const backendStatus = String(response.status || '').toUpperCase();

        this.status = ['IN', 'CHECKED_IN'].includes(backendStatus)
          ? 'IN'
          : 'OUT';

        this.stopTimer();

        if (this.status === 'IN' && response.last_check_in) {
          const lastCheckIn = new Date(response.last_check_in).getTime();
          this.elapsedSeconds = Math.max(
            0,
            Math.floor((Date.now() - lastCheckIn) / 1000)
          );

          this.checkInTime = this.formatTime(this.elapsedSeconds);
          this.startTimer();
        } else {
          this.elapsedSeconds = 0;

          if (response.total_hours_today) {
            const [hh, mm, ss] =
              response.total_hours_today.split(':').map(Number);

            this.elapsedSeconds = hh * 3600 + mm * 60 + ss;
          }

          this.checkInTime = this.formatTime(this.elapsedSeconds);
        }

        this.isAttendanceLoading = false;
      },
      error: (error) => {
        console.error('Unable to load attendance:', error);
        this.attendanceError = 'Unable to load attendance status.';
        this.isAttendanceLoading = false;
      }
    });
  }

  toggleStatus(): void {
    if (this.isAttendanceSaving || this.isAttendanceLoading) {
      return;
    }

    this.status === 'OUT' ? this.checkIn() : this.checkOut();
  }

  checkIn(): void {
    const token = this.authService.getAccessToken();

    if (!token) {
      this.attendanceError = 'Authentication token not found.';
      return;
    }

    this.isAttendanceSaving = true;
    this.attendanceError = '';

    this.timesheetService.checkIn(token).subscribe({
      next: () => {
        this.isAttendanceSaving = false;
        this.loadStatus();
      },
      error: (error) => {
        console.error('Check-in failed:', error);
        this.attendanceError = 'Check-in failed. Please try again.';
        this.isAttendanceSaving = false;
      }
    });
  }

  checkOut(): void {
    const token = this.authService.getAccessToken();

    if (!token) {
      this.attendanceError = 'Authentication token not found.';
      return;
    }

    this.isAttendanceSaving = true;
    this.attendanceError = '';

    this.timesheetService.checkOut(
      this.formatTime(this.elapsedSeconds),
      token
    ).subscribe({
      next: () => {
        this.stopTimer();
        this.isAttendanceSaving = false;
        this.loadStatus();
      },
      error: (error) => {
        console.error('Check-out failed:', error);
        this.attendanceError = 'Check-out failed. Please try again.';
        this.isAttendanceSaving = false;
      }
    });
  }

  startTimer(): void {
    if (this.timerInterval) {
      return;
    }

    this.timerInterval = setInterval(() => {
      this.elapsedSeconds++;
      this.checkInTime = this.formatTime(this.elapsedSeconds);
    }, 1000);
  }

  stopTimer(): void {
    if (this.timerInterval) {
      clearInterval(this.timerInterval);
      this.timerInterval = null;
    }
  }

  formatTime(totalSeconds: number): string {
    const hours = Math.floor(totalSeconds / 3600);
    const minutes = Math.floor((totalSeconds % 3600) / 60);
    const seconds = totalSeconds % 60;

    return `${this.pad(hours)}:${this.pad(minutes)}:${this.pad(seconds)}`;
  }

  pad(value: number): string {
    return value.toString().padStart(2, '0');
  }

  loadTotalStaff(): void {
  this.employeeService.getAllEmployees().subscribe({
    next: (response: any) => {
      console.log('EMPLOYEE API RESPONSE:', response);
      const employees = Array.isArray(response)
        ? response
        : response?.data ?? response?.content ?? [];

      this.totalStaff = employees.length;
    },
    error: (error) => {
      console.error('Unable to load employees:', error);
    }
  });
}
}
