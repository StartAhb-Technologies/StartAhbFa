import { Component, OnInit,OnDestroy } from '@angular/core';
import { CommonModule } from '@angular/common';
import { MatIconModule } from '@angular/material/icon';
import { MatDialog, MatDialogModule } from '@angular/material/dialog';
import { Subscription } from 'rxjs';
import { MeetingService } from 'src/app/core/services/meeting.service';
import { UpcomingMeetingsDto } from 'src/app/models/MeetingDto.model';

import { JoinMeetingComponent } from '../join-meeting/join-meeting.component';

type CalendarStatus =
  | 'Scheduled'
  | 'Upcoming'
  | 'Active'
  | 'Ended';

type CalendarView =
  | 'month'
  | 'week'
  | 'today'
  | 'year';

interface CalendarMeeting {
  meetingId?: string | number;
  title: string;
  date: string;
  startTime: string;
  endTime: string;
  duration: string;
  status: CalendarStatus;
}

interface CalendarDay {
  date: Date;
  dayNumber: number;
  isCurrentMonth: boolean;
  meetings: CalendarMeeting[];
}

interface YearMonth {
  name: string;
  monthIndex: number;
  meetingCount: number;
}

@Component({
  selector: 'app-calendar',
  standalone: true,
  imports: [
    CommonModule,
    MatIconModule,
    MatDialogModule
  ],
  templateUrl: './calender.component.html',
  styleUrls: ['./calender.component.scss']
})
export class CalendarComponent implements OnInit , OnDestroy  {

  currentDate = new Date();

  currentMonth = 0;

  currentYear = 0;

  currentView: CalendarView = 'month';

  monthName = '';

  calendarDays: CalendarDay[] = [];

  weekDays: CalendarDay[] = [];

  meetings: CalendarMeeting[] = [];

  yearMonths: YearMonth[] = [];

  yearMeetingCount = 0;

  isLoading = false;
  private statusRefreshSubscription:
  Subscription | undefined;

  errorMessage = '';

  monthPickerOpen = false;

  viewPickerOpen = false;

  selectedMeeting:
    CalendarMeeting | null = null;

  readonly viewOptions:
    Array<{
      value: CalendarView;
      label: string;
    }> = [
      {
        value: 'month',
        label: 'Month'
      },
      {
        value: 'week',
        label: 'Week'
      },
      {
        value: 'today',
        label: 'Today'
      },
      {
        value: 'year',
        label: 'Year'
      }
    ];

  readonly monthNames = [
    'January',
    'February',
    'March',
    'April',
    'May',
    'June',
    'July',
    'August',
    'September',
    'October',
    'November',
    'December'
  ];

  constructor(
  private readonly meetingService: MeetingService,
  private readonly dialog: MatDialog
) {

  this.currentDate =
    this.getApplicationToday();

  this.currentMonth =
    this.currentDate.getMonth();

  this.currentYear =
    this.currentDate.getFullYear();
}

ngOnInit(): void {

  this.setToday();

  // Build all calendar views immediately.
  this.generateCalendar();
  this.generateWeek();
  this.generateYear();

  this.loadMeetings();

  /*
   * Refresh meeting statuses every minute.
   * This allows:
   *
   * Upcoming → Active
   * Active → Ended
   *
   * without reloading the page.
   */
  this.statusRefreshSubscription =
    new Subscription();

  const statusTimer =
    window.setInterval(() => {

      this.refreshMeetingStatuses();

    }, 60000);

  this.statusRefreshSubscription.add(() => {
    window.clearInterval(statusTimer);
  });
}

  // =========================================================
  // BACKEND MEETINGS
  // =========================================================

