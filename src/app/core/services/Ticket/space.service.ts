// import { Injectable } from '@angular/core';
// import { HttpClient } from '@angular/common/http';
// import { Observable } from 'rxjs';

// import {
//   SpaceResponse,
//   CreateSpaceRequest,
//   SpaceMemberResponse,
//   AddSpaceMemberRequest
// } from 'src/app/models/Space.model';

// import { BoardResponse, SprintResponse } from 'src/app/models/Board.model';

// @Injectable({
//   providedIn: 'root'
// })
// export class SpaceService {

//   private baseUrl = 'http://localhost:8083/ticket-tasks/spaces';

//   constructor(private http: HttpClient) {}


//   // =========================================================
//   // SPACES
//   // =========================================================

//   /**
//    * Get all spaces
//    */
//   getAllSpaces(): Observable<SpaceResponse[]> {
//     return this.http.get<SpaceResponse[]>(
//       this.baseUrl
//     );
//   }


//   /**
//    * Create a new space
//    */
//   createSpace(
//     request: CreateSpaceRequest
//   ): Observable<SpaceResponse> {

//     return this.http.post<SpaceResponse>(
//       this.baseUrl,
//       request
//     );
//   }


//   /**
//    * Update Space name by targeting its specific spaceId
//    *
//    * PUT: http://localhost:8083/ticket-tasks/spaces/{spaceId}
//    * Body: { "name": "New Space Name" }
//    */
//   updateSpaceName(
//     spaceId: number,
//     name: string
//   ): Observable<SpaceResponse> {

//     const request = {
//       name: name
//     };

//     return this.http.put<SpaceResponse>(
//       `${this.baseUrl}/${spaceId}`,
//       request
//     );
//   }


//   /**
//    * Delete a space
//    */
//   deleteSpace(
//     spaceId: number
//   ): Observable<void> {

//     return this.http.delete<void>(
//       `${this.baseUrl}/${spaceId}`
//     );
//   }


//   // =========================================================
//   // MEMBERS
//   // =========================================================

//   /**
//    * Get members of a space
//    */
//   getMembers(
//     spaceId: number
//   ): Observable<SpaceMemberResponse[]> {

//     return this.http.get<SpaceMemberResponse[]>(
//       `${this.baseUrl}/${spaceId}/members`
//     );
//   }


//   /**
//    * Add member to space
//    */
//   addMember(
//     spaceId: number,
//     userId: number
//   ): Observable<SpaceMemberResponse> {

//     const request: AddSpaceMemberRequest = {
//       userId: userId
//     };

//     return this.http.post<SpaceMemberResponse>(
//       `${this.baseUrl}/${spaceId}/members`,
//       request
//     );
//   }


//   /**
//    * Remove member from space
//    */
//   removeMember(
//     spaceId: number,
//     userId: number
//   ): Observable<void> {

//     return this.http.delete<void>(
//       `${this.baseUrl}/${spaceId}/members/${userId}`
//     );
//   }


//   // =========================================================
//   // BOARDS
//   // =========================================================

//   /**
//    * Get all boards inside a space
//    */
//   getBoardsInSpace(
//     spaceId: number
//   ): Observable<BoardResponse[]> {

//     return this.http.get<BoardResponse[]>(
//       `${this.baseUrl}/${spaceId}/boards`
//     );
//   }


//   /**
//    * Create board inside a space
//    */
//   createBoard(
//     spaceId: number,
//     board: Partial<BoardResponse>
//   ): Observable<BoardResponse> {

//     return this.http.post<BoardResponse>(
//       `${this.baseUrl}/${spaceId}/boards`,
//       board
//     );
//   }


//   /**
//    * Delete board from a space
//    */
//   deleteBoard(
//     spaceId: number,
//     boardId: number
//   ): Observable<void> {

//     return this.http.delete<void>(
//       `${this.baseUrl}/${spaceId}/boards/${boardId}`
//     );
//   }
//   //  createSprint(
//   //   boardId: number,
//   //   sprintName: string
//   // ): Observable<SprintResponse> {

//   //   return this.http.post<SprintResponse>(
//   //     `${this.baseUrl}/boards/${boardId}/sprints`,
//   //     {
//   //       name: sprintName
//   //     }
//   //   );
//   // }
//   getSprintsByBoard(boardId: number): Observable<SprintResponse[]> {
//     return this.http.get<SprintResponse[]>(`${this.baseUrl}/boards/${boardId}/sprints`);
//   }

//   createSprint(boardId: number, payload: { name: string; title: string }): Observable<SprintResponse> {
//     return this.http.post<SprintResponse>(`${this.baseUrl}/boards/${boardId}/sprints`, payload);
//   }
// }
import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';

