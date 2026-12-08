import { Injectable } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable, map } from 'rxjs';


/* =========================================================
   FOR YOU FILTER
   ========================================================= */

export enum ForYouFilter {
  RECOMMENDED = 'RECOMMENDED',
  ASSIGNED_TO_ME = 'ASSIGNED_TO_ME',
  MY_AGENT_SESSIONS = 'MY_AGENT_SESSIONS',
  STARRED = 'STARRED',
  WORKED_ON = 'WORKED_ON',
  VIEWED = 'VIEWED'
}


/* =========================================================
   FRONTEND ACTIVITY MODEL
   ========================================================= */

export interface ForYouActivity {
  id: number | string;
  title: string;
  type: 'Task' | 'Story';
  taskType?: string;
  key: string;
  space: string;
  avatars: string[];
  date: string;

  createdAt?: string;
  updatedAt?: string;

  starred?: boolean;
  viewed?: boolean;
}


/* =========================================================
   RECOMMENDED SPACE MODEL
   ========================================================= */

export interface RecommendedSpace {
  name: string;
  initials: string;
  type: string;
  iconClass: string;
}


/* =========================================================
   BACKEND USER MODEL
   ========================================================= */

export interface ForYouUser {
  id?: number | string;
  userId?: number | string;
  name?: string;
  fullName?: string;
  username?: string;
  initials?: string;
}


/* =========================================================
   BACKEND ACTIVITY MODEL
   ========================================================= */

interface BackendForYouActivity {
  id: number | string;

  title?: string;

  type?: string;

  taskType?: string;

  key?: string;

  space?: string;

  users?: ForYouUser[];

  avatars?: string[];

  createdAt?: string;

  updatedAt?: string;

  date?: string;

  starred?: boolean;

  viewed?: boolean;
}


/* =========================================================
   BACKEND RESPONSE MODEL
   ========================================================= */

interface BackendForYouResponse {

  activities?: BackendForYouActivity[];

  olderActivities?: BackendForYouActivity[];

  recommendedSpaces?: RecommendedSpace[];

  assignedToMeCount?: number;

  selectedFilter?: ForYouFilter | string;
}


/* =========================================================
   FRONTEND RESPONSE MODEL
   ========================================================= */

export interface ForYouResponse {

  activities: ForYouActivity[];

  olderActivities: ForYouActivity[];

  recommendedSpaces: RecommendedSpace[];

  assignedToMeCount: number;

  selectedFilter: ForYouFilter | string;
}


/* =========================================================
   SERVICE
   ========================================================= */

@Injectable({
  providedIn: 'root'
})
export class ForYouService {

  /* =======================================================
     BACKEND API
     ======================================================= */

  private readonly apiUrl =
    'http://localhost:8083/api/for-you';


  /* =======================================================
     CONSTRUCTOR
     ======================================================= */

  constructor(
    private readonly http: HttpClient
  ) {}


  /* =======================================================
     GET FOR YOU DATA
     ======================================================= */

  getForYou(
    filter: ForYouFilter = ForYouFilter.RECOMMENDED
  ): Observable<ForYouResponse> {

    const params = new HttpParams()
      .set('filter', filter);

    return this.http
      .get<BackendForYouResponse>(
        this.apiUrl,
        { params }
      )
      .pipe(
        map(response =>
          this.mapResponse(response, filter)
        )
      );
  }


  /* =======================================================
     MARK TASK AS VIEWED
     ======================================================= */

  markTaskViewed(
    taskId: number | string
  ): Observable<void> {

    return this.http.post<void>(
      `${this.apiUrl}/tasks/${taskId}/view`,
      {}
    );
  }


  /* =======================================================
     UPDATE STARRED STATUS
     ======================================================= */

  updateStarred(
    taskId: number | string,
    starred: boolean
  ): Observable<void> {

    const params = new HttpParams()
      .set('starred', String(starred));

    return this.http.patch<void>(
      `${this.apiUrl}/tasks/${taskId}/star`,
      {},
      { params }
    );
  }


  /* =======================================================
     MARK TASK AS WORKED ON
     ======================================================= */

  markTaskWorkedOn(
    taskId: number | string
  ): Observable<void> {

    return this.http.post<void>(
      `${this.apiUrl}/tasks/${taskId}/worked-on`,
      {}
    );
  }


  /* =======================================================
     MAP BACKEND RESPONSE
     ======================================================= */

  private mapResponse(
    response: BackendForYouResponse,
    requestedFilter: ForYouFilter
  ): ForYouResponse {

    return {

      activities: (
        response.activities ?? []
      ).map(activity =>
        this.mapActivity(activity)
      ),

      olderActivities: (
        response.olderActivities ?? []
      ).map(activity =>
        this.mapActivity(activity)
      ),

      recommendedSpaces:
        response.recommendedSpaces ?? [],

      assignedToMeCount:
        response.assignedToMeCount ?? 0,

      selectedFilter:
        response.selectedFilter ?? requestedFilter

    };
  }


