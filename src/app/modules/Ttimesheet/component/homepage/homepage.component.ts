import { CommonModule, NgClass, NgIf } from '@angular/common';
import { Component, OnInit } from '@angular/core';
import { RouterModule } from '@angular/router';
import { MatIconModule } from '@angular/material/icon';
import { AuthService } from 'src/app/core/services/authservice/auth.service';
import { UserService } from 'src/app/core/services/userservice/user.service';
import { LeaveService } from 'src/app/core/services/leave/leave.service';
import { TimesheetService } from 'src/app/core/services/timesheet/timesheet.service';

@Component({
  selector: 'app-homepage',
  standalone: true,
  imports: [NgIf, NgClass, CommonModule, RouterModule, MatIconModule],
  templateUrl: './homepage.component.html',
  styleUrl: './homepage.component.scss',
})
export class HomepageComponent implements OnInit {
  userData: any = null;
  isLoading: boolean = true;
  userId: any;
  status: string = 'OUT';
  checkInTime: string = '00:00:00';
  todayDate: Date = new Date();
  private timerInterval: any;
  private elapsedSeconds: number = 0;

  pendingApprovals: any[] = [];

  public get userInitials(): string {
    if (!this.userData) return 'DA';
    const first = this.userData.firstName ? this.userData.firstName.charAt(0).toUpperCase() : '';
    const last = this.userData.lastName ? this.userData.lastName.charAt(0).toUpperCase() : '';
    return (first + last) || 'DA';
  }

  public get greetingTime(): string {
    const hour = new Date().getHours();
    if (hour < 12) return 'Good Morning';
    if (hour < 17) return 'Good Afternoon';
    return 'Good Evening';
  }

  public get userDisplayName(): string {
    if (!this.userData) return 'User';
    return `${this.userData.firstName || ''} ${this.userData.lastName || ''}`.trim() || 'User';
  }

  public get isAdminOrManager(): boolean {
    const role = this.authService.getUserRole() || localStorage.getItem('role') || (this.userData?.role || '');
    const upperRole = String(role).toUpperCase();
    return upperRole.includes('ADMIN') || upperRole.includes('MGR') || upperRole.includes('MANAGER') || upperRole.includes('HR');
  }

  constructor(
    private authService: AuthService,
    private userService: UserService,
    private leaveService: LeaveService,
    private timesheetService: TimesheetService
  ) {}

  ngOnInit() {
    this.userId = this.authService.getId();
    console.log(this.userId);

    this.loadUserProfile();
    this.loadStatus();
    if (this.isAdminOrManager) {
      this.loadPendingApprovals();
    }
  }

  loadUserProfile() {
    this.userService.getUserProfile().subscribe(
      (data) => {
        if (data) {
          console.log(data);
          this.userData = data;
        }
        this.isLoading = false;
      },
      (error) => {
        console.error('Error loading profile data', error);
        this.isLoading = false;
      }
    );
  }

  loadPendingApprovals() {
    const token = this.authService.getAccessToken();
    this.pendingApprovals = [];

    // 1. Fetch pending leave requests from real backend LeaveService API (GET /api/leaves/team?status=PENDING)
    this.leaveService.getTeamLeaves('PENDING', token).subscribe({
      next: (res: any) => {
        const leavesList = Array.isArray(res) ? res : (res?.data || res?.leaves || []);
        const leaveItems = leavesList.map((item: any) => {
          const empName = item.employeeName || item.username || `Employee #${item.employeeId || item.userId || ''}`.trim();
          const initials = empName.split(' ').map((n: string) => n.charAt(0)).join('').toUpperCase().substring(0, 2) || 'LV';
          return {
            id: item.id || item.leaveId,
            type: 'LEAVE',
            employeeName: empName,
            initials: initials,
            avatarClass: 'avatar-purple',
            requestType: item.leaveTypeName || item.leaveType || 'Leave Request',
            dateRange: `${item.startDate || ''} – ${item.endDate || ''}`,
            submittedDate: item.appliedDate || item.createdAt || 'Recent'
          };
        });
        this.pendingApprovals = [...this.pendingApprovals, ...leaveItems];
      },
      error: (err) => console.warn('Could not load pending leaves from backend', err)
    });

    // 2. Fetch pending timesheet submissions from real backend TimesheetService API (GET /timesheet/history/all)
    this.timesheetService.getAllTimesheets(token).subscribe({
      next: (res: any) => {
        const tsList = Array.isArray(res) ? res : (res?.data || res?.timesheets || []);
        const pendingTs = tsList.filter((t: any) => !t.status || t.status === 'PENDING' || t.status === 'SUBMITTED');
        const tsItems = pendingTs.map((item: any) => {
          const empName = item.username || item.employeeName || `Employee #${item.userId || ''}`.trim();
          const initials = empName.split(' ').map((n: string) => n.charAt(0)).join('').toUpperCase().substring(0, 2) || 'TS';
          return {
            id: item.id || item.timesheetId,
            type: 'TIMESHEET',
            employeeName: empName,
            initials: initials,
            avatarClass: 'avatar-pink',
            requestType: 'Timesheet',
            dateRange: item.dateRange || item.period || 'Weekly Log',
            submittedDate: item.submittedDate || item.createdAt || 'Recent'
          };
        });
        this.pendingApprovals = [...this.pendingApprovals, ...tsItems];
      },
      error: (err) => console.warn('Could not load pending timesheets from backend', err)
    });
  }

