export interface MeetingDto {

  id?: number | string;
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

  participantEmail?: string;
  participantIds?: number[];
  coHostIds?: number[];

  // Schedule
  duration?: number | string;

  // Meeting information
  locked?: boolean;
  started?: boolean;
  lobbyEnabled?: boolean;
  recordingEnabled?: boolean;

  password?: string;
  joinUrl?: string;

  maxParticipants?: number;
  currentParticipants?: number;

  type?: MeetingType;
  status?: MeetingStatus | string;

  participants?: ParticipantDto[];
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

  PENDING = 'PENDING',

  SCHEDULED = 'SCHEDULED',

  ACTIVE = 'ACTIVE',

  ENDED = 'ENDED',

  CANCELLED = 'CANCELLED',

  ACCEPTED = 'ACCEPTED',

  DECLINED = 'DECLINED'
}