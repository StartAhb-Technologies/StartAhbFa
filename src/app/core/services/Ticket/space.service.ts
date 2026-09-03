// import { Injectable } from '@angular/core';
// import { HttpClient } from '@angular/common/http';
// import { Observable, of } from 'rxjs';
// import { catchError } from 'rxjs/operators';
// import { SpaceResponse, CreateSpaceRequest } from 'src/app/models/Space.model';

// /**
//  * Mounted under /ticket-tasks/spaces so it falls under the existing
//  * security rule for /ticket-tasks/** once the backend exists (same
//  * pattern used for /ticket-tasks/boards) — no security config changes
//  * needed there either.
//  *
//  * NOTE: the backend for this does not exist yet (it's being built in a
//  * follow-up). Until then, getAllSpaces() falls back to DEMO_SPACES below
//  * so this screen is fully viewable/demoable on its own. Once the real
//  * endpoint responds successfully, the fallback is never used — nothing
//  * else in this file needs to change.
//  */
// @Injectable({
//   providedIn: 'root'
// })
// export class SpaceService {

//   private baseUrl = 'http://localhost:8083/ticket-tasks/spaces';

//   constructor(private http: HttpClient) {}

//   getAllSpaces(): Observable<SpaceResponse[]> {
//     return this.http.get<SpaceResponse[]>(this.baseUrl).pipe(
//       catchError(() => of(DEMO_SPACES))
//     );
//   }

//   createSpace(request: CreateSpaceRequest): Observable<SpaceResponse> {
//     return this.http.post<SpaceResponse>(this.baseUrl, request);
//   }

//   getSpace(spaceId: number): Observable<SpaceResponse> {
//     return this.http.get<SpaceResponse>(`${this.baseUrl}/${spaceId}`);
//   }
// }

// /**
//  * Demo data matching the reference design exactly, used only when the
//  * backend call fails (i.e. right now, before the backend exists).
//  * Safe to delete once the real endpoint is live and tested.
//  */
// const DEMO_SPACES: SpaceResponse[] = [
//   {
//     id: 1, name: 'Engineering', icon: 'E', color: '#2563eb',
//     description: 'Backend, frontend, mobile, and infrastructure teams',
//     projectCount: 4, memberCount: 12,
//     members: [
//       { id: 1, initials: 'AJ', color: '#2563eb' },
//       { id: 2, initials: 'SC', color: '#7c3aed' },
//       { id: 3, initials: 'MW', color: '#15803d' },
//       { id: 4, initials: 'JL', color: '#ea580c' },
//     ]
//   },
//   {
//     id: 2, name: 'Product', icon: 'P', color: '#7c3aed',
//     description: 'Product management, roadmap, and strategy',
//     projectCount: 2, memberCount: 5,
//     members: [
//       { id: 1, initials: 'AJ', color: '#2563eb' },
//       { id: 2, initials: 'SC', color: '#7c3aed' },
//       { id: 3, initials: 'MW', color: '#15803d' },
//       { id: 4, initials: 'JL', color: '#ea580c' },
//     ]
//   },
//   {
//     id: 3, name: 'Design', icon: 'D', color: '#15803d',
//     description: 'UX/UI design system and brand assets',
//     projectCount: 1, memberCount: 3,
//     members: [
//       { id: 1, initials: 'AJ', color: '#2563eb' },
//       { id: 2, initials: 'SC', color: '#7c3aed' },
//       { id: 3, initials: 'MW', color: '#15803d' },
//     ]
//   },
//   {
//     id: 4, name: 'Marketing', icon: 'M', color: '#ea580c',
//     description: 'Growth, content, and demand generation',
//     projectCount: 2, memberCount: 6,
//     members: [
//       { id: 1, initials: 'AJ', color: '#2563eb' },
//       { id: 2, initials: 'SC', color: '#7c3aed' },
//       { id: 3, initials: 'MW', color: '#15803d' },
//       { id: 4, initials: 'JL', color: '#ea580c' },
//     ]
//   },
//   {
//     id: 5, name: 'Operations', icon: 'O', color: '#dc2626',
//     description: 'IT, security, and business operations',
//     projectCount: 1, memberCount: 4,
//     members: [
//       { id: 1, initials: 'AJ', color: '#2563eb' },
//       { id: 2, initials: 'SC', color: '#7c3aed' },
//       { id: 3, initials: 'MW', color: '#15803d' },
//       { id: 4, initials: 'JL', color: '#ea580c' },
//     ]
//   },
// ];


import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';

import {
  SpaceResponse,
  CreateSpaceRequest
} from 'src/app/models/Space.model';

@Injectable({
  providedIn: 'root'
})
export class SpaceService {

  private baseUrl = 'http://localhost:8083/api/spaces';

  constructor(private http: HttpClient) {}

  /**
   * Get all spaces
   */
  getAllSpaces(): Observable<SpaceResponse[]> {
    return this.http.get<SpaceResponse[]>(this.baseUrl);
  }

  /**
   * Create new space
   */
  createSpace(
    request: CreateSpaceRequest
  ): Observable<SpaceResponse> {
    return this.http.post<SpaceResponse>(
      this.baseUrl,
      request
    );
  }

  /**
   * Get single space
   */
  getSpace(
    spaceId: number
  ): Observable<SpaceResponse> {
    return this.http.get<SpaceResponse>(
      `${this.baseUrl}/${spaceId}`
    );
  }

  /**
   * Delete space
   */
  deleteSpace(
    spaceId: number
  ): Observable<void> {
    return this.http.delete<void>(
      `${this.baseUrl}/${spaceId}`
    );
  }
}