  private loadMeetings(): void {

    this.isLoading = true;
    this.errorMessage = '';

    this.meetingService
        .getCalendarMeetings()
      .subscribe({

        next: (
          response: UpcomingMeetingsDto[]
        ) => {

          const rawMeetings =
            this.extractMeetingArray(response);

          this.meetings =
            rawMeetings
              .map(item =>
                this.convertMeeting(item)
              )
              .filter(
                meeting => !!meeting.date
              );

          this.refreshAllViews();

          this.isLoading = false;
        },

        error: (error: unknown) => {

          console.error(
            'Failed to load upcoming meetings:',
            error
          );

          this.errorMessage =
            'Unable to load latest meetings.';

          this.meetings = [];

          this.refreshAllViews();

          this.isLoading = false;
        }

      });
  }

  private extractMeetingArray(
    response: unknown
  ): unknown[] {

    if (Array.isArray(response)) {
      return response;
    }

    if (
      !response ||
      typeof response !== 'object'
    ) {
      return [];
    }

    const value =
      response as Record<string, unknown>;

    if (Array.isArray(value['data'])) {
      return value['data'];
    }

    if (Array.isArray(value['meetings'])) {
      return value['meetings'];
    }

    if (Array.isArray(value['content'])) {
      return value['content'];
    }

    return [];
  }

  private convertMeeting(
    source: unknown
  ): CalendarMeeting {

    const meeting =
      source as Record<string, unknown>;

    const date =
      this.normalizeDate(meeting['date']) ||
      this.extractDateFromDateTime(meeting['startTime']) ||
      this.extractDateFromDateTime(meeting['endTime']);

    const startTime =
      this.normalizeTime(
        meeting['startTime']
      );

    const endTime =
      this.normalizeTime(
        meeting['endTime']
      );

    const backendStatus =
      this.normalizeBackendStatus(
        meeting['meetingStatus'] ??
        meeting['status']
      );

    return {

      meetingId:
        this.toMeetingId(
          meeting['meetingId'] ??
          meeting['id']
        ),

      title:
        this.toText(
          meeting['title']
        ) || 'Meeting',

      date,

      startTime,

      endTime,

      duration:
        this.calculateDuration(
          startTime,
          endTime
        ),

      status:
        backendStatus ||
        this.calculateStatus(
          date,
          startTime,
          endTime
        )
    };
  }

  private toMeetingId(
    value: unknown
  ): string | number | undefined {

    if (
      value === null ||
      value === undefined ||
      value === ''
    ) {
      return undefined;
    }

    if (
      typeof value === 'string' ||
      typeof value === 'number'
    ) {
      return value;
    }

    return String(value);
  }

  private toText(
    value: unknown
  ): string {

    return value === null ||
      value === undefined
      ? ''
      : String(value).trim();
  }
private refreshMeetingStatuses(): void {

  if (!this.meetings.length) {
    return;
  }

  this.meetings =
    this.meetings.map(meeting => ({
      ...meeting,
      status: this.calculateStatus(
        meeting.date,
        meeting.startTime,
        meeting.endTime
      )
    }));

  this.refreshAllViews();

}
ngOnDestroy(): void {

  this.statusRefreshSubscription?.unsubscribe();

}
  // =========================================================
  // DATE NORMALIZATION
  // =========================================================

