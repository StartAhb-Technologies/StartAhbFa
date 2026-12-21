import { CommonModule } from '@angular/common';
import { Component, OnInit } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { LeaveService } from 'src/app/core/services/leave/leave.service';
import { HolidayService } from 'src/app/core/services/leave/holiday.service';
import { TimesheetService } from 'src/app/core/services/timesheet/timesheet.service';
import { AuthService } from 'src/app/core/services/authservice/auth.service';

@Component({
  selector: 'app-calendar',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './calendar.component.html',
  styleUrl: './calendar.component.scss'
})
export class CalendarComponent implements OnInit {
  today: Date = new Date();
  displayedDate: Date = new Date();

  months = [
    'January', 'February', 'March', 'April', 'May', 'June',
    'July', 'August', 'September', 'October', 'November', 'December'
  ];
  years: number[] = [];
  selectedMonth: number = new Date().getMonth();
  selectedYear: number = new Date().getFullYear();

  weekDays: string[] = ['SUN', 'MON', 'TUE', 'WED', 'THU', 'FRI', 'SAT'];

  calendarTable: any[][] = [];
  holidays: any[] = [];
  leaves: any[] = [];
  teamEvents: any[] = [];
  attendanceLogs: any[] = [];

  constructor(
    private leaveService: LeaveService,
    private holidayService: HolidayService,
    private timesheetService: TimesheetService,
    private authService: AuthService
  ) {}

  ngOnInit(): void {
    this.generateYearRange();
    this.onMonthOrYearChange();
  }

  generateYearRange() {
    const currentYear = new Date().getFullYear();
    for (let i = currentYear - 5; i <= currentYear + 5; i++) {
      this.years.push(i);
    }
  }

  goToToday() {
    const now = new Date();
    this.selectedMonth = now.getMonth();
    this.selectedYear = now.getFullYear();
    this.onMonthOrYearChange();
  }

  onMonthOrYearChange() {
    this.selectedMonth = Number(this.selectedMonth);
    this.selectedYear = Number(this.selectedYear);
    this.displayedDate = new Date(this.selectedYear, this.selectedMonth, 1);
    this.generateCalendar();
    this.loadCalendarData();
  }

