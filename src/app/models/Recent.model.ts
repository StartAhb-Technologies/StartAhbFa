/** Mirrors the backend RecentItemType enum. */
export type RecentItemType = 'BOARD' | 'SPACE' | 'TICKET';

/** Mirrors the backend RecentItemResponse DTO (data only, no icons or UI strings). */
export interface RecentItemResponse {
  recentId: number;
  itemId: number;
  itemType: RecentItemType;
  itemName: string;
  issueKey: string | null;
  issueSummary: string | null;
  spaceId: number | null;
  spaceName: string | null;
  boardId: number | null;
  lastAccessedAt: string; // ISO local date-time, e.g. 2026-10-05T16:14:00
}

/** Body for POST /ticket-tasks/recent. The user always comes from the JWT. */
export interface RecentItemRequest {
  itemType: RecentItemType;
  itemId: number;
}