  private normalizeDate(
  value: unknown
): string {

  if (
    value === null ||
    value === undefined ||
    value === ''
  ) {
    return '';
  }


  // ============================================
  // DATE OBJECT
  // ============================================

  if (value instanceof Date) {

    return isNaN(value.getTime())
      ? ''
      : this.formatDate(value);
  }


  // ============================================
  // JAVA LOCALDATE / JSON ARRAY
  //
  // Example:
  // [2026, 9, 5]
  // ============================================

  if (
    Array.isArray(value) &&
    value.length >= 3
  ) {

    const year =
      Number(value[0]);

    const month =
      Number(value[1]);

    const day =
      Number(value[2]);

    if (
      year >= 1 &&
      month >= 1 &&
      month <= 12 &&
      day >= 1 &&
      day <= 31
    ) {

      return `${year}-${String(month)
        .padStart(2, '0')}-${String(day)
        .padStart(2, '0')}`;
    }

    return '';
  }


  const raw =
    String(value).trim();


  // ============================================
  // FORMAT: YYYY-MM-DD
  //
  // Example:
  // 2026-09-05
  // 2026-09-05T00:00:00
  // ============================================

  const iso =
    raw.match(
      /^(\d{4})-(\d{1,2})-(\d{1,2})/
    );

  if (iso) {

    const year =
      iso[1];

    const month =
      String(
        Number(iso[2])
      ).padStart(2, '0');

    const day =
      String(
        Number(iso[3])
      ).padStart(2, '0');

    return `${year}-${month}-${day}`;
  }


  // ============================================
  // FORMAT: DD-MM-YYYY
  //
  // Example:
  // 05-09-2026
  // ============================================

  const dmy =
    raw.match(
      /^(\d{1,2})[-/](\d{1,2})[-/](\d{4})/
    );

  if (dmy) {

    const day =
      String(
        Number(dmy[1])
      ).padStart(2, '0');

    const month =
      String(
        Number(dmy[2])
      ).padStart(2, '0');

    const year =
      dmy[3];

    return `${year}-${month}-${day}`;
  }


  // ============================================
  // IMPORTANT
  //
  // Do NOT use:
  //
  // new Date(raw)
  //
  // for unknown calendar dates.
  // It can cause timezone shifting.
  // ============================================

  return '';

}

  private extractDateFromDateTime(
  value: unknown
): string {

  if (
    value === null ||
    value === undefined ||
    value === ''
  ) {
    return '';
  }

  if (value instanceof Date) {

    return isNaN(value.getTime())
      ? ''
      : this.formatDate(value);
  }

  /*
   * Java LocalDateTime / LocalDateTime JSON array:
   * [2026, 8, 29, 20, 30]
   *
   * This value has no timezone, so keep it as-is.
   */
  if (
    Array.isArray(value) &&
    value.length >= 3
  ) {

    const year =
      Number(value[0]);

    const month =
      Number(value[1]);

    const day =
      Number(value[2]);

    if (
      year >= 1 &&
      month >= 1 &&
      month <= 12 &&
      day >= 1 &&
      day <= 31
    ) {

      return `${year}-${String(month)
        .padStart(2, '0')}-${String(day)
        .padStart(2, '0')}`;
    }

    return '';
  }

  const raw =
    String(value).trim();

  /*
   * If backend sends a timezone-aware ISO datetime
   * such as:
   *
   * 2026-08-29T18:30:00Z
   * 2026-08-29T18:30:00.000Z
   * 2026-08-29T18:30:00+00:00
   *
   * convert it to the browser's local timezone first.
   */
  const hasTimezone =
    /(?:Z|[+-]\d{2}:?\d{2})$/i.test(raw);

  if (hasTimezone) {

    const parsed =
      new Date(raw);

    if (!isNaN(parsed.getTime())) {
      return this.formatDate(parsed);
    }
  }

  /*
   * Datetime without timezone:
   * 2026-08-29T20:30:00
   *
   * Keep the date exactly as supplied.
   */
  const match =
    raw.match(
      /^(\d{4})-(\d{1,2})-(\d{1,2})/
    );

  return match
    ? `${match[1]}-${String(
        Number(match[2])
      ).padStart(2, '0')}-${String(
        Number(match[3])
      ).padStart(2, '0')}`
    : '';
}