  generateCalendar() {
    try {
      const year = Number(this.selectedYear) || new Date().getFullYear();
      const month = Number(this.selectedMonth) || 0;
      const start = new Date(year, month, 1);
      const startDay = start.getDay();

      this.calendarTable = [];

      const currentMonth = start.getMonth();
      let currentDate = new Date(start);
      currentDate.setDate(currentDate.getDate() - startDay);

      const safeHolidays = Array.isArray(this.holidays) ? this.holidays : [];
      const safeLeaves = Array.isArray(this.leaves) ? this.leaves : [];
      const safeEvents = Array.isArray(this.teamEvents) ? this.teamEvents : [];
      const safeAttendance = Array.isArray(this.attendanceLogs) ? this.attendanceLogs : [];

      for (let week = 0; week < 6; week++) {
        const weekRow: any[] = [];

        for (let day = 0; day < 7; day++) {
          const date = new Date(currentDate);
          const isToday = this.isSameDate(date, this.today);
          const isWeekend = date.getDay() === 0 || date.getDay() === 6;
          const formattedDate = this.formatDate(date);
          const isOtherMonth = date.getMonth() !== currentMonth;

          const holiday = safeHolidays.find((h: any) => h && h.date === formattedDate);
          const leave = safeLeaves.find((l: any) => {
            if (!l) return false;
            const s = l.startDate || l.date;
            const e = l.endDate || l.date || s;
            if (!s) return false;
            return formattedDate >= s && formattedDate <= e;
          });
          const teamEvent = safeEvents.find((e: any) => e && e.date === formattedDate);
          const att = safeAttendance.find((a: any) => {
            if (!a) return false;
            const d = String(a.date || a.workDate || '').split('T')[0];
            return d === formattedDate;
          });

          let cellType: 'present' | 'absent' | 'incomplete' | 'team-event' | 'holiday' | 'on-leave' | 'weekend' | 'normal' = 'normal';
          let statusLabel = '';

          const todayStart = new Date(this.today.getFullYear(), this.today.getMonth(), this.today.getDate());
          const cellStart = new Date(date.getFullYear(), date.getMonth(), date.getDate());
          const isPastDay = cellStart < todayStart;

          if (isOtherMonth) {
            cellType = 'weekend';
          } else if (holiday) {
            cellType = 'holiday';
            statusLabel = holiday.holidayName || holiday.name || 'Holiday';
          } else if (teamEvent) {
            cellType = 'team-event';
            statusLabel = teamEvent.title || 'Team Event';
          } else if (leave) {
            cellType = 'on-leave';
            statusLabel = 'On Leave';
          } else if (isWeekend) {
            cellType = 'weekend';
            statusLabel = 'Weekend';
          } else if (att) {
            const attStatus = String(att.attendance_status || att.status || '').toUpperCase();
            const rawHours = String(att.total_hours_time || att.totalHours || att.hoursWorked || '0');
            const hrs = rawHours.includes(':') ? parseInt(rawHours.split(':')[0], 10) : Number(rawHours);

            if (attStatus.includes('INCOMPLETE') || attStatus.includes('PROGRESS') || (att.checkInTime && !att.checkOutTime)) {
              cellType = 'incomplete';
              statusLabel = isToday ? 'In Progress' : 'Incomplete';
            } else if (attStatus.includes('PRESENT') || hrs >= 8) {
              cellType = 'present';
              statusLabel = 'Present';
            } else if (attStatus.includes('HALF') || (hrs >= 4 && hrs < 8)) {
              cellType = 'on-leave';
              statusLabel = 'Half-Day';
            } else {
              cellType = 'absent';
              statusLabel = 'Absent';
            }
          } else if (isPastDay) {
            cellType = 'absent';
            statusLabel = 'Absent';
          }

          weekRow.push({
            date,
            dayNumber: date.getDate(),
            isToday,
            isWeekend,
            isOtherMonth,
            cellType,
            statusLabel,
            holiday,
            leave,
            teamEvent,
            attendance: att || null
          });          currentDate.setDate(currentDate.getDate() + 1);
        }

        if (week === 5 && weekRow.every(cell => cell.isOtherMonth)) {
          break;
        }

        this.calendarTable.push(weekRow);
      }
    } catch (err) {
      console.error('Error generating calendar grid:', err);
    }
  }

  isSameDate(d1: Date, d2: Date): boolean {
    return (
      d1.getDate() === d2.getDate() &&
      d1.getMonth() === d2.getMonth() &&
      d1.getFullYear() === d2.getFullYear()
    );
  }

  formatDate(date: Date): string {
    const y = date.getFullYear();
    const m = String(date.getMonth() + 1).padStart(2, '0');
    const d = String(date.getDate()).padStart(2, '0');
    return `${y}-${m}-${d}`;
  }

  loadCalendarData() {
    const token = this.authService.getAccessToken();

    this.holidayService.getAllHolidays().subscribe({
      next: (holidays) => {
        this.holidays = holidays || [];
        this.generateCalendar();
      },
      error: () => this.generateCalendar()
    });

    this.leaveService.getMonthlyCalendar(this.selectedYear, this.selectedMonth + 1).subscribe({
      next: (res: any) => {
        this.leaves = res.leaves || res || [];
        this.generateCalendar();
      },
      error: () => this.generateCalendar()
    });

    this.leaveService.getTeamCalendar().subscribe({
      next: (res: any) => {
        this.teamEvents = res.calendar || res || [];
        this.generateCalendar();
      },
      error: () => this.generateCalendar()
    });

    this.timesheetService.getMonthlyAttendance(this.selectedYear, this.selectedMonth + 1, token).subscribe({
      next: (res: any) => {
        this.attendanceLogs = Array.isArray(res) ? res : (res?.data || []);
        this.generateCalendar();
      },
      error: () => {
        this.timesheetService.getWeeklyAttendance(token).subscribe({
          next: (res: any) => {
            this.attendanceLogs = Array.isArray(res) ? res : (res?.data || []);
            this.generateCalendar();
          },
          error: () => this.generateCalendar()
        });
      }
    });
  }
}
