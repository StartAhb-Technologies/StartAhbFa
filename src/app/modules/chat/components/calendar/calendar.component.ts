import {
  AfterViewInit,
  Component,
  ElementRef,
  HostListener,
  OnInit,
  ViewChild,
} from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { CalendarEvent, CalendarViewMode, UserCalendar } from 'src/app/models/calendar.model';
import { MeetingService } from 'src/app/core/services/meeting.service';
import { MeetingDto } from 'src/app/models/MeetingDto.model';

const HOUR_ROW_HEIGHT = 48; // px per hour in the schedule grid

@Component({
  selector: 'app-calendar',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './calendar.component.html',
  styleUrls: ['./calendar.component.scss'],
})
export class CalendarComponent implements OnInit, AfterViewInit {
  @ViewChild('scheduleBody') scheduleBody?: ElementRef<HTMLDivElement>;

  readonly monthNames = [
    'January', 'February', 'March', 'April', 'May', 'June',
    'July', 'August', 'September', 'October', 'November', 'December',
  ];
  readonly weekdayShort = ['S', 'M', 'T', 'W', 'T', 'F', 'S'];
  readonly hours = Array.from({ length: 24 }, (_, i) => i);
  readonly viewOptions: CalendarViewMode[] = ['Day', 'Work Week', 'Week', 'Month'];
  readonly rowHeight = HOUR_ROW_HEIGHT;
  readonly colorPalette = [
    '#5B8DEF', '#22B07D', '#F2994A', '#EB5757',
    '#9B51E0', '#2FB6C4', '#F2C94C', '#4F4F4F',
  ];

  today = new Date();
  selectedDate = new Date();
  miniCursorDate = new Date();
  viewMode: CalendarViewMode = 'Work Week';
  showViewMenu = false;
  sidebarCollapsed = false;
  myCalendarsOpen = true;
  showAddCalendarForm = false;
  newCalendarName = '';
  newCalendarColor = this.colorPalette[0];

  calendars: UserCalendar[] = [
    { id: 'primary', name: 'Calendar', color: '#5B8DEF', visible: true },
  ];

  events: CalendarEvent[] = [];

  constructor(
  private meetingService: MeetingService
) {
  this.today.setHours(0, 0, 0, 0);
  this.selectedDate = new Date(this.today);
  this.miniCursorDate = new Date(this.today);
}

  ngOnInit(): void {
  console.log('CalendarComponent initialized');
  this.loadMeetings();
}

loadMeetings(): void {

  console.log('loadMeetings() called');

  this.meetingService.getMyCalendarMeetings().subscribe({

    next: (meetings: MeetingDto[]) => {

      console.log('Calendar meetings:', meetings);

      this.events = meetings
        .map(meeting => this.mapMeetingToCalendarEvent(meeting))
        .filter(event => event.date !== '');

      console.log('Calendar events:', this.events);
    },

    error: (error) => {
      console.error('Calendar meetings API error:', error);
    }

  });
}


private mapMeetingToCalendarEvent(
  meeting: MeetingDto
): CalendarEvent {

  return {
    id: String(
      meeting.id ??
      meeting.meetingId ??
      Date.now()
    ),

    calendarId: 'primary',

    title: meeting.title ?? 'Meeting',

    date: meeting.date ?? '',

    startHour: this.timeToDecimal(
      meeting.startTime
    ),

    endHour: this.timeToDecimal(
      meeting.endTime
    )
  };
}


private timeToDecimal(
  time?: Date | string
): number {

  if (!time) {
    return 0;
  }

  if (time instanceof Date) {
    return time.getHours() +
           time.getMinutes() / 60;
  }

  const [hours, minutes] = time
    .split(':')
    .map(Number);

  return hours + minutes / 60;
}

  ngAfterViewInit(): void {
  setTimeout(() => {
    const body = this.scheduleBody?.nativeElement;

    if (body) {
      body.scrollTop = 8 * HOUR_ROW_HEIGHT;
    }
  }, 100);
}