import {
  SpaceResponse,CreatedSprintRequest,
  CreateSpaceRequest,
  SpaceMemberResponse,
  AddSpaceMemberRequest,
  SprintResponse
} from 'src/app/models/Space.model';

import { BoardResponse } from 'src/app/models/Board.model';

@Injectable({
  providedIn: 'root'
})
export class SpaceService {

  private baseUrl = 'http://localhost:8083/ticket-tasks/spaces';

  private apiurl = 'http://localhost:8083/ticket-tasks/users';

  constructor(private http: HttpClient) {}

  // =========================================================
  // SPACES
  // =========================================================

  getAllSpaces(): Observable<SpaceResponse[]> {
    return this.http.get<SpaceResponse[]>(this.baseUrl);
  }

  createSpace(spaceData: {
  updatedName: string;
  updatedDescription?: string;
  icon: string;
  color: string;
}): Observable<SpaceResponse> {

  return this.http.post<SpaceResponse>(
    this.baseUrl,
    spaceData
  );
}

  updateSpace(spaceId: number, request: Partial<SpaceResponse>): Observable<SpaceResponse> {
    return this.http.put<SpaceResponse>(`${this.baseUrl}/${spaceId}`, request);
  }

  deleteSpace(spaceId: number): Observable<void> {
    return this.http.delete<void>(`${this.baseUrl}/${spaceId}`);
  }
  // Get members of a specific space
  getAllMembers(): Observable<SpaceMemberResponse[]> {
    return this.http.get<SpaceMemberResponse[]>(`${this.apiurl}`);
  }
  getSpaceMembers(spaceId: number): Observable<SpaceMemberResponse[]> {
    return this.http.get<SpaceMemberResponse[]>(`${this.baseUrl}/${spaceId}/members`);
  }
searchUsersByName(name: string): Observable<SpaceMemberResponse[]> {
  return this.http.post<SpaceMemberResponse[]>(
    `${this.apiurl}/searchByName`,
    null,
    { params: { name } }
  );
}
searchUsersByEmail(email: string): Observable<SpaceMemberResponse[]> {
  return this.http.post<SpaceMemberResponse[]>(
    `${this.apiurl}/searchByEmail`,
    null,
    { params: { email } }
  );
}
  // Add a member to a space
  addSpaceMember(spaceId: number, memberData: AddSpaceMemberRequest): Observable<SpaceMemberResponse> {
    return this.http.post<SpaceMemberResponse>(`${this.baseUrl}/${spaceId}/add-member`, memberData);
  }

  // Remove a member from a space
  removeSpaceMember(spaceId: number, memberId: number): Observable<void> {
    return this.http.delete<void>(`${this.baseUrl}/${spaceId}/members/${memberId}`);
  }

  // Assign task using AI suggestion
  // assignWithAI(taskId: number): Observable<any> {
  //   return this.http.post<any>(`${this.baseUrl}/tasks/${taskId}/assign-ai`, {});
  // }
  // =========================================================
  // BOARDS
  // =========================================================

  getBoardsInSpace(spaceId: number): Observable<BoardResponse[]> {
    return this.http.get<BoardResponse[]>(`${this.baseUrl}/${spaceId}/boards`);
  }

  createBoard(spaceId: number, board: Partial<BoardResponse>): Observable<BoardResponse> {
    return this.http.post<BoardResponse>(`${this.baseUrl}/${spaceId}/boards`, board);
  }
  updateBoard(spaceId: number, boardId: number, board: Partial<BoardResponse>): Observable<BoardResponse> {
    return this.http.put<BoardResponse>(`${this.baseUrl}/${spaceId}/boards/${boardId}`, board);
  }

  deleteBoard(spaceId: number, boardId: number): Observable<void> {
    return this.http.delete<void>(`${this.baseUrl}/${spaceId}/boards/${boardId}`);
  }

  // =========================================================
  // SPRINTS
  // =========================================================
  
  createSprint(payload: CreatedSprintRequest): Observable<SprintResponse> {
    return this.http.post<SprintResponse>(`${this.baseUrl}/sprint`, payload);
  }
  getSprintById(sprintId: number): Observable<SprintResponse> {
    return this.http.get<SprintResponse>(`${this.baseUrl}/sprints/${sprintId}`);
  }
  getSprintsByBoard(boardId: number):  Observable<SprintResponse[]> {
    return this.http.get<SprintResponse[]>(`${this.baseUrl}/sprints/boards/${boardId}`);
  }
 updateSprint(
  boardId: number,
  sprintId: number,
  name: string
): Observable<SprintResponse> {
  return this.http.put<SprintResponse>(
    `${this.baseUrl}/boards/${boardId}/sprints/${sprintId}`,
    { name }
  );
}

  deleteSprint(sprintId: number): Observable<void> {
    return this.http.delete<void>(`${this.baseUrl}/sprint/delete/${sprintId}`);
  }
}