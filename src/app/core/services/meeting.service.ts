import { Injectable } from '@angular/core';



import {HttpClient} from '@angular/common/http';



import { Observable } from 'rxjs';
import { MeetingDto, UpcomingMeetingsDto } from '../../models/MeetingDto.model';
import { environment } from '../../../environments/environment';
import { Notification } from 'src/app/models/Notification.model';
import { meetingAttendanceDto } from '../../models/meetingAttendanceDto.model';







// =====================================================

// SCHEDULE MEETING REQUEST

// =====================================================



export interface ScheduleMeetingRequest {



  title: string;



  date: string;



  startTime: string;



  endTime: string;



  duration: string;



  participants: string[];

}









// =====================================================

// JOIN MEETING REQUEST

// =====================================================



export interface JoinMeetingRequest {



  meeting_id: string;



  name: string;

}

// =====================================================

// MEETING ATTENDANCE RESPONSE

// =====================================================



export interface MeetingAttendanceResponse {



  name: string;



  email: string;



  joinedAt: string;



  leftAt: string | null;



  durationMinutes: number;



}



// =====================================================

// MEETING SERVICE

// =====================================================



@Injectable({providedIn: 'root'})

export class MeetingService {





  // ===================================================

  // BASE URL

  // ===================================================



  private readonly meetingBaseUrl =

    environment.meetingBaseUrl;





  // ===================================================

  // EXISTING MEETING API

  // ===================================================



  private readonly apiUrl =

    `${this.meetingBaseUrl}/api/v1/meetings`;

  private readonly calendarApiUrl = '/api/meetings';





  // ===================================================

  // NEW MEETING API

  // ===================================================



  private readonly newMeetingApiUrl =

    `${this.meetingBaseUrl}/api/newMeeting`;





// ===================================================

// GET SCHEDULED MEETINGS

// ===================================================



getScheduledMeetings(): Observable<any[]> {



  return this.http.get<any[]>(

    `${this.newMeetingApiUrl}/meetings`

  );



}



  // ===================================================

  // JOIN MEETING API

  // ===================================================



  private readonly joinMeetingApiUrl =

    `${this.meetingBaseUrl}/api/joinMeeting`;





// ===================================================

// MEETING ROOM API

// ===================================================

  private readonly meetingRoomApiUrl =

  `${this.meetingBaseUrl}/api/meetingRoom`;





  // ===================================================

  // CONSTRUCTOR

  // ===================================================



  constructor( private readonly http: HttpClient) {}





  // ===================================================

  // SCHEDULE NEW MEETING

  // ===================================================







  scheduleNewMeeting(

    request: ScheduleMeetingRequest

  ): Observable<any> {



    const url =

      `${this.newMeetingApiUrl}/scheduleMeeting`;



    console.log('POST URL:', url);



    console.log(

      'REQUEST BODY:',

      request

    );



    return this.http.post<any>(

      url,

      request

    );

  }





  // ===================================================

  // CREATE MEETING

  // ===================================================



  createMeeting(

    dto: MeetingDto

  ): Observable<MeetingDto> {



    return this.http.post<MeetingDto>(

      this.apiUrl,

      dto

    );

  }



  // ===================================================

// GET ALL USERS

// ===================================================









// =====================================================

// NOTIFICATIONS

// =====================================================



getNotifications(): Observable<Notification[]> {



  return this.http.get<Notification[]>(

    `${this.meetingBaseUrl}/api/meeting-notifications/getNotifications`

  );



}



// =====================================================

// MARK ONE NOTIFICATION AS READ

// =====================================================



markNotificationAsRead(

  notificationId: number

): Observable<any> {



  return this.http.put(

    `${this.meetingBaseUrl}/api/meeting-notifications/${notificationId}/read`,

    {}

  );



}



// =====================================================

// MARK ALL NOTIFICATIONS AS READ

// =====================================================



markAllNotificationsAsRead(): Observable<any> {



  return this.http.put(

    `${this.meetingBaseUrl}/api/meeting-notifications/read-all`,

    {}

  );



}





  // =====================================================

  // JOIN MEETING

  // ===================================================

// ===================================================

// JOIN MEETING

// ===================================================



joinMeeting(

  meetingId: string,

  userName: string

): Observable<string> {



  const request: JoinMeetingRequest = {



    meeting_id:

      meetingId,



    name:

      userName



  };





  const url =

    `${this.joinMeetingApiUrl}/join`;





  console.log(

    'JOIN MEETING POST URL:',

    url

  );





  console.log(

    'JOIN MEETING REQUEST:',

    request

  );





  return this.http.post(

    url,

    request,

    {

      responseType: 'text'

    }

  );



}



  // ===================================================

  // UPCOMING MEETINGS