  @HostListener('document:click', ['$event'])
  onDocumentClick(event: MouseEvent): void {
    const target = event.target as HTMLElement;
    if (this.showViewMenu && !target.closest('.date-range-label')) {
      this.showViewMenu = false;
    }
  }

  toggleSidebar(): void {
    this.sidebarCollapsed = !this.sidebarCollapsed;
  }

  toggleViewMenu(): void {
    this.showViewMenu = !this.showViewMenu;
  }

  changeView(mode: CalendarViewMode): void {
    this.viewMode = mode;
    this.showViewMenu = false;
  }

  goToday(): void {
    this.selectedDate = new Date(this.today);
    this.miniCursorDate = new Date(this.today);
  }

  prevPeriod(): void {
    this.shiftPeriod(-1);
  }

  nextPeriod(): void {
    this.shiftPeriod(1);
  }

  private shiftPeriod(direction: 1 | -1): void {
    const d = new Date(this.selectedDate);
    switch (this.viewMode) {
      case 'Day':
        d.setDate(d.getDate() + direction);
        break;
      case 'Work Week':
      case 'Week':
        d.setDate(d.getDate() + direction * 7);
        break;
      case 'Month':
        d.setMonth(d.getMonth() + direction);
        break;
    }
    this.selectedDate = d;
    this.miniCursorDate = new Date(d.getFullYear(), d.getMonth(), 1);
  }

  prevMonth(): void {
    this.miniCursorDate = new Date(
      this.miniCursorDate.getFullYear(),
      this.miniCursorDate.getMonth() - 1,
      1
    );
  }

  nextMonth(): void {
    this.miniCursorDate = new Date(
      this.miniCursorDate.getFullYear(),
      this.miniCursorDate.getMonth() + 1,
      1
    );
  }

  get miniCalendarDays(): Date[] {
    const year = this.miniCursorDate.getFullYear();
    const month = this.miniCursorDate.getMonth();
    const firstOfMonth = new Date(year, month, 1);
    const startOffset = firstOfMonth.getDay();
    const gridStart = new Date(year, month, 1 - startOffset);

    return Array.from({ length: 42 }, (_, i) => {
      const d = new Date(gridStart);
      d.setDate(gridStart.getDate() + i);
      return d;
    });
  }

  selectDate(date: Date): void {
    this.selectedDate = new Date(date);
    this.miniCursorDate = new Date(date.getFullYear(), date.getMonth(), 1);
  }

  isSameMonth(date: Date): boolean {
    return (
      date.getMonth() === this.miniCursorDate.getMonth() &&
      date.getFullYear() === this.miniCursorDate.getFullYear()
    );
  }

  isToday(date: Date): boolean {
    return this.isSameDay(date, this.today);
  }

  isSelected(date: Date): boolean {
    return this.isSameDay(date, this.selectedDate);
  }

  private isSameDay(a: Date, b: Date): boolean {
    return (
      a.getFullYear() === b.getFullYear() &&
      a.getMonth() === b.getMonth() &&
      a.getDate() === b.getDate()
    );
  }

  toggleCalendarVisibility(cal: UserCalendar): void {
    cal.visible = !cal.visible;
  }

  toggleAddCalendarForm(): void {
    this.showAddCalendarForm = !this.showAddCalendarForm;
    this.newCalendarName = '';
    this.newCalendarColor = this.colorPalette[this.calendars.length % this.colorPalette.length];
  }

  addCalendar(): void {
    const name = this.newCalendarName.trim();
    if (!name) {
      return;
    }
    this.calendars.push({
      id: `cal-${Date.now()}`,
      name,
      color: this.newCalendarColor,
      visible: true,
    });
    this.showAddCalendarForm = false;
    this.newCalendarName = '';
  }

  removeCalendar(cal: UserCalendar): void {
    this.calendars = this.calendars.filter((c) => c.id !== cal.id);
    this.events = this.events.filter((e) => e.calendarId !== cal.id);
  }