  // =========================================================
  // TIME NORMALIZATION
  // =========================================================

private normalizeTime(
  value: unknown
): string {

  if (
    value === null ||
    value === undefined ||
    value === ''
  ) {
    return '';
  }

  if (value instanceof Date) {

    return isNaN(value.getTime())
      ? ''
      : this.format12Hour(
          value.getHours(),
          value.getMinutes()
        );
  }

  /*
   * Java LocalDateTime / LocalTime:
   * [2026, 8, 29, 20, 30]
   *
   * No timezone conversion is required.
   */
  if (
    Array.isArray(value) &&
    value.length >= 5
  ) {

    const hours =
      Number(value[3]);

    const minutes =
      Number(value[4]);

    if (
      hours >= 0 &&
      hours <= 23 &&
      minutes >= 0 &&
      minutes <= 59
    ) {

      return this.format12Hour(
        hours,
        minutes
      );
    }
  }

  const raw =
    String(value).trim();

  /*
   * Timezone-aware ISO datetime:
   *
   * 2026-08-29T18:30:00Z
   * 2026-08-29T18:30:00.000Z
   * 2026-08-29T18:30:00+00:00
   *
   * Convert to browser local time.
   */
  const hasTimezone =
    /(?:Z|[+-]\d{2}:?\d{2})$/i.test(raw);

  if (hasTimezone) {

    const parsed =
      new Date(raw);

    if (!isNaN(parsed.getTime())) {

      return this.format12Hour(
        parsed.getHours(),
        parsed.getMinutes()
      );
    }
  }

  /*
   * Already formatted 12-hour time.
   */
  const twelve =
    raw.match(
      /^(\d{1,2}):(\d{2})(?:\s*)(AM|PM)$/i
    );

  if (twelve) {

    const hours =
      Number(twelve[1]);

    const minutes =
      Number(twelve[2]);

    if (
      hours >= 1 &&
      hours <= 12 &&
      minutes >= 0 &&
      minutes <= 59
    ) {

      return `${String(hours)
        .padStart(2, '0')}:${String(minutes)
        .padStart(2, '0')} ${twelve[3]
        .toUpperCase()}`;
    }
  }

  /*
   * Datetime/time without timezone:
   * 2026-08-29T20:30:00
   * 20:30
   *
   * Keep it as supplied.
   */
  const twentyFour =
    raw.match(
      /(?:T|\s|^)(\d{1,2}):(\d{2})(?::\d{2})?/
    );

  if (twentyFour) {

    const hours =
      Number(twentyFour[1]);

    const minutes =
      Number(twentyFour[2]);

    if (
      hours >= 0 &&
      hours <= 23 &&
      minutes >= 0 &&
      minutes <= 59
    ) {

      return this.format12Hour(
        hours,
        minutes
      );
    }
  }

  return raw;
}

  private format12Hour(
    hours24: number,
    minutes: number
  ): string {

    const period =
      hours24 >= 12
        ? 'PM'
        : 'AM';

    let hours12 =
      hours24 % 12;

    if (hours12 === 0) {
      hours12 = 12;
    }

    return `${String(hours12)
      .padStart(2, '0')}:${String(minutes)
      .padStart(2, '0')} ${period}`;
  }

  private convertTo24Hour(
    time: string
  ): string | null {

    const raw =
      (time || '').trim();

    const twelve =
      raw.match(
        /^(\d{1,2}):(\d{2})\s*(AM|PM)$/i
      );

    if (twelve) {

      let hours =
        Number(twelve[1]);

      const minutes =
        Number(twelve[2]);

      if (
        hours < 1 ||
        hours > 12 ||
        minutes < 0 ||
        minutes > 59
      ) {
        return null;
      }

      const period =
        twelve[3].toUpperCase();

      if (
        period === 'PM' &&
        hours !== 12
      ) {
        hours += 12;
      }

      if (
        period === 'AM' &&
        hours === 12
      ) {
        hours = 0;
      }

      return `${String(hours)
        .padStart(2, '0')}:${String(minutes)
        .padStart(2, '0')}`;
    }

    const twentyFour =
      raw.match(
        /^(\d{1,2}):(\d{2})$/
      );

    if (twentyFour) {

      const hours =
        Number(twentyFour[1]);

      const minutes =
        Number(twentyFour[2]);

      if (
        hours >= 0 &&
        hours <= 23 &&
        minutes >= 0 &&
        minutes <= 59
      ) {

        return `${String(hours)
          .padStart(2, '0')}:${String(minutes)
          .padStart(2, '0')}`;
      }
    }

    return null;
  }

