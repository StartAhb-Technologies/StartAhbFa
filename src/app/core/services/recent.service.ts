import { Injectable } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable, map } from 'rxjs';
import { environment } from 'src/environments/environment';
import { RecentItem, RecentItemApiResponse, RecentItemRequest, RecentItemType } from 'src/app/models/recent-item.model';

@Injectable({
  providedIn: 'root'
})
export class RecentService {
  private readonly apiUrl = environment.baseUrl + `/api/recent`;

  constructor(private http: HttpClient) { }

  getRecentItems(): Observable<RecentItem[]> {
    return this.http.get<RecentItemApiResponse[]>(this.apiUrl).pipe(
      map(items => items.map(item => this.toRecentItem(item)))
    );
  }

  addOrUpdateRecentItem(item: RecentItem): Observable<RecentItem> {
    const request: RecentItemRequest = {
      itemId: Number(item.id),
      itemType: item.itemType, ...(item.spaceId != null ? { spaceId: item.spaceId } : {})
    };

    return this.http
      .post<RecentItemApiResponse>(this.apiUrl, request)
      .pipe(map(response => this.toRecentItem(response)));
  }

  searchRecentItems(query: string): Observable<RecentItem[]> {
    let params = new HttpParams();

    if (query.trim()) {
      params = params.set('query', query.trim());
    }

    return this.http
      .get<RecentItemApiResponse[]>(`${this.apiUrl}/search`, { params })
      .pipe(map(items => items.map(item => this.toRecentItem(item))));
  }

  removeRecentItem(itemId: string, itemType: RecentItemType): Observable<void> {
    return this.http.delete<void>(
      `${this.apiUrl}/${itemType}/${Number(itemId)}`
    );
  }

  filterRecentItems(type?: string): Observable<RecentItem[]> {
    let params = new HttpParams();

    if (type?.trim()) {
      params = params.set('type', type.trim());
    }

    return this.http
      .get<RecentItemApiResponse[]>(`${this.apiUrl}/filter`, { params })
      .pipe(map(items => items.map(item => this.toRecentItem(item))));
  }

  private toRecentItem(item: RecentItemApiResponse): RecentItem {
    return {
      id: String(item.itemId),
      itemType: item.itemType,
      title: item.title ?? `${item.itemType} #${item.itemId}`,
      issueKey: item.issueKey,
      summary: item.summary,
      spaceId: item.spaceId,
      spaceName: item.spaceName,
      lastAccessedAt: item.lastAccessedAt,
      navigationUrl: item.navigationUrl ?? ''
    };
  }
}