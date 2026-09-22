export interface Recording {
  id: number;
  meetingId: string;
  title?: string | null;
  fileName?: string | null;
  startedAt: string;
  endedAt?: string | null;
  createdAt: string;
}