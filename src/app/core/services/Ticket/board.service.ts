import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import {
  BoardResponse,
  CreateBoardRequest,
  SprintResponse,
  CreateSprintRequest,
  BacklogResponse
} from 'src/app/models/Board.model';
import { TaskResponse } from 'src/app/models/Ticket.model';

@Injectable({
  providedIn: 'root'
})
export class BoardService {

  private baseUrl = 'http://localhost:8083/ticket-tasks/boards';

  constructor(private http: HttpClient) {}

  // ---- BOARDS ----

  getAllBoards(): Observable<BoardResponse[]> {
    return this.http.get<BoardResponse[]>(this.baseUrl);
  }

  createBoard(request: CreateBoardRequest): Observable<BoardResponse> {
    return this.http.post<BoardResponse>(this.baseUrl, request);
  }

  getBoard(boardId: number): Observable<BoardResponse> {
    return this.http.get<BoardResponse>(`${this.baseUrl}/${boardId}`);
  }

  // ---- BACKLOG (main screen) ----

  getBacklog(boardId: number): Observable<BacklogResponse> {
    return this.http.get<BacklogResponse>(`${this.baseUrl}/${boardId}/backlog`);
  }

  // ---- SPRINTS ----

  createSprint(boardId: number, request: CreateSprintRequest): Observable<SprintResponse> {
    return this.http.post<SprintResponse>(`${this.baseUrl}/${boardId}/sprints`, request);
  }

  startSprint(sprintId: number): Observable<SprintResponse> {
    return this.http.patch<SprintResponse>(`${this.baseUrl}/sprints/${sprintId}/start`, {});
  }

  completeSprint(sprintId: number): Observable<SprintResponse> {
    return this.http.patch<SprintResponse>(`${this.baseUrl}/sprints/${sprintId}/complete`, {});
  }

  // ---- TASK <-> SPRINT MOVEMENT ----

  moveTaskToSprint(taskId: number, sprintId: number | null): Observable<TaskResponse> {
    return this.http.patch<TaskResponse>(`${this.baseUrl}/tasks/${taskId}/move-to-sprint`, { sprintId });
  }

  updateStoryPoints(taskId: number, storyPoints: number | null): Observable<TaskResponse> {
    return this.http.patch<TaskResponse>(`${this.baseUrl}/tasks/${taskId}/story-points`, { storyPoints });
  }
}
