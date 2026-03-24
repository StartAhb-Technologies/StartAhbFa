import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { TaskResponse, CreateTaskRequest } from 'src/app/models/Ticket.model';

export interface MessageItem {
  id: number;
  taskId: number;
  message: string;
  senderId: number;
  createdAt: string;
  senderName?: string;
  senderInitials?: string;
}

@Injectable({
  providedIn: 'root'
})
export class TicketService {

  private baseUrl = 'http://localhost:8083/ticket-tasks';

  constructor(private http: HttpClient) {}

  // JWT token is automatically attached by the jwtInterceptor — no manual headers needed

  getRootTasks(): Observable<TaskResponse[]> {
    return this.http.get<TaskResponse[]>(`${this.baseUrl}?root=true`);
  }

  getChildTasks(parentId: number): Observable<TaskResponse[]> {
    return this.http.get<TaskResponse[]>(`${this.baseUrl}?parentId=${parentId}`);
  }

  createTask(request: CreateTaskRequest): Observable<TaskResponse> {
    return this.http.post<TaskResponse>(this.baseUrl, request);
  }

  getTaskById(id: number): Observable<TaskResponse> {
    return this.http.get<TaskResponse>(`${this.baseUrl}/${id}`);
  }

  updateTaskStatus(id: number, taskId: number, status: string): Observable<TaskResponse> {
    return this.http.patch<TaskResponse>(`${this.baseUrl}/${id}/status`, {
      status,
      taskId: String(taskId)
    });
  }

  assignTask(id: number, assignedTo: number): Observable<TaskResponse> {
    return this.http.patch<TaskResponse>(`${this.baseUrl}/${id}/assign`, { assignedTo });
  }

  // ---- MESSAGE APIs ----

  getMessages(taskId: number): Observable<MessageItem[]> {
    return this.http.get<MessageItem[]>(`${this.baseUrl}/${taskId}/messages`);
  }

  addMessage(taskId: number, message: string): Observable<MessageItem> {
    return this.http.post<MessageItem>(`${this.baseUrl}/${taskId}/messages`, { message });
  }
}