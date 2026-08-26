import { Injectable } from '@angular/core';

import {
  HttpClient,
  HttpParams
} from '@angular/common/http';

import { Observable } from 'rxjs';

import { MeetingDto } from '../../models/MeetingDto.model';

import { environment } from '../../../environments/environment';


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
// MEETING SERVICE
// =====================================================

@Injectable({
  providedIn: 'root'
})
export class MeetingService {


  // ===================================================
  // MEETING BACKEND URL
  // ===================================================

  private readonly meetingBaseUrl =
    environment.meetingBaseUrl;

  // =====================================================
  // EXISTING MEETING APIs
  // =====================================================

  private readonly apiUrl =
    `${this.meetingBaseUrl}/meetings`;


  // =====================================================
  // NEW MEETING API
  // =====================================================

  private readonly newMeetingApiUrl =
    `${this.meetingBaseUrl}/api/newMeeting`;


  constructor(
    private readonly http: HttpClient
  ) {}


  // =====================================================
  // SCHEDULE NEW MEETING
  //
  // Java:
  //
  // @RequestMapping("/api/newMeeting")
  // @PostMapping("/scheduleMeeting")
  //
  // Final URL:
  //
  // http://localhost:8083/api/newMeeting/scheduleMeeting
  // =====================================================

  scheduleNewMeeting(
    request: ScheduleMeetingRequest
  ): Observable<any> {

    const url =
      `${this.newMeetingApiUrl}/scheduleMeeting`;

    console.log(
      'POST URL:',
      url
    );

    console.log(
      'REQUEST BODY:',
      request
    );

    return this.http.post<any>(
      url,
      request
    );
  }


  // =====================================================
  // EXISTING CREATE MEETING
  // =====================================================

  createMeeting(
    dto: MeetingDto
  ): Observable<MeetingDto> {

    return this.http.post<MeetingDto>(
      this.apiUrl,
      dto
    );
  }


  // =====================================================
  // JOIN MEETING
  // =====================================================

  joinMeeting(
    identifier: string,
    password?: string
  ): Observable<MeetingDto> {

    let params =
      new HttpParams();

    if (password) {

      params =
        params.set(
          'password',
          password
        );
    }

    return this.http.post<MeetingDto>(
      `${this.apiUrl}/${identifier}/join`,
      null,
      {
        params
      }
    );
  }


  // =====================================================
  // UPCOMING
  // =====================================================

  getUpcomingMeetings(): Observable<MeetingDto[]> {
  return this.http.get<MeetingDto[]>(
    `${environment.meetingBaseUrl}/api/upcomingMeetings/upcoming`
  );
}

  // =====================================================
  // HISTORY
  // =====================================================

  getPastMeetings():
    Observable<MeetingDto[]> {

    return this.http.get<MeetingDto[]>(
      `${this.apiUrl}/history`
    );
  }


  // =====================================================
  // UPDATE
  // =====================================================

  updateMeeting(
    id: number,
    dto: MeetingDto
  ): Observable<MeetingDto> {

    return this.http.put<MeetingDto>(
      `${this.apiUrl}/${id}`,
      dto
    );
  }


  // =====================================================
  // DELETE
  // =====================================================

  deleteMeeting(
    id: number
  ): Observable<void> {

    return this.http.delete<void>(
      `${this.apiUrl}/${id}`
    );
  }


  // =====================================================
  // LOCK
  // =====================================================

  lockMeeting(
    meetingId: string
  ): Observable<void> {

    return this.http.post<void>(
      `${this.apiUrl}/${meetingId}/lock`,
      null
    );
  }


  // =====================================================
  // KICK USER
  // =====================================================

  kickUser(
    meetingId: string,
    userId: number
  ): Observable<void> {

    const params =
      new HttpParams()
        .set(
          'userId',
          userId.toString()
        );

    return this.http.post<void>(
      `${this.apiUrl}/${meetingId}/kick`,
      null,
      {
        params
      }
    );
  }


  // =====================================================
  // PARTICIPANTS
  // =====================================================

  getParticipants(
    meetingId: string
  ): Observable<any[]> {

    return this.http.get<any[]>(
      `${this.apiUrl}/${meetingId}/participants`
    );
  }
}