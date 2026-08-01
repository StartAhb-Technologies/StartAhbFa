import { CommonModule } from '@angular/common';
import { Component, OnInit } from '@angular/core';
import { AuthService } from 'src/app/core/services/authservice/auth.service';
import { TimesheetService } from 'src/app/core/services/timesheet/timesheet.service';
import { RouterModule, Router } from '@angular/router';

@Component({
  selector: 'app-attendance',
  standalone: true,
  imports: [CommonModule, RouterModule],
  templateUrl: './attendance.component.html',
  styleUrl: './attendance.component.scss'
})
export class AttendanceComponent implements OnInit {
  weeklyData: any[] = [];
  showPopup = false;

  constructor(
    private authService: AuthService,
    private timesheetService: TimesheetService,
    private router: Router
  ) {}

  ngOnInit(): void {
    const token = this.authService.getAccessToken();

    this.timesheetService.getWeeklyAttendance(token).subscribe({
      next: (data) => {
        console.log('Weekly Data:', data);
        this.weeklyData = (data || []).map(item => ({
          ...item,
          day: item.date ? new Date(item.date).toLocaleDateString('en-US', { weekday: 'short' }) : '',
          totalHours: item.total_hours_time || '0:00.00'
        }));
      },
      error: (error) => {
        console.error('API error:', error);
      }
    });
  }

  calculateHours(startTime: string, endTime: string): string {
    if (!startTime || !endTime) return '';
    const start = new Date(startTime);
    const end = new Date(endTime);
    const diffMs = end.getTime() - start.getTime();
    const hours = Math.floor(diffMs / (1000 * 60 * 60));
    const minutes = Math.floor((diffMs % (1000 * 60 * 60)) / (1000 * 60));
    return `${hours}:${minutes.toString().padStart(2, '0')}`;
  }

  onConfirmAll(): void {
    console.log('Confirming all records');
    this.showPopup = true;
  }

  closePopup() {
    this.showPopup = false;
  }

  redirectToCreateTicket() {
    this.router.navigate(['/layout/ticket'], {
      queryParams: { 
        heading: 'Timesheet Attendance Issue' 
      }
    });
  }
}
