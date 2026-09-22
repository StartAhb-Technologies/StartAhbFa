export interface Notification {
  id: number;
  title?: string;
  recipientEmail?: string;
  message: string;
  icon?: string;
  time?: string;
  meetingId?: string;
  read: boolean;
  createdAt?: string;
}