  /* =======================================================
     MAP SINGLE ACTIVITY
     ======================================================= */

  private mapActivity(
    activity: BackendForYouActivity
  ): ForYouActivity {

    return {

      id: activity.id,

      title:
        activity.title ?? '',

      type:
        this.mapActivityType(
          activity.type,
          activity.taskType
        ),

      taskType:
        activity.taskType,

      key:
        activity.key ?? '',

      space:
        activity.space ?? '',

      avatars:
        this.getAvatarInitials(
          activity
        ),

      date:
        this.getActivityDate(
          activity
        ),

      createdAt:
        activity.createdAt,

      updatedAt:
        activity.updatedAt,

      starred:
        activity.starred ?? false,

      viewed:
        activity.viewed ?? false

    };
  }


  /* =======================================================
     MAP ACTIVITY TYPE
     ======================================================= */

  private mapActivityType(
    type?: string,
    taskType?: string
  ): 'Task' | 'Story' {

    const value =
      (type ?? taskType ?? '')
        .toLowerCase();

    if (value === 'story') {
      return 'Story';
    }

    return 'Task';
  }


  /* =======================================================
     GET AVATAR INITIALS
     ======================================================= */

  private getAvatarInitials(
    activity: BackendForYouActivity
  ): string[] {

    /* -------------------------------------------------------
       If backend already sends avatars
       ------------------------------------------------------- */

    if (
      activity.avatars &&
      activity.avatars.length > 0
    ) {
      return activity.avatars;
    }


    /* -------------------------------------------------------
       If backend sends users
       ------------------------------------------------------- */

    if (
      activity.users &&
      activity.users.length > 0
    ) {

      return activity.users.map(
        user => this.getUserInitials(user)
      );
    }


    return [];
  }


  /* =======================================================
     GET USER INITIALS
     ======================================================= */

  private getUserInitials(
    user: ForYouUser
  ): string {

    if (user.initials) {
      return user.initials;
    }


    const name =
      user.fullName ??
      user.name ??
      user.username ??
      '';


    const parts =
      name
        .trim()
        .split(/\s+/)
        .filter(Boolean);


    if (parts.length === 0) {
      return '?';
    }


    if (parts.length === 1) {

      return parts[0]
        .substring(0, 2)
        .toUpperCase();

    }


    return (
      parts[0].charAt(0) +
      parts[parts.length - 1].charAt(0)
    ).toUpperCase();
  }


  /* =======================================================
     GET ACTIVITY DATE
     ======================================================= */

  private getActivityDate(
    activity: BackendForYouActivity
  ): string {

    /* -------------------------------------------------------
       If backend already provides formatted date
       ------------------------------------------------------- */

    if (activity.date) {
      return activity.date;
    }


    /* -------------------------------------------------------
       Prefer updatedAt
       ------------------------------------------------------- */

    const sourceDate =
      activity.updatedAt ??
      activity.createdAt;


    if (!sourceDate) {
      return '';
    }


    return this.formatRelativeDate(
      sourceDate
    );
  }


  /* =======================================================
     FORMAT RELATIVE DATE
     ======================================================= */

  private formatRelativeDate(
    dateValue: string
  ): string {

    const date =
      new Date(dateValue);

    if (
      Number.isNaN(
        date.getTime()
      )
    ) {
      return dateValue;
    }


    const now =
      new Date();

    const difference =
      now.getTime() -
      date.getTime();


    const seconds =
      Math.floor(
        difference / 1000
      );


    if (seconds < 60) {
      return 'Just now';
    }


    const minutes =
      Math.floor(
        seconds / 60
      );


    if (minutes < 60) {
      return minutes === 1
        ? '1 minute ago'
        : `${minutes} minutes ago`;
    }


    const hours =
      Math.floor(
        minutes / 60
      );


    if (hours < 24) {
      return hours === 1
        ? '1 hour ago'
        : `${hours} hours ago`;
    }


    const days =
      Math.floor(
        hours / 24
      );


    if (days === 1) {
      return 'Yesterday';
    }


    if (days < 7) {
      return `${days} days ago`;
    }


    const weeks =
      Math.floor(
        days / 7
      );


    if (weeks < 5) {
      return weeks === 1
        ? '1 week ago'
        : `${weeks} weeks ago`;
    }


    const months =
      Math.floor(
        days / 30
      );


    if (months < 12) {
      return months === 1
        ? '1 month ago'
        : `${months} months ago`;
    }


    const years =
      Math.floor(
        days / 365
      );


    return years === 1
      ? '1 year ago'
      : `${years} years ago`;
  }
}