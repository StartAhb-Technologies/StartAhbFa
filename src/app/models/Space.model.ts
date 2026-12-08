// export interface SpaceMember {
//   id: number;
//   initials: string;
//   color: string;   // avatar background color, e.g. "#2563eb"
// }

// export interface SpaceResponse {
//   id: number;
//   name: string;
//   description: string;
//   icon: string;           // single letter shown in the colored square, e.g. "E"
//   color: string;           // background color of the icon square
//   projectCount: number;
//   memberCount: number;     // total member count (may exceed members.length)
//   members: SpaceMember[];  // subset to render as avatars (backend caps this, e.g. first 4)
//   createdBy?: number;
//   createdAt?: string;
// }

// export interface CreateSpaceRequest {
//   name: string;
//   description?: string;
//   icon?: string;   // optional — component derives one from the name if omitted
//   color?: string;  // optional — component picks one from a fixed palette if omitted
// }
export interface SpaceMember {
  id: number;
  initials: string;
  color: string;   // avatar background color, e.g. "#2563eb"
}

export interface SpaceResponse {
  id: number;
  name: string;
  description: string;
  icon: string;
  color: string;
  projectCount: number;   // now a real count from the backend, not demo data
  count: number;    // total members in the space
  createdBy?: number;
  updatedName?: string;
  updatedDescription?: string;
  createdAt?: string;
}

export interface CreateSpaceRequest {
  name: string;
  description?: string;
  updatedName?: string;
  updatedDescription?: string;
  icon?: string;
  color?: string;
}

// ===================== Assignees (NEW) =====================

export interface SpaceMemberResponse {
  userId: number;
  firstName?: string;
  lastName?: string;
  email?: string;
  role: string;        // "OWNER" | "MEMBER"
  joinedAt?: string;
}

export interface AddSpaceMemberRequest {
  userId: number;
  role: string;        // "OWNER" | "MEMBER"
}
export interface CreatedSprintRequest {
  spaceName : string;
  name: string;
  boardId: number;
}
export interface SprintResponse {
  id: number;
  spaceName: string;
  boardId: number;
  name: string;
  createdAt?: string;
  updatedAt?: string;
}