  // ===================================================



  getUpcomingMeetings():

    Observable<UpcomingMeetingsDto[]> {



    return this.http.get<UpcomingMeetingsDto[]>(

      `${this.meetingBaseUrl}/api/upcomingMeetings/upcoming`

    );

  }





  // ===================================================

  // PAST MEETINGS

  // ===================================================





getPastMeetings(): Observable<MeetingDto[]> {



  return this.http.get<MeetingDto[]>(

    `${this.apiUrl}/history`

  );



}



  // ===================================================

  // UPDATE MEETING

  // ===================================================



  updateMeeting(

    id: number,

    dto: MeetingDto

  ): Observable<MeetingDto> {



    return this.http.put<MeetingDto>(

      `${this.apiUrl}/${id}`,

      dto

    );

  }





  // ===================================================

  // DELETE MEETING

  // ===================================================



  deleteMeeting(

    id: number

  ): Observable<void> {



    return this.http.delete<void>(

      `${this.apiUrl}/${id}`

    );

  }

  deleteUpcomingMeeting( meetingId: string): Observable<void> {

  return this.http.delete<void>(`${this.meetingBaseUrl}/api/upcomingMeetings/${meetingId}/deleteMeeting`);
}

  // ===================================================

  // LOCK MEETING

  // ===================================================



  lockMeeting(

    meetingId: string

  ): Observable<void> {



    return this.http.post<void>(

      `${this.apiUrl}/${meetingId}/lock`,

      null

    );

  }





  // ===================================================

  // KICK USER

  // ===================================================



  kickUser(

    meetingId: string,

    userId: number

  ): Observable<void> {



    const params =

      new URLSearchParams();



    params.set(

      'userId',

      userId.toString()

    );



    return this.http.post<void>(

      `${this.apiUrl}/${meetingId}/kick`,

      null,

      {

        params: {

          userId:

            userId.toString()

        }

      }

    );

  }

  // ===================================================

  // PARTICIPANTS

  // ===================================================



  getParticipants(

    meetingId: string

  ): Observable<any[]> {



    return this.http.get<any[]>(

      `${this.apiUrl}/${meetingId}/participants`

    );

  }



// ===================================================

// GET MEETING ATTENDANCE

// ===================================================







getMeetingAttendance(meetingId: string):

 Observable<meetingAttendanceDto[]> {

  return this.http.get<meetingAttendanceDto[]>

  ( `${this.meetingRoomApiUrl}/${meetingId}/attendance`);

}





// =============================

// RECORDING APIs

// =============================



startRecording(meetingId: string): Observable<any> {

  return this.http.post<any>(

    `${this.meetingBaseUrl}/api/recordings/${meetingId}/start`,

    {}

  );

}

getRecordingPermission(meetingId: string): Observable<any> {

  return this.http.get<any>(

    `${this.meetingBaseUrl}/api/recordings/${meetingId}/permission`

  );

}



stopRecording(recordingId: number): Observable<any> {

  return this.http.post<any>(

    `${this.meetingBaseUrl}/api/recordings/${recordingId}/stop`,

    {}

  );

}





getHostRecordings(): Observable<any[]> {

  return this.http.get<any[]>(

    `${this.meetingBaseUrl}/api/recordings/host`

  );

}



uploadRecording(

  recordingId: number,

  file: Blob

): Observable<any> {



  const formData = new FormData();



  formData.append(

    'file',

    file,

    `recording-${recordingId}.webm`

  );



  console.log(

    'Uploading recording:',

    {

      recordingId: recordingId,

      size: file.size,

      type: file.type

    }

  );



  return this.http.post<any>(

    `${this.meetingBaseUrl}/api/recordings/${recordingId}/upload`,

    formData

  );



}





getRecordingFile(recordingId: number): Observable<Blob> {



  return this.http.get(

    `${this.meetingBaseUrl}/api/recordings/${recordingId}/file`,

    {

      responseType: 'blob'

    }

  );

}

  // ===================================================
  // CALENDAR MEETING ACTIONS (Chat Calendar)
  // ===================================================

  getMyCalendarMeetings(): Observable<MeetingDto[]> {
    return this.http.get<MeetingDto[]>(
      `${this.calendarApiUrl}/my-meetings`
    );
  }

  acceptCalendarMeeting(meetingId: string): Observable<MeetingDto> {
    return this.http.post<MeetingDto>(
      `${this.calendarApiUrl}/accept/${encodeURIComponent(meetingId)}`,
      null
    );
  }

  declineCalendarMeeting(meetingId: string): Observable<MeetingDto> {
    return this.http.post<MeetingDto>(
      `${this.calendarApiUrl}/decline/${encodeURIComponent(meetingId)}`,
      null
    );
  }
}