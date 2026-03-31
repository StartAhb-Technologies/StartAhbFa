// export interface TaskResponse {
//   id: number;
//   parentId?: number;
//   title: string;
//   description: string;
//   status: 'TO_DO' | 'IN_PROGRESS' | 'IN_REVIEW' | 'CLOSED';
//   priority: 'LOW' | 'MEDIUM' | 'HIGH' | 'CRITICAL';
//   type: 'TICKET' | 'SUBTASK';
//   assignedTo: number;
//   createdBy: number;
//   createdAt: string;
//   updatedAt: string;
//   assignee?: string; // Optional field for assignee's name or avatar URL
// }

// export interface CreateTaskRequest {
//   title: string;
//   description: string;
//   priority: 'LOW' | 'MEDIUM' | 'HIGH' | 'CRITICAL';
//   status: 'TO_DO' | 'IN_PROGRESS' | 'IN_REVIEW' | 'COMPLETE';
//   type: 'TICKET' | 'SUBTASK';
//   parentId?: number;
// }

export interface TaskResponse {
  id: number;
  parentId?: number;
  title: string;
  description?: string;
  status: string;
  priority: string;
  type: string;
  assignedTo?: number;
  assignedToName?: string;
  createdBy?: number;
  createdByName?: string;
  createdAt?: string;
  updatedAt?: string;
  children?: TaskResponse[];
}

export interface CreateTaskRequest {
  title: string;
  description?: string;
  priority: string;
  status: string;
  type: string;
  parentId?: number | null;
}