  // =========================================================
  // STATUS
  // =========================================================

  private normalizeBackendStatus(
    value: unknown
  ): CalendarStatus | null {

    const status =
      this.toText(value).toUpperCase();

    switch (status) {

      case 'LIVE':
      case 'ACTIVE':
        return 'Active';

      case 'COMPLETED':
      case 'ENDED':
        return 'Ended';

      case 'UPCOMING':
        return 'Upcoming';

      case 'LOCKED':
      case 'SCHEDULED':
        return 'Scheduled';

      default:
        return null;
    }
  }

  private calculateStatus(
    date: string,
    startTime: string,
    endTime: string
  ): CalendarStatus {

    if (
      !date ||
      !startTime ||
      !endTime
    ) {
      return 'Scheduled';
    }

    const start =
      this.createDateTime(
        date,
        startTime
      );

    const end =
      this.createDateTime(
        date,
        endTime
      );

    if (!start || !end) {
      return 'Scheduled';
    }

    const now =
      new Date();

    if (now >= end) {
      return 'Ended';
    }

    if (now >= start) {
      return 'Active';
    }

    return 'Upcoming';
  }

  private createDateTime(
    date: string,
    time: string
  ): Date | null {

    const normalized =
      this.convertTo24Hour(time);

    if (!normalized) {
      return null;
    }

    const result =
      new Date(
        `${date}T${normalized}:00`
      );

    return isNaN(result.getTime())
      ? null
      : result;
  }

  private calculateDuration(
    startTime: string,
    endTime: string
  ): string {

    const start =
      this.convertTo24Hour(startTime);

    const end =
      this.convertTo24Hour(endTime);

    if (!start || !end) {
      return '';
    }

    const startParts =
      start.split(':').map(Number);

    const endParts =
      end.split(':').map(Number);

    let minutes =
      (endParts[0] * 60 + endParts[1]) -
      (startParts[0] * 60 + startParts[1]);

    if (minutes < 0) {
      minutes += 1440;
    }

    const hours =
      Math.floor(minutes / 60);

    const remainingMinutes =
      minutes % 60;

    if (
      hours > 0 &&
      remainingMinutes > 0
    ) {
      return `${hours}h ${remainingMinutes}m`;
    }

    if (hours > 0) {
      return `${hours}h`;
    }

    return `${remainingMinutes}m`;
  }
  // =========================================================
// JOIN MEETING
// =========================================================

canJoinMeeting(meeting: CalendarMeeting): boolean {

  if (
    meeting.meetingId === undefined ||
    !meeting.date ||
    !meeting.startTime ||
    !meeting.endTime
  ) {
    return false;
  }

  const start = this.createDateTime(
    meeting.date,
    meeting.startTime
  );

  const end = this.createDateTime(
    meeting.date,
    meeting.endTime
  );

  if (!start || !end) {
    return false;
  }

  const now = new Date();

  const joinStart = new Date(
    start.getTime() - 60 * 60 * 1000
  );

  return now >= joinStart && now < end;
}

joinCalendarMeeting(
  meeting: CalendarMeeting
): void {

  if (
    meeting.meetingId === undefined ||
    !this.canJoinMeeting(meeting)
  ) {
    return;
  }

  const dialogRef =
    this.dialog.open(
      JoinMeetingComponent,
      {
        width: '450px',
        disableClose: true
      }
    );

  dialogRef
    .componentInstance
    .joinForm
    .patchValue({
      meetingId: meeting.meetingId
    });
}

  // =========================================================
  // CALENDAR GENERATION
  // =========================================================

