import { Injectable } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable } from 'rxjs';
import {
  RecentItemRequest,
  RecentItemResponse,
  RecentItemType
} from 'src/app/models/Recent.model';

/**
 * Talks to the Recent API on the ticketing service. The JWT is attached by the
 * existing jwtInterceptor, and the backend takes the user from the token.
 *
 * Call recordRecent() whenever the user opens a board, space or ticket so it
 * shows up on the Recent page.
 */
@Injectable({
  providedIn: 'root'
})
export class RecentService {

  private baseUrl = 'http://localhost:8083/ticket-tasks/recent';

  constructor(private http: HttpClient) {}

  getRecent(search?: string, type?: RecentItemType): Observable<RecentItemResponse[]> {
    let params = new HttpParams();
    if (search && search.trim()) {
      params = params.set('search', search.trim());
    }
    if (type) {
      params = params.set('type', type);
    }
    return this.http.get<RecentItemResponse[]>(this.baseUrl, { params });
  }

  recordRecent(request: RecentItemRequest): Observable<RecentItemResponse> {
    return this.http.post<RecentItemResponse>(this.baseUrl, request);
  }

  removeRecent(recentId: number): Observable<void> {
    return this.http.delete<void>(`${this.baseUrl}/${recentId}`);
  }
}
