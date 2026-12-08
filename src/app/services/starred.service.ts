import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';

export interface StarredItemResponse {
  id: number;
  taskId: number;
  userId: number;
  title: string;
  description: string;
  status: string;
  priority: string;
  type: string;
  assignedTo: number | null;
  createdBy: number;
  taskCreatedAt: string;
  taskUpdatedAt: string;
  starredAt: string;
  starred: boolean;
}

@Injectable({
  providedIn: 'root'
})
export class StarredService {

  private readonly baseUrl = 'http://localhost:8083/starred';

  constructor(private http: HttpClient) {}

  // GET all starred items
  getStarredItems(): Observable<StarredItemResponse[]> {
    return this.http.get<StarredItemResponse[]>(
      this.baseUrl
    );
  }

  // ADD STAR
  addStar(taskId: number): Observable<StarredItemResponse> {
    return this.http.post<StarredItemResponse>(
      `${this.baseUrl}/${taskId}`,
      {}
    );
  }

  // REMOVE STAR
  removeStar(taskId: number): Observable<any> {
    return this.http.delete(
      `${this.baseUrl}/${taskId}`
    );
  }
}