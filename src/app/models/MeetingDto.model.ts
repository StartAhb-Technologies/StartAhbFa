export interface MeetingDto {

  id?: number | string;
  meetingId?: string;
  meetingCode?: string;

  title?: string;
  description?: string;

  // Meeting people
  hostId?: number;
  hostName?: string;
  hostEmail?: string;

  participantEmail?: string;
  participantIds?: number[];
  coHostIds?: number[];

  // Schedule
  date?: string;
  startTime?: Date | string;
  endTime?: Date | string;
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