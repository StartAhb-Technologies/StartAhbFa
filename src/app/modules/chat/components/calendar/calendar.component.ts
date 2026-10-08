import {
  AfterViewInit,
  Component,
  ElementRef,
  HostListener,
  OnDestroy,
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
export class CalendarComponent implements OnInit, AfterViewInit, OnDestroy {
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

  // Meeting hover preview
showMeetingPreview = false;
hoveredMeeting: MeetingDto | null = null;
previewX = 0;
previewY = 0;

// Selected meeting for the details panel
selectedMeeting: MeetingDto | null = null;

// Accept/Decline action state
isMeetingActionInProgress = false;
meetingActionMessage = '';

private actionMessageTimer?: ReturnType<typeof setTimeout>;

  calendars: UserCalendar[] = [
    { id: 'primary', name: 'Calendar', color: '#5B8DEF', visible: true },
  ];

  events: CalendarEvent[] = [];

  calendarMeetings: MeetingDto[] = [];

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

      /*
       * Keep original backend meetings.
       * These will be used when the user hovers/clicks.
       */
      this.calendarMeetings = meetings;

      /*
       * Convert backend meetings into calendar events.
       */
      this.events = meetings
        .map(meeting => this.mapMeetingToCalendarEvent(meeting))
        .filter(event => event.date !== '');

      console.log('Calendar events:', this.events);
    },

    error: (error) => {

      console.error(
        'Calendar meetings API error:',
        error
      );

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

/**
 * Find the original MeetingDto using
 * the CalendarEvent ID.
 */
private findMeetingByEvent(
  event: CalendarEvent
): MeetingDto | null {

  const eventId = String(event.id);

  const meeting = this.calendarMeetings.find(
    meeting =>
      String(
        meeting.id ??
        meeting.meetingId
      ) === eventId
  );

  return meeting ?? null;
}


/**
 * Show Teams-style meeting preview when
 * the mouse enters a calendar event.
 */
showMeetingHover(event: CalendarEvent, mouseEvent: MouseEvent): void {
  const meeting = this.findMeetingByEvent(event);

  if (!meeting || this.selectedMeeting) {
    return;
  }

  this.hoveredMeeting = meeting;

  const cardWidth = 320;
  const cardHeight = 240;

  this.previewX = Math.min(
    mouseEvent.clientX + 15,
    Math.max(8, window.innerWidth - cardWidth - 8)
  );

  this.previewY = Math.min(
    mouseEvent.clientY + 15,
    Math.max(8, window.innerHeight - cardHeight - 8)
  );

  this.showMeetingPreview = true;
}

hideMeetingHover(): void {
  this.showMeetingPreview = false;
  this.hoveredMeeting = null;
}

openMeetingDetails(event: CalendarEvent): void {
  const meeting = this.findMeetingByEvent(event);

  if (!meeting) {
    return;
  }

  this.selectedMeeting = meeting;
  this.hideMeetingHover();
}

closeMeetingDetails(): void {
  this.selectedMeeting = null;
}


/**
 * Get a readable meeting status.
 */
getMeetingStatus(
  meeting: MeetingDto
): string {

  return meeting.status || 'PENDING';
}


/**
 * Format the meeting date.
 */
formatMeetingDate(
  date?: string
): string {

  if (!date) {
    return '';
  }

  const parsedDate = new Date(`${date}T00:00:00`);

  if (isNaN(parsedDate.getTime())) {
    return date;
  }

  return parsedDate.toLocaleDateString(
    'en-US',
    {
      weekday: 'short',
      month: 'short',
      day: 'numeric',
      year: 'numeric'
    }
  );
}


/**
 * Format time such as:
 *
 * 14:00 -> 2:00 PM
 * 17:00 -> 5:00 PM
 */
formatMeetingTime(
  time?: Date | string
): string {

  if (!time) {
    return '';
  }

  if (time instanceof Date) {

    return time.toLocaleTimeString(
      'en-US',
      {
        hour: 'numeric',
        minute: '2-digit'
      }
    );
  }

  const parts = time.split(':');

  if (parts.length < 2) {
    return time;
  }

  const hours = Number(parts[0]);
  const minutes = Number(parts[1]);

  if (isNaN(hours) || isNaN(minutes)) {
    return time;
  }

  const period = hours >= 12 ? 'PM' : 'AM';

  const displayHour =
    hours % 12 === 0
      ? 12
      : hours % 12;

  return `${displayHour}:${minutes
    .toString()
    .padStart(2, '0')} ${period}`;
}


/**
 * Accept button.
 *
 * For this UI ticket we update the UI status only.
 * The actual backend Accept API can be connected
 * when that backend endpoint is available.
 */
acceptMeeting(): void {
  this.updateMeetingResponse('ACCEPTED');
}

declineMeeting(): void {
  this.updateMeetingResponse('DECLINED');
}

private updateMeetingResponse(
  action: 'ACCEPTED' | 'DECLINED'
): void {
  const meeting = this.selectedMeeting;

  if (!meeting || this.isMeetingActionInProgress) {
    return;
  }

  const meetingId = String(meeting.id ?? meeting.meetingId ?? '');

  if (!meetingId) {
    this.showMeetingActionMessage('Meeting ID is missing.');
    return;
  }

  this.isMeetingActionInProgress = true;
  this.meetingActionMessage = '';

  const request$ =
    action === 'ACCEPTED'
      ? this.meetingService.acceptCalendarMeeting(meetingId)
      : this.meetingService.declineCalendarMeeting(meetingId);

  request$.subscribe({
    next: (response: MeetingDto) => {
      const updatedMeeting: MeetingDto = {
        ...meeting,
        ...response,
        status: response.status ?? action
      };

      this.updateMeetingStatus(updatedMeeting);
      this.selectedMeeting = updatedMeeting;

      this.showMeetingActionMessage(
        action === 'ACCEPTED'
          ? 'Meeting accepted successfully.'
          : 'Meeting declined successfully.'
      );

      this.isMeetingActionInProgress = false;
    },

    error: (error: unknown) => {
      console.error(`Failed to ${action.toLowerCase()} meeting:`, error);

      this.showMeetingActionMessage(
        `Unable to ${action.toLowerCase()} the meeting. Please try again.`
      );

      this.isMeetingActionInProgress = false;
    }
  });
}

private updateMeetingStatus(updatedMeeting: MeetingDto): void {
  const meetingId = String(
    updatedMeeting.id ?? updatedMeeting.meetingId ?? ''
  );

  this.calendarMeetings = this.calendarMeetings.map(meeting => {
    const id = String(meeting.id ?? meeting.meetingId ?? '');

    return id === meetingId ? updatedMeeting : meeting;
  });
}

private showMeetingActionMessage(message: string): void {
  this.meetingActionMessage = message;

  if (this.actionMessageTimer) {
    clearTimeout(this.actionMessageTimer);
  }

  this.actionMessageTimer = setTimeout(() => {
    this.meetingActionMessage = '';
  }, 4000);
}

ngOnDestroy(): void {
  if (this.actionMessageTimer) {
    clearTimeout(this.actionMessageTimer);
  }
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