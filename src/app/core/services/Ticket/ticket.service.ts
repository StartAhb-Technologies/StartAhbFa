// import { Injectable } from '@angular/core';
// import { HttpClient } from '@angular/common/http';
// import { Observable } from 'rxjs';
// import { TaskResponse, CreateTaskRequest } from 'src/app/models/Ticket.model';

// export interface MessageItem {
//   id: number;
//   taskId: number;
//   message: string;
//   senderId: number;
//   senderName?: string;   // ✅ now populated from backend
//   createdAt: string;
//   senderInitials?: string;
// }

// export interface TeamMember {
//   userId: number;
//   name: string;
//   role: string;
//   totalAssignedTasks: number;
//   openTasksCount: number;
//   inProgressTasksCount: number;
//   completedTasksCount: number;
// }

// export interface UserResponse {
//   id: number;
//   firstName: string;
//   lastName: string;
//   username: string;
//   email: string;
//   roles: string[];
// }

// @Injectable({
//   providedIn: 'root'
// })
// export class TicketService {

//   private baseUrl = 'http://localhost:8083/ticket-tasks';
//   private teamUrl = 'http://localhost:8083/team';

//   constructor(private http: HttpClient) {}

//   // ---- TASK APIs ----

//   getRootTasks(): Observable<TaskResponse[]> {
//     return this.http.get<TaskResponse[]>(`${this.baseUrl}?root=true`);
//   }

//   getChildTasks(parentId: number): Observable<TaskResponse[]> {
//     return this.http.get<TaskResponse[]>(`${this.baseUrl}?parentId=${parentId}`);
//   }

//   createTask(request: CreateTaskRequest): Observable<TaskResponse> {
//     return this.http.post<TaskResponse>(this.baseUrl, request);
//   }

//   getTaskById(id: number): Observable<TaskResponse> {
//     return this.http.get<TaskResponse>(`${this.baseUrl}/${id}`);
//   }

//   updateTaskStatus(id: number, taskId: number, status: string): Observable<TaskResponse> {
//     return this.http.patch<TaskResponse>(`${this.baseUrl}/${id}/status`, {
//       status: status,
//       taskId: String(taskId)
//     });
//   }

//   assignTask(id: number, assignedTo: number): Observable<TaskResponse> {
//     return this.http.patch<TaskResponse>(`${this.baseUrl}/${id}/assign`, { assignedTo });
//   }

//   // ---- TEAM ----

//   /** Used for task stats — only users with tasks */
//   getTeamMembers(): Observable<TeamMember[]> {
//     return this.http.get<TeamMember[]>(`${this.teamUrl}/overview`);
//   }

//   /** Used for assignee dropdown — ALL users from auth service */
//   getAllUsers(): Observable<UserResponse[]> {
//     return this.http.get<UserResponse[]>(`${this.teamUrl}/users`);
//   }

//   // ---- MESSAGE APIs ----

//   getMessages(taskId: number): Observable<MessageItem[]> {
//     return this.http.get<MessageItem[]>(`${this.baseUrl}/${taskId}/messages`);
//   }

//   addMessage(taskId: number, message: string): Observable<MessageItem> {
//     return this.http.post<MessageItem>(`${this.baseUrl}/${taskId}/messages`, { message });
//   }
// }

import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { TaskResponse, CreateTaskRequest } from 'src/app/models/Ticket.model';

<<<<<<< Updated upstream
=======
export interface MessageItem {
  id: number;
  taskId: number;
  message: string;
  senderId: number;
  senderName?: string;
  createdAt: string;
  senderInitials?: string;
}

export interface TeamMember {
  userId: number;
  name: string;
  role: string;
  totalAssignedTasks: number;
  openTasksCount: number;
  inProgressTasksCount: number;
  completedTasksCount: number;
}

export interface UserListItem {
  id: number;
  firstName: string;
  lastName: string;
  fullName: string;
  username: string;
}

>>>>>>> Stashed changes
@Injectable({
  providedIn: 'root'
})
export class TicketService {

  private baseUrl    = 'http://localhost:8083/ticket-tasks';
  private teamUrl    = 'http://localhost:8083/team';

  constructor(private http: HttpClient) {}

<<<<<<< Updated upstream
=======
  // ---- TASK APIs ----

>>>>>>> Stashed changes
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
<<<<<<< Updated upstream
}
=======

  updateTaskStatus(id: number, taskId: number, status: string): Observable<TaskResponse> {
    return this.http.patch<TaskResponse>(`${this.baseUrl}/${id}/status`, {
      status,
      taskId: String(taskId)
    });
  }

  assignTask(id: number, assignedTo: number): Observable<TaskResponse> {
    return this.http.patch<TaskResponse>(`${this.baseUrl}/${id}/assign`, { assignedTo });
  }

  // ---- TEAM APIs ----

  getTeamMembers(): Observable<TeamMember[]> {
    return this.http.get<TeamMember[]>(`${this.teamUrl}/overview`);
  }

  // ---- USER APIs (for assignee dropdown) ----

  getAllUsers(): Observable<UserListItem[]> {
    return this.http.get<UserListItem[]>(`${this.baseUrl}/users`);
  }

  // ---- MESSAGE APIs ----

  getMessages(taskId: number): Observable<MessageItem[]> {
    return this.http.get<MessageItem[]>(`${this.baseUrl}/${taskId}/messages`);
  }

  addMessage(taskId: number, message: string): Observable<MessageItem> {
    return this.http.post<MessageItem>(
      `${this.baseUrl}/${taskId}/messages`,
      { message }
    );
  }
}
>>>>>>> Stashed changes
