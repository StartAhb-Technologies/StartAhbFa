import { CommonModule, NgClass, NgIf } from '@angular/common';
import { Component, OnInit } from '@angular/core';
import { RouterModule } from '@angular/router';
import { MatIconModule } from '@angular/material/icon';
import { AuthService } from 'src/app/core/services/authservice/auth.service';
import { UserService } from 'src/app/core/services/userservice/user.service';
import { LeaveService } from 'src/app/core/services/leave/leave.service';
import { TimesheetService } from 'src/app/core/services/timesheet/timesheet.service';
import { LeaveBalanceService } from 'src/app/core/services/leave/leave-balance.service';
import { HolidayService } from 'src/app/core/services/leave/holiday.service';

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

    // === MY SUMMARY ===
  attendancePercent: number = 0;
  leaveBalance: number = 0;
  weeklyHours: number = 0;
  reportingManager: string = 'N/A';
  // === UPCOMING ===
  upcomingEvents: any[] = [];
  // === RECENT ACTIVITY ===
  recentActivity: any[] = [];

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
    private timesheetService: TimesheetService,
    private leaveBalanceService: LeaveBalanceService,
    private holidayService: HolidayService
) {}

  ngOnInit() {
    this.userId = this.authService.getId();
    console.log(this.userId);

    this.loadUserProfile();
    this.loadStatus();
    this.loadMySummary();
    this.loadUpcoming();
    this.loadRecentActivity();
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
  // ============================
  // CARD 1: MY SUMMARY
  // ============================
  loadMySummary() {
    const token = this.authService.getAccessToken();
    const userId = Number(this.userId);
    // 1. Leave Balance
    if (userId) {
      this.leaveBalanceService.getBalance(userId, token).subscribe({
        next: (res: any) => {
          const balances = Array.isArray(res) ? res : (res?.data || []);
          let totalRemaining = 0;
          balances.forEach((b: any) => { totalRemaining += (b.remaining || 0); });
          this.leaveBalance = totalRemaining;
        },
        error: () => { this.leaveBalance = 0; }
      });
    }
    // 2. Monthly Attendance %
    const now = new Date();
    this.timesheetService.getMonthlyAttendance(now.getFullYear(), now.getMonth() + 1, token).subscribe({
      next: (res: any) => {
        const records = Array.isArray(res) ? res : (res?.data || []);
        if (records.length > 0) {
          const workingDays = now.getDate();
          const presentDays = records.filter((r: any) => r.status === 'IN' || r.totalHours).length;
          this.attendancePercent = workingDays > 0 ? Math.round((presentDays / workingDays) * 100) : 0;
        }
      },
      error: () => { this.attendancePercent = 0; }
    });
    // 3. Timesheet Weekly Hours
    this.timesheetService.getMyHistory(token).subscribe({
      next: (res: any) => {
        const history = Array.isArray(res) ? res : (res?.data || []);
        if (history.length > 0) {
          const latest = history[history.length - 1];
          this.weeklyHours = latest.totalHours || 0;
        }
      },
      error: () => { this.weeklyHours = 0; }
    });
    // 4. Reporting Manager name from user profile
    // (will be set when loadUserProfile completes)
  }
  // ============================
  // CARD 2: UPCOMING
  // ============================
  loadUpcoming() {
    const token = this.authService.getAccessToken();
    const today = new Date();
    // Fetch holidays and show upcoming ones
    this.holidayService.getAllHolidays(token).subscribe({
      next: (res: any) => {
        const holidays = Array.isArray(res) ? res : (res?.data || []);
        const upcoming = holidays
          .filter((h: any) => new Date(h.date) >= today)
          .sort((a: any, b: any) => new Date(a.date).getTime() - new Date(b.date).getTime())
          .slice(0, 3);
        this.upcomingEvents = upcoming.map((h: any) => {
          const d = new Date(h.date);
          return {
            day: d.getDate(),
            month: d.toLocaleString('en', { month: 'short' }).toUpperCase(),
            title: h.name || h.holidayName,
            time: 'Company holiday',
            pill: 'Holiday',
            pillClass: 'pill-green',
            dateClass: 'date-green'
          };
        });
      },
      error: () => { this.upcomingEvents = []; }
    });
  }
  // ============================
  // CARD 3: RECENT ACTIVITY
  // ============================
  loadRecentActivity() {
    const token = this.authService.getAccessToken();
    this.recentActivity = [];
    // 1. Recent leave status changes
    this.leaveService.getMyLeaves(token).subscribe({
      next: (res: any) => {
        const leaves = Array.isArray(res) ? res : (res?.data || []);
        const recentLeaves = leaves
          .filter((l: any) => l.status === 'APPROVED' || l.status === 'REJECTED')
          .slice(-3)
          .reverse()
          .map((l: any) => ({
            icon: l.status === 'APPROVED' ? 'check' : 'close',
            iconClass: l.status === 'APPROVED' ? 'icon-check-green' : 'icon-check-amber',
            title: `Leave request ${l.startDate} ${l.status.toLowerCase()}`,
            time: this.timeAgo(l.updatedAt || l.appliedDate)
          }));
        this.recentActivity = [...recentLeaves, ...this.recentActivity].slice(0, 3);
      },
      error: () => {}
    });
    // 2. Timesheet history
    this.timesheetService.getMyHistory(token).subscribe({
      next: (res: any) => {
        const tsList = Array.isArray(res) ? res : (res?.data || []);
        const recentTs = tsList
          .filter((t: any) => t.status === 'APPROVED')
          .slice(-2)
          .reverse()
          .map((t: any) => ({
            icon: 'check',
            iconClass: 'icon-check-blue',
            title: `Timesheet ${t.dateRange || t.period || ''} approved`,
            time: this.timeAgo(t.approvedDate || t.updatedAt)
          }));
        this.recentActivity = [...this.recentActivity, ...recentTs].slice(0, 3);
      },
      error: () => {}
    });
  }
  timeAgo(dateStr: string): string {
    if (!dateStr) return 'recently';

    const date = new Date(dateStr);
    const now = new Date();

    const diffMs = now.getTime() - date.getTime();
    const diffMins = Math.floor(diffMs / 60000);

    if (diffMins < 1) return 'just now';
    if (diffMins < 60) return `${diffMins} min ago`;

    const diffHrs = Math.floor(diffMins / 60);
    if (diffHrs < 24) return `${diffHrs} hrs ago`;

    const diffDays = Math.floor(diffHrs / 24);
    return `${diffDays} days ago`;
  }
  
  
}
