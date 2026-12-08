export interface meetingAttendanceDto {
    name: string;
    email: string;
    joinedAt: string;
    leftAt: string | null;
    durationMinutes: number;
    
}