  private refreshAllViews(): void {

    this.generateCalendar();

    this.generateWeek();

    this.generateYear();
  }

private generateCalendar(): void {
  this.calendarDays = [];

  this.monthName = new Intl.DateTimeFormat('en-US', {
    month: 'long',
    year: 'numeric'
  }).format(
    new Date(
      this.currentYear,
      this.currentMonth,
      1
    )
  );

  const firstDay = new Date(
    this.currentYear,
    this.currentMonth,
    1
  );

  // Monday = 0 ... Sunday = 6
  const firstColumn =
    (firstDay.getDay() + 6) % 7;

  // Always create 42 cells:
  // 6 rows × 7 columns
  for (let index = 0; index < 42; index++) {

    const date = new Date(
      this.currentYear,
      this.currentMonth,
      1 + index - firstColumn
    );

    this.calendarDays.push({
      date: date,
      dayNumber: date.getDate(),

      isCurrentMonth:
        date.getMonth() === this.currentMonth &&
        date.getFullYear() === this.currentYear,

      meetings: this.getMeetingsForDate(date)
    });
  }

  console.log(
    'CALENDAR DAYS:',
    this.calendarDays.length
  );
}

  private generateWeek(): void {

    this.weekDays = [];

    const reference =
      new Date(this.currentDate);

    reference.setHours(
      0,
      0,
      0,
      0
    );

    const day =
      reference.getDay();

    const daysFromMonday =
      day === 0
        ? 6
        : day - 1;

    const monday =
      new Date(reference);

    monday.setDate(
      reference.getDate() -
      daysFromMonday
    );

    for (
      let i = 0;
      i < 7;
      i++
    ) {

      const date =
        new Date(monday);

      date.setDate(
        monday.getDate() + i
      );

      this.weekDays.push({

        date,

        dayNumber:
          date.getDate(),

        isCurrentMonth:
          date.getMonth() ===
            this.currentMonth &&
          date.getFullYear() ===
            this.currentYear,

        meetings:
          this.getMeetingsForDate(date)

      });
    }
  }

  private generateYear(): void {

    this.yearMonths = [];

    this.yearMeetingCount = 0;

    for (
      let month = 0;
      month < 12;
      month++
    ) {

      const count =
        this.meetings.filter(
          meeting => {

            if (!meeting.date) {
              return false;
            }

            return (
              Number(
                meeting.date.substring(0, 4)
              ) === this.currentYear &&
              Number(
                meeting.date.substring(5, 7)
              ) === month + 1
            );
          }
        ).length;

      this.yearMeetingCount +=
        count;

      this.yearMonths.push({

        name:
          this.monthNames[month],

        monthIndex:
          month,

        meetingCount:
          count

      });
    }
  }

  // =========================================================
  // MEETING LOOKUPS
  // =========================================================

  getMeetingsForDate(
    date: Date
  ): CalendarMeeting[] {

    const targetDate =
      this.formatDate(date);

    return this.meetings
      .filter(
        meeting =>
          meeting.date === targetDate
      )
      .sort(
        (a, b) =>
          this.timeToMinutes(
            a.startTime
          ) -
          this.timeToMinutes(
            b.startTime
          )
      );
  }

  getCurrentMonthMeetings():
    CalendarMeeting[] {

    return this.meetings.filter(
      meeting => {

        if (!meeting.date) {
          return false;
        }

        return (
          Number(
            meeting.date.substring(0, 4)
          ) === this.currentYear &&
          Number(
            meeting.date.substring(5, 7)
          ) ===
            this.currentMonth + 1
        );
      }
    );
  }

  getTodayMeetings(): CalendarMeeting[] {

  return this.getMeetingsForDate(
    this.currentDate
  );
}

  private timeToMinutes(
    time: string
  ): number {

    const normalized =
      this.convertTo24Hour(time);

    if (!normalized) {
      return 0;
    }

    const parts =
      normalized.split(':');

    return (
      Number(parts[0]) * 60 +
      Number(parts[1])
    );
  }

