export interface TaskResponse {
  id: number;
  key?: string;              // NEW — Jira-style display key, e.g. "INA-4141"
  parentId?: number;
  title: string;
  description?: string;
  status: string;
  priority: string;
  type: string;
  dueDate?: string;  
  assignedTo?: number;
  assignedToName?: string;
  createdBy?: number;
  createdByName?: string;
  createdAt?: string;
  updatedAt?: string;
  children?: TaskResponse[];

  // ===================== BOARD / BACKLOG FIELDS (NEW) =====================
  boardId?: number;
  sprintId?: number;
  storyPoints?: number;
  version?: string;
  labels?: string;           // comma-separated, e.g. "Integrated Copilot,AI drafts review flow"
}

export interface CreateTaskRequest {
  title: string;
  description?: string;
  priority: string;
  status: string;
  type: string;
  parentId?: number | null;
  dueDate?: string | null;

  // ===================== BOARD / BACKLOG FIELDS (NEW) =====================
  boardId?: number | null;
  storyPoints?: number | null;
  version?: string | null;
  labels?: string | null;
}
