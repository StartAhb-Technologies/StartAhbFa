import { TaskResponse } from './Ticket.model';

export interface BoardResponse {
  id: number;
  name: string;
  keyPrefix: string;
  updatedName : string;
  updatedKeyPrefix : string;
  spaceId?: number;   // NEW — which space this board belongs to
  createdBy?: number;
  createdAt?: string;
}

export interface CreateBoardRequest {
  name: string;
  keyPrefix: string;
  spaceId: number;    // NEW — mandatory now, matches the backend requirement
}

export type SprintStatus = 'FUTURE' | 'ACTIVE' | 'COMPLETED';

export interface SprintResponse {
  id: number;
  boardId: number;
  name: string;
  goal?: string;
  startDate?: string;
  endDate?: string;
  status: SprintStatus;
}

export interface CreateSprintRequest {
  name: string;
  goal?: string;
  startDate?: string | null;
  endDate?: string | null;
}

export interface StatusSummary {
  toDo: number;
  inProgress: number;
  done: number;
}

export interface SprintGroup {
  sprintId: number;
  name: string;
  goal?: string;
  startDate?: string;
  endDate?: string;
  status: SprintStatus;
  statusSummary: StatusSummary;
  tasks: TaskResponse[];
}

export interface BacklogGroup {
  tasks: TaskResponse[];
}

export interface BacklogResponse {
  board: BoardResponse;
  sprints: SprintGroup[];
  backlog: BacklogGroup;
}

export interface MoveToSprintRequest {
  sprintId: number | null;
}

export interface UpdateStoryPointsRequest {
  storyPoints: number | null;
}
// export interface SprintResponse {
//   id: number;
//   name: string;
//   title?: string;
// }

// export interface BoardResponse {
//   id: number;
//   name: string;
//   keyPrefix?: string;
// }