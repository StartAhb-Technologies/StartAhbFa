export interface Notification {
  id: number;
  recipientEmail: string;
  message: string;
  meetingId?: string;
  read: boolean;
  createdAt: string;
}