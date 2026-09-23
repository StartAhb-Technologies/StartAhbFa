export interface MeetingDto {
  id?: number;
  meetingId?: string;
  meetingCode?: string;
  title?: string;
  description?: string;
  date?: string | Date;
  startTime?: Date | string;
  endTime?: Date | string;
  displayDate?: string;
  displayStartTime?: string;
  displayEndTime?: string;
  startDateTime?: Date;
  endDateTime?: Date;
  hostId?: number;
  hostName?: string;
  hostEmail?: string;
  coHostIds?: number[];
  participantIds?: number[];
  locked?: boolean;
  started?: boolean;
  lobbyEnabled?: boolean;
  recordingEnabled?: boolean;
  password?: string;
  joinUrl?: string;
  maxParticipants?: number;
  currentParticipants?: number;
  type?: MeetingType;
  status?: MeetingStatus;
  participants?: ParticipantDto[];
  displayEndTime?: string;
}

export interface ParticipantDto {
  userId?: number;
  username?: string;
  role?: string;
  status?: string;
  audioMuted?: boolean;
  videoOff?: boolean;
  handRaised?: boolean;
  screenSharing?: boolean;
  inWaitingRoom?: boolean;
  joinTime?: Date | string;
}

export interface UpcomingMeetingsDto {
  title?: string;
  date?: string;
  startTime?: string;
  endTime?: string;
  meetingId?: string;
  hostEmail?: string;
}

export enum MeetingType {
  INSTANT = 'INSTANT',
  SCHEDULED = 'SCHEDULED'
}
export enum MeetingStatus {
  SCHEDULED = 'SCHEDULED',
  ACTIVE = 'ACTIVE',
  ENDED = 'ENDED',
  CANCELLED = 'CANCELLED'
}