  get scheduleDays(): Date[] {
    switch (this.viewMode) {
      case 'Day':
        return [new Date(this.selectedDate)];
      case 'Work Week':
        return this.getWeekDays(this.selectedDate, true);
      case 'Week':
        return this.getWeekDays(this.selectedDate, false);
      case 'Month':
      default:
        return this.getWeekDays(this.selectedDate, false);
    }
  }

  private getWeekDays(anchor: Date, workWeekOnly: boolean): Date[] {
    const dayOfWeek = anchor.getDay();
    const sunday = new Date(anchor);
    sunday.setDate(anchor.getDate() - dayOfWeek);

    const days = Array.from({ length: 7 }, (_, i) => {
      const d = new Date(sunday);
      d.setDate(sunday.getDate() + i);
      return d;
    });

    return workWeekOnly ? days.slice(1, 6) : days;
  }

  get dateRangeLabel(): string {
    const days = this.scheduleDays;
    if (this.viewMode === 'Month') {
      return `${this.monthNames[this.selectedDate.getMonth()]} ${this.selectedDate.getFullYear()}`;
    }
    if (days.length === 1) {
      return this.formatFullDate(days[0]);
    }
    const start = days[0];
    const end = days[days.length - 1];
    const sameMonth = start.getMonth() === end.getMonth() && start.getFullYear() === end.getFullYear();
    if (sameMonth) {
      return `${this.monthNames[start.getMonth()]} ${start.getDate()}-${end.getDate()}, ${end.getFullYear()}`;
    }
    return `${this.monthNames[start.getMonth()]} ${start.getDate()} - ${this.monthNames[end.getMonth()]} ${end.getDate()}, ${end.getFullYear()}`;
  }

  private formatFullDate(d: Date): string {
    return `${this.monthNames[d.getMonth()]} ${d.getDate()}, ${d.getFullYear()}`;
  }

  formatHour(h: number): string {
    if (h === 0) return '12 AM';
    if (h === 12) return '12 PM';
    return h < 12 ? `${h} AM` : `${h - 12} PM`;
  }

  toIsoDate(d: Date): string {
    const y = d.getFullYear();
    const m = `${d.getMonth() + 1}`.padStart(2, '0');
    const day = `${d.getDate()}`.padStart(2, '0');
    return `${y}-${m}-${day}`;
  }

  visibleCalendarIds(): Set<string> {
    return new Set(this.calendars.filter((c) => c.visible).map((c) => c.id));
  }

  getEventsForDay(day: Date): CalendarEvent[] {
    const iso = this.toIsoDate(day);
    const visible = this.visibleCalendarIds();
    return this.events.filter((e) => e.date === iso && visible.has(e.calendarId));
  }

  eventColor(event: CalendarEvent): string {
    const cal = this.calendars.find((c) => c.id === event.calendarId);
    return cal ? cal.color : '#5B8DEF';
  }

  eventTop(event: CalendarEvent): number {
    return event.startHour * HOUR_ROW_HEIGHT;
  }

  eventHeight(event: CalendarEvent): number {
    const height = (event.endHour - event.startHour) * HOUR_ROW_HEIGHT;
    return Math.max(height, 22);
  }

  quickAddEvent(day: Date, hour: number): void {
    const cal = this.calendars.find((c) => c.visible) ?? this.calendars[0];
    if (!cal) return;
    this.events.push({
      id: `evt-${Date.now()}`,
      calendarId: cal.id,
      title: 'New Event',
      date: this.toIsoDate(day),
      startHour: hour,
      endHour: hour + 1,
    });
  }

  get currentTimeTop(): number {
    const now = new Date();
    return (now.getHours() + now.getMinutes() / 60) * HOUR_ROW_HEIGHT;
  }

  trackByTime = (_: number, d: Date) => d.getTime();
  trackById = (_: number, item: { id: string }) => item.id;
}