  approveRequest(item: any) {
    const token = this.authService.getAccessToken();
    if (item.type === 'LEAVE') {
      this.leaveService.approveLeave(item.id, 'Approved via Homepage', token).subscribe({
        next: () => {
          alert(`Successfully approved leave request for ${item.employeeName}`);
          this.pendingApprovals = this.pendingApprovals.filter(p => p.id !== item.id);
        },
        error: (err) => alert(`Failed to approve leave: ${err.message || 'Error'}`)
      });
    } else {
      this.timesheetService.approveTimesheet(item.id, token).subscribe({
        next: () => {
          alert(`Successfully approved timesheet for ${item.employeeName}`);
          this.pendingApprovals = this.pendingApprovals.filter(p => p.id !== item.id);
        },
        error: (err) => alert(`Failed to approve timesheet: ${err.message || 'Error'}`)
      });
    }
  }

  rejectRequest(item: any) {
    const token = this.authService.getAccessToken();
    const reason = prompt(`Enter rejection reason for ${item.employeeName}:`) || 'Rejected';
    if (item.type === 'LEAVE') {
      this.leaveService.rejectLeave(item.id, reason, token).subscribe({
        next: () => {
          alert(`Rejected leave request for ${item.employeeName}`);
          this.pendingApprovals = this.pendingApprovals.filter(p => p.id !== item.id);
        },
        error: (err) => alert(`Failed to reject leave: ${err.message || 'Error'}`)
      });
    } else {
      this.timesheetService.rejectTimesheet(item.id, reason, token).subscribe({
        next: () => {
          alert(`Rejected timesheet for ${item.employeeName}`);
          this.pendingApprovals = this.pendingApprovals.filter(p => p.id !== item.id);
        },
        error: (err) => alert(`Failed to reject timesheet: ${err.message || 'Error'}`)
      });
    }
  }

  toggleStatus() {
    if (this.status === 'OUT') {
      this.status = 'IN';
      this.checkIn();
      this.startTimer(this.updateDisplayedTime);
    } else {
      this.status = 'OUT';
      this.checkOut();
      this.stopTimer();
    }
  }

  startTimer(callback: (formattedTime: string) => void) {
    if (this.timerInterval) return;

    this.timerInterval = setInterval(() => {
      this.elapsedSeconds++;
      const formatted = this.formatTime(this.elapsedSeconds);
      callback(formatted);
    }, 1000);
  }

  private updateDisplayedTime = (formattedTime: string) => {
    this.checkInTime = formattedTime;
  };

  stopTimer() {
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

  pad(num: number): string {
    return num.toString().padStart(2, '0');
  }

  checkIn() {
    const token = this.authService.getAccessToken();

    if (!token) {
      console.error('Token not available. User not authenticated.');
      return;
    }

    this.timesheetService.checkIn(token).subscribe(
      (response) => {
        console.log('Checked in successfully');
        this.status = 'IN';
        if (response.totalHours) {
          const [hh, mm, ss] = response.totalHours.split(':').map(Number);
          this.elapsedSeconds = hh * 3600 + mm * 60 + ss;
        }
        this.checkInTime = this.formatTime(this.elapsedSeconds);
        this.startTimer(this.updateDisplayedTime);
      },
      (error) => {
        console.error('Error checking in', error);
      }
    );
  }

  checkOut() {
    const token = this.authService.getAccessToken();

    if (!token) {
      console.error('Token not available. User not authenticated.');
      return;
    }

    this.timesheetService.checkOut(this.checkInTime, token).subscribe(
      (response) => {
        console.log('Checked out successfully');
        this.status = 'OUT';
        this.stopTimer();
      },
      (error) => {
        console.error('Error checking out', error);
      }
    );
  }

  loadStatus() {
    const token = this.authService.getAccessToken();

    if (!token) {
      console.error('Token not available. User not authenticated.');
      return;
    }

    this.timesheetService.getCheckoutStatus(token).subscribe(
      (response) => {
        console.log(response);
        this.status = response.status;

        this.stopTimer();

        if (response.status === 'IN' && response.last_check_in) {
          const lastCheckIn = new Date(response.last_check_in).getTime();
          const now = Date.now();
          this.elapsedSeconds = Math.floor((now - lastCheckIn) / 1000);
          this.checkInTime = this.formatTime(this.elapsedSeconds);

          localStorage.setItem('last_check_in', response.last_check_in);

          this.startTimer(this.updateDisplayedTime);
        } else {
          if (response.total_hours_today) {
            const [hh, mm, ss] = response.total_hours_today
              .split(':')
              .map(Number);
            this.elapsedSeconds = hh * 3600 + mm * 60 + ss;
            this.checkInTime = this.formatTime(this.elapsedSeconds);
          }

          localStorage.removeItem('last_check_in');
        }
      },
      (error) => {
        console.error('Error loading status', error);
        const storedCheckIn = localStorage.getItem('last_check_in');
        if (storedCheckIn) {
          const lastCheckIn = new Date(storedCheckIn).getTime();
          const now = Date.now();
          this.elapsedSeconds = Math.floor((now - lastCheckIn) / 1000);
          this.checkInTime = this.formatTime(this.elapsedSeconds);
          this.startTimer(this.updateDisplayedTime);
        }
      }
    );
  }
}