  private formatDate(
    date: Date
  ): string {

    return [
      date.getFullYear(),
      String(
        date.getMonth() + 1
      ).padStart(2, '0'),
      String(
        date.getDate()
      ).padStart(2, '0')
    ].join('-');
  }

  // =========================================================
  // VIEW / DROPDOWNS
  // =========================================================

  toggleMonthPicker(): void {

    this.monthPickerOpen =
      !this.monthPickerOpen;

    this.viewPickerOpen = false;
  }

  toggleViewPicker(): void {

    this.viewPickerOpen =
      !this.viewPickerOpen;

    this.monthPickerOpen = false;
  }

  changeView(
    view: CalendarView
  ): void {

    this.currentView = view;

    this.viewPickerOpen = false;

    if (view === 'month') {
      this.generateCalendar();
    }

    if (view === 'week') {
      this.generateWeek();
    }

    if (view === 'year') {
      this.generateYear();
    }
  }

  getCurrentViewLabel(): string {

    return (
      this.viewOptions.find(
        option =>
          option.value ===
          this.currentView
      )?.label ?? 'Month'
    );
  }

  getViewTitle(): string {

    switch (this.currentView) {

      case 'week':
        return this.getWeekTitle();

      case 'today':
        return 'Today';

      case 'year':
        return String(
          this.currentYear
        );

      default:
        return this.monthName;
    }
  }

  getViewMeetingCount(): number {

    switch (this.currentView) {

      case 'today':
        return this
          .getTodayMeetings()
          .length;

      case 'week':
        return this.weekDays.reduce(
          (
            total,
            day
          ) =>
            total +
            day.meetings.length,
          0
        );

      case 'year':
        return this.yearMeetingCount;

      default:
        return this
          .getCurrentMonthMeetings()
          .length;
    }
  }

  getWeekTitle(): string {

    if (
      this.weekDays.length !== 7
    ) {
      return '';
    }

    const first =
      this.weekDays[0].date;

    const last =
      this.weekDays[6].date;

    const firstText =
      first.toLocaleDateString(
        'en-US',
        {
          month: 'short',
          day: 'numeric'
        }
      );

    const lastText =
      last.toLocaleDateString(
        'en-US',
        {
          month: 'short',
          day: 'numeric',
          year: 'numeric'
        }
      );

    return `${firstText} - ${lastText}`;
  }

  // =========================================================
  // MONTH PICKER
  // =========================================================

  selectMonth(
    monthIndex: number
  ): void {

    this.currentMonth =
      monthIndex;

    this.currentDate =
      new Date(
        this.currentYear,
        this.currentMonth,
        1
      );

    this.currentView =
      'month';

    this.monthPickerOpen =
      false;

    this.refreshAllViews();
  }

  // =========================================================
  // NAVIGATION
  // =========================================================

  previous(): void {

    if (
      this.currentView ===
      'week'
    ) {

      this.previousWeek();

      return;
    }

    if (
      this.currentView ===
      'year'
    ) {

      this.previousYear();

      return;
    }

    this.previousMonth();
  }

  next(): void {

    if (
      this.currentView ===
      'week'
    ) {

      this.nextWeek();

      return;
    }

    if (
      this.currentView ===
      'year'
    ) {

      this.nextYear();

      return;
    }

    this.nextMonth();
  }

  previousMonth(): void {

    if (this.currentMonth === 0) {

      this.currentMonth = 11;

      this.currentYear--;

    } else {

      this.currentMonth--;
    }

    this.currentDate =
      new Date(
        this.currentYear,
        this.currentMonth,
        1
      );

    this.refreshAllViews();
  }

  nextMonth(): void {

    if (
      this.currentMonth === 11
    ) {

      this.currentMonth = 0;

      this.currentYear++;

    } else {

      this.currentMonth++;
    }

    this.currentDate =
      new Date(
        this.currentYear,
        this.currentMonth,
        1
      );

    this.refreshAllViews();
  }

