export type RecentItemType = 'BOARD' | 'SPACE' | 'TICKET';

export interface RecentItem {
  id: string;
  itemType: RecentItemType;
  title: string;
  issueKey?: string;
  summary?: string;
  spaceId?: number;
  spaceName?: string;
  lastAccessedAt: string;
  navigationUrl: string;
}

export interface RecentItemRequest {
  itemId: number;
  itemType: RecentItemType;
  spaceId?: number;
}

export interface RecentItemApiResponse {
  id: number;
  itemId: number;
  itemType: RecentItemType;
  title?: string;
  issueKey?: string;
  summary?: string;
  spaceId?: number;
  spaceName?: string;
  lastAccessedAt: string;
  navigationUrl?: string;
}