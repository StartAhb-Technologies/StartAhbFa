
export interface UserCalendar {
  id: string;
  name: string;
  color: string;
  visible: boolean;
}

export interface CalendarEvent {
  id: string;
  calendarId: string;
  title: string;
  /** ISO date string, e.g. 2026-08-19 */
  date: string;
  /** 0 - 24, supports decimals e.g. 15.5 = 3:30 PM */
  startHour: number;
  /** 0 - 24, supports decimals */
  endHour: number;
}

export type CalendarViewMode = 'Day' | 'Work Week' | 'Week' | 'Month';

export interface CalendarMeeting {
  id: string;
  title: string;
  description?: string;
  hostEmail?: string;
  participantEmail?: string;
  date: string;
  startTime: string;
  endTime: string;
  duration?: string;
  status: 'PENDING' | 'ACCEPTED' | 'DECLINED' | 'CANCELLED';
  createdAt?: string;
  updatedAt?: string;
}