  previousWeek(): void {

    const date =
      new Date(this.currentDate);

    date.setDate(
      date.getDate() - 7
    );

    this.currentDate = date;

    this.currentMonth =
      date.getMonth();

    this.currentYear =
      date.getFullYear();

    this.generateWeek();
  }

  nextWeek(): void {

    const date =
      new Date(this.currentDate);

    date.setDate(
      date.getDate() + 7
    );

    this.currentDate = date;

    this.currentMonth =
      date.getMonth();

    this.currentYear =
      date.getFullYear();

    this.generateWeek();
  }

  previousYear(): void {

    this.currentYear--;

    this.currentDate =
      new Date(
        this.currentYear,
        this.currentMonth,
        1
      );

    this.refreshAllViews();
  }

  nextYear(): void {

    this.currentYear++;

    this.currentDate =
      new Date(
        this.currentYear,
        this.currentMonth,
        1
      );

    this.refreshAllViews();
  }

  goToToday(): void {

    this.setToday();

    this.currentView =
      'today';
  }

  // =========================================================
// TODAY DATE
// =========================================================

private getApplicationToday(): Date {

  const parts =
    new Intl.DateTimeFormat(
      'en-CA',
      {
        timeZone: 'Asia/Kolkata',
        year: 'numeric',
        month: '2-digit',
        day: '2-digit'
      }
    ).formatToParts(new Date());

  const year =
    Number(
      parts.find(
        p => p.type === 'year'
      )?.value
    );

  const month =
    Number(
      parts.find(
        p => p.type === 'month'
      )?.value
    );

  const day =
    Number(
      parts.find(
        p => p.type === 'day'
      )?.value
    );

  return new Date(
    year,
    month - 1,
    day
  );
}
 private setToday(): void {

  const today =
    this.getApplicationToday();

  this.currentDate =
    new Date(
      today.getFullYear(),
      today.getMonth(),
      today.getDate()
    );

  this.currentMonth =
    today.getMonth();

  this.currentYear =
    today.getFullYear();

  this.refreshAllViews();
}

  // =========================================================
  // YEAR -> MONTH
  // =========================================================

  goToMonth(
    monthIndex: number
  ): void {

    if (
      monthIndex < 0 ||
      monthIndex > 11
    ) {
      return;
    }

    this.currentMonth =
      monthIndex;

    this.currentDate =
      new Date(
        this.currentYear,
        monthIndex,
        1
      );

    this.currentView =
      'month';

    this.refreshAllViews();
  }

  // =========================================================
  // MEETING DETAILS
  // =========================================================

  selectMeeting(
    meeting: CalendarMeeting
  ): void {

    this.selectedMeeting =
      meeting;
  }

  closeMeetingDetails(): void {

    this.selectedMeeting =
      null;
  }

  // =========================================================
  // TEMPLATE HELPERS
  // =========================================================

  getStatusClass(
    meeting: CalendarMeeting
  ): string {

    return `status-${meeting.status.toLowerCase()}`;
  }

  isToday(
    date: Date
  ): boolean {

    const today =
      new Date();

    return (
      date.getFullYear() ===
        today.getFullYear() &&
      date.getMonth() ===
        today.getMonth() &&
      date.getDate() ===
        today.getDate()
    );
  }

  trackDay(
    index: number,
    day: CalendarDay
  ): string {

    return `${this.formatDate(
      day.date
    )}-${index}`;
  }

  trackMeeting(
    index: number,
    meeting: CalendarMeeting
  ): string {

    return `${
      meeting.meetingId ?? 'meeting'
    }-${meeting.date}-${
      meeting.startTime
    }-${index}`;
  }

  trackMonth(
    index: number,
    month: YearMonth
  ): number {

    return month.monthIndex;
  }
}