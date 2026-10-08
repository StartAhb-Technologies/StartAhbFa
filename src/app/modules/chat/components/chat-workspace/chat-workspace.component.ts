// import { Component, OnDestroy, OnInit } from '@angular/core';
// import { CommonModule } from '@angular/common';
// import { RouterOutlet } from '@angular/router';
// import { FormsModule } from '@angular/forms';
// import { Subject, takeUntil } from 'rxjs';

// import { AuthService } from 'src/app/core/services/authservice/auth.service';
// import {
//   ChatMessageResponseDTO,
//   ChatRoomResponseDTO,
//   ChatService,
// } from '../chat.service';

// /** View-model for one row in the sidebar chat list. */
// interface Chat {
//   id: number;              // chatRoomId
//   type: 'DIRECT' | 'GROUP';
//   name: string;
//   message: string;         // preview text for the last message
//   time: string;            // formatted HH:MM
//   otherUserId: number | null; // set for DIRECT rooms, used to re-open the room
// }

// /** View-model for one bubble in the open conversation. */
// interface Message {
//   id: number;
//   text: string;
//   sender: 'me' | 'other';
//   status: 'SENT' | 'DELIVERED' | 'READ';
//   time: string;
// }

// @Component({
//   selector: 'app-chat-workspace',
//   standalone: true,
//   imports: [CommonModule, RouterOutlet, FormsModule],
//   templateUrl: './chat-workspace.component.html',
//   styleUrl: './chat-workspace.component.scss',
// })
// export class ChatWorkspaceComponent implements OnInit, OnDestroy {

//   private readonly destroy$ = new Subject<void>();

//   constructor(
//     private chatService: ChatService,
//     private authService: AuthService,
//   ) {}

//   currentUserId: number | null = null;

//   sidebarCollapsed = false;
//   searchVisible = false;
//   moreMenuVisible = false;
//   favoritesExpanded = true;
//   searchText = '';
//   activeFilter: 'unread' | 'mentions' = 'unread';

//   selectedChat: Chat | null = null;
//   messageText = '';

//   chats: Chat[] = [];
//   messages: Message[] = [];

//   loadingRooms = false;
//   loadingMessages = false;
//   sendError: string | null = null;

//   // =====================================================
//   // LIFECYCLE
//   // =====================================================

//   ngOnInit(): void {
//     const rawId = this.authService.getUserId();
//     this.currentUserId = rawId ? Number(rawId) : null;

//     this.chatService.connect();
//     this.loadRooms();
//     this.listenForLiveUpdates();
//   }

//   ngOnDestroy(): void {
//     this.destroy$.next();
//     this.destroy$.complete();
//     this.chatService.disconnect();
//   }

//   // =====================================================
//   // LOAD ROOM LIST (sidebar)
//   // =====================================================

//   loadRooms(): void {
//     this.loadingRooms = true;
//     this.chatService.getMyRooms().subscribe({
//       next: (rooms) => {
//         this.chats = rooms.map((r) => this.toChatVM(r));
//         // Group rooms need a live subscription per room to receive messages.
//         rooms
//           .filter((r) => r.type === 'GROUP')
//           .forEach((r) => this.chatService.subscribeToRoom(r.id));
//         this.loadingRooms = false;
//       },
//       error: (err) => {
//         console.error('Failed to load chat rooms:', err);
//         this.loadingRooms = false;
//       },
//     });
//   }

//   private toChatVM(room: ChatRoomResponseDTO): Chat {
//     const other = room.type === 'DIRECT'
//       ? room.members.find((m) => m.userId !== this.currentUserId) ?? null
//       : null;

//     return {
//       id: room.id,
//       type: room.type,
//       // Backend doesn't return display names — wire this to your user/profile
//       // service if you want real names instead of "User #id" for DMs.
//       name: room.type === 'GROUP' ? (room.name ?? 'Group') : `User #${other?.userId ?? '?'}`,
//       message: room.lastMessage?.message ?? '',
//       time: room.lastMessage ? this.formatTime(room.lastMessage.createdAt) : '',
//       otherUserId: other?.userId ?? null,
//     };
//   }

//   // =====================================================
//   // FILTERED CHATS
//   // =====================================================

//   get filteredChats(): Chat[] {
//     const search = this.searchText.trim().toLowerCase();
//     if (!search) {
//       return this.chats;
//     }
//     return this.chats.filter(
//       (chat) =>
//         chat.name.toLowerCase().includes(search) ||
//         chat.message.toLowerCase().includes(search),
//     );
//   }

//   // =====================================================
//   // SELECT CHAT — loads history + attaches live updates
//   // =====================================================

//   selectChat(chat: Chat): void {
//     this.selectedChat = chat;
//     this.messages = [];
//     this.loadingMessages = true;

//     if (chat.type === 'GROUP') {
//       this.chatService.subscribeToRoom(chat.id);
//     }

//     this.chatService.getMessages(chat.id).subscribe({
//       next: (history) => {
//         this.messages = history.map((m) => this.toMessageVM(m));
//         this.loadingMessages = false;
//         this.markIncomingAsRead(history);
//       },
//       error: (err) => {
//         console.error('Failed to load messages for room', chat.id, err);
//         this.loadingMessages = false;
//       },
//     });
//   }

//   private markIncomingAsRead(history: ChatMessageResponseDTO[]): void {
//     history
//       .filter((m) => m.senderId !== this.currentUserId && m.status !== 'READ')
//       .forEach((m) => this.chatService.markRead(m.id).subscribe());
//   }

//   // =====================================================
//   // SEND MESSAGE
//   // =====================================================

//   sendMessage(): void {
//     const text = this.messageText.trim();
//     if (!text || !this.selectedChat) {
//       return;
//     }

//     this.sendError = null;

//     // Brand-new direct chat with no room yet (see startDirectChat()) —
//     // the very first send has to go by receiverId so the backend creates it.
//     if (this.selectedChat.id === -1 && this.selectedChat.otherUserId !== null) {
//       this.sendFirstDirectMessage(this.selectedChat.otherUserId, text);
//       return;
//     }

//     const dto = { chatRoomId: this.selectedChat.id, message: text };

//     this.chatService.sendMessage(dto).subscribe({
//       next: (saved) => {
//         // Optimistic append for the sender. Group rooms will also echo this
//         // message back over /topic/room.{id}; onIncomingMessage() below
//         // de-dupes by message id so it won't be shown twice.
//         this.messages.push(this.toMessageVM(saved));
//         this.updateChatPreview(saved);
//         this.messageText = '';
//       },
//       error: (err) => {
//         console.error('Failed to send message:', err);
//         this.sendError = 'Message failed to send. Please try again.';
//       },
//     });
//   }

//   /** Starts (or reopens) a 1:1 chat with another user by id — wire to a "new message" action. */
//   startDirectChat(otherUserId: number, displayName: string): void {
//     const existing = this.chats.find((c) => c.type === 'DIRECT' && c.otherUserId === otherUserId);
//     if (existing) {
//       this.selectChat(existing);
//       return;
//     }
//     // No room yet: sending the first message auto-creates it server-side.
//     this.selectedChat = {
//       id: -1, // placeholder until the first sendMessage() response gives the real room id
//       type: 'DIRECT',
//       name: displayName,
//       message: '',
//       time: '',
//       otherUserId,
//     };
//     this.messages = [];
//   }

//   private sendFirstDirectMessage(otherUserId: number, text: string): void {
//     this.chatService.sendMessage({ receiverId: otherUserId, message: text }).subscribe({
//       next: (saved) => {
//         this.messages.push(this.toMessageVM(saved));
//         this.loadRooms(); // pick up the freshly created room with its real id
//         this.messageText = '';
//       },
//       error: (err) => {
//         console.error('Failed to start direct chat:', err);
//         this.sendError = 'Message failed to send. Please try again.';
//       },
//     });
//   }

//   // =====================================================
//   // LIVE UPDATES (STOMP)
//   // =====================================================

//   private listenForLiveUpdates(): void {
//     this.chatService.messages$
//       .pipe(takeUntil(this.destroy$))
//       .subscribe((msg) => this.onIncomingMessage(msg));

//     this.chatService.statusUpdates$
//       .pipe(takeUntil(this.destroy$))
//       .subscribe((msg) => this.onStatusUpdate(msg));

//     this.chatService.roomUpdates$
//       .pipe(takeUntil(this.destroy$))
//       .subscribe(() => this.loadRooms());
//   }

//   private onIncomingMessage(msg: ChatMessageResponseDTO): void {
//     this.updateChatPreview(msg);

//     const isOpenRoom = this.selectedChat?.id === msg.chatRoomId;
//     if (!isOpenRoom) {
//       return;
//     }

//     const alreadyShown = this.messages.some((m) => m.id === msg.id);
//     if (alreadyShown) {
//       return;
//     }

//     this.messages.push(this.toMessageVM(msg));

//     if (msg.senderId !== this.currentUserId) {
//       this.chatService.markDelivered(msg.id).subscribe();
//       this.chatService.markRead(msg.id).subscribe();
//     }
//   }

//   private onStatusUpdate(msg: ChatMessageResponseDTO): void {
//     const target = this.messages.find((m) => m.id === msg.id);
//     if (target) {
//       target.status = msg.status;
//     }
//   }

//   private updateChatPreview(msg: ChatMessageResponseDTO): void {
//     const chat = this.chats.find((c) => c.id === msg.chatRoomId);
//     if (chat) {
//       chat.message = msg.message;
//       chat.time = this.formatTime(msg.createdAt);
//     }
//   }

//   // =====================================================
//   // VIEW HELPERS
//   // =====================================================

//   private toMessageVM(dto: ChatMessageResponseDTO): Message {
//     return {
//       id: dto.id,
//       text: dto.message,
//       sender: dto.senderId === this.currentUserId ? 'me' : 'other',
//       status: dto.status,
//       time: this.formatTime(dto.createdAt),
//     };
//   }

//   private formatTime(iso: string): string {
//     try {
//       return new Date(iso).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
//     } catch {
//       return '';
//     }
//   }

//   toggleSearch(): void {
//     this.searchVisible = !this.searchVisible;
//     if (!this.searchVisible) {
//       this.searchText = '';
//     }
//   }

//   toggleMoreMenu(): void {
//     this.moreMenuVisible = !this.moreMenuVisible;
//   }

//   toggleFavorites(): void {
//     this.favoritesExpanded = !this.favoritesExpanded;
//   }

//   setFilter(filter: 'unread' | 'mentions'): void {
//     this.activeFilter = filter;
//   }

//   selectModule(module: string): void {
//     console.log('Selected module:', module);
//   }

//   getInitials(name: string): string {
//     const words = name.trim().split(' ');
//     if (words.length === 1) {
//       return words[0].substring(0, 2).toUpperCase();
//     }
//     return (words[0][0] + words[words.length - 1][0]).toUpperCase();
//   }
// }

import { Component, OnDestroy, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterOutlet } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { Subject, catchError, of, takeUntil } from 'rxjs';

import { AuthService } from 'src/app/core/services/authservice/auth.service';
import { User } from 'src/app/models/user.model';
import {
  ChatDirectoryUser,
  ChatMessageResponseDTO,
  ChatRoomResponseDTO,
  ChatService,
  CreateGroupDTO,
  AddMembersDTO,
  RenameGroupDTO,
  PresenceEvent,
  PresenceStatus,
  TypingEvent,
  presenceCssClass,
  presenceLabel,
} from '../chat.service';

/** View-model for one row in the sidebar chat list. */
interface Chat {
  id: number;              // chatRoomId
  type: 'DIRECT' | 'GROUP';
  name: string;
  message: string;         // preview text for the last message
  time: string;            // formatted HH:MM
  otherUserId: number | null; // set for DIRECT rooms, used to re-open the room
  memberIds: number[];     // GROUP: every current member's id — used by "Add participant" to exclude them
}

/** View-model for one bubble in the open conversation. */
interface Message {
  id: number;
  text: string;
  sender: 'me' | 'other';
  status: 'SENT' | 'DELIVERED' | 'READ';
  time: string;
  dateKey: string; // YYYY-MM-DD, used to decide when to show a day divider
  isSystem: boolean; // group create/rename/join/leave notices — rendered as a centered line, not a bubble
}

@Component({
  selector: 'app-chat-workspace',
  standalone: true,
  imports: [CommonModule, RouterOutlet, FormsModule],
  templateUrl: './chat-workspace.component.html',
  styleUrl: './chat-workspace.component.scss',
})
export class ChatWorkspaceComponent implements OnInit, OnDestroy {

  private readonly destroy$ = new Subject<void>();

  constructor(
    private chatService: ChatService,
    private authService: AuthService,
  ) {}

  //currentUserId: number | null = null;

  currentUserId: number | null = null;
private presencePollTimer: ReturnType<typeof setInterval> | null = null;

  /** userId -> signup username (incl. me), loaded once from GET /api/chat/users. */
  private userNames = new Map<number, string>();

  /* --------------------------- New-chat contact picker --------------------------- */
  allUsers: User[] = [];
  contactPickerOpen = false;
  contactSearchText = '';

  /* --------------------------- New-group picker (sidebar "+") --------------------------- */
  groupPickerOpen = false;
  groupPickerSearchText = '';
  groupNameText = '';
  groupSelectedUserIds = new Set<number>();
  groupCreateError: string | null = null;
  creatingGroup = false;

  /* --------------------------- Add participant (existing group) --------------------------- */
  addMemberPickerOpen = false;
  addMemberSearchText = '';
  addMemberSelectedUserIds = new Set<number>();
  addMemberError: string | null = null;
  addingMembers = false;

  /* --------------------------- "More" menu: rename / leave group --------------------------- */
  moreMenuOpen = false;
  renamingGroup = false;
  renameGroupText = '';
  groupActionError: string | null = null;

  /* --------------------------- Favorites (stored locally for now) --------------------------- */
  private static readonly FAVORITES_STORAGE_KEY = 'chat-favorite-keys';
  private favoriteKeys = new Set<string>();
  chatsExpanded = true;

  sidebarCollapsed = false;
  searchVisible = false;
  moreMenuVisible = false;
  favoritesExpanded = true;
  searchText = '';
  activeFilter: 'unread' | 'mentions' = 'unread';

  selectedChat: Chat | null = null;
  messageText = '';

  chats: Chat[] = [];
  messages: Message[] = [];

  loadingRooms = false;
  loadingMessages = false;
  sendError: string | null = null;

  /** userId -> presence status, for status dots in the sidebar + conversation header. */
  presenceByUser = new Map<number, PresenceStatus>();
  /** True while the other party (or anyone, for a group) is typing in the currently open chat. */
  isOtherPartyTyping = false;
  private typingResetTimer: ReturnType<typeof setTimeout> | null = null;

  // =====================================================
  // LIFECYCLE
  // =====================================================

  ngOnInit(): void {
    const rawId = this.authService.getUserId();
    this.currentUserId = rawId ? Number(rawId) : null;

    this.chatService.connect();
    this.loadFavorites();
    this.loadUserNames();
    this.loadPresenceSnapshot();
    this.listenForLiveUpdates();

     this.presencePollTimer = setInterval(() => this.loadPresenceSnapshot(), 20000);
  }

  private loadFavorites(): void {
    try {
      const raw = localStorage.getItem(ChatWorkspaceComponent.FAVORITES_STORAGE_KEY);
      const keys: string[] = raw ? JSON.parse(raw) : [];
      this.favoriteKeys = new Set(keys);
    } catch {
      this.favoriteKeys = new Set();
    }
  }

  private saveFavorites(): void {
    localStorage.setItem(
      ChatWorkspaceComponent.FAVORITES_STORAGE_KEY,
      JSON.stringify([...this.favoriteKeys]),
    );
  }

  private chatKey(chat: Chat): string {
    return chat.type === 'GROUP' ? `group:${chat.id}` : `direct:${chat.otherUserId}`;
  }

  isFavorite(chat: Chat): boolean {
    return this.favoriteKeys.has(this.chatKey(chat));
  }

  /** Toggles a chat's favorite/star state. Stops the click from also selecting the chat (they share the same row). */
  toggleFavorite(chat: Chat, event: MouseEvent): void {
    event.stopPropagation();
    const key = this.chatKey(chat);
    if (this.favoriteKeys.has(key)) {
      this.favoriteKeys.delete(key);
    } else {
      this.favoriteKeys.add(key);
    }
    this.saveFavorites();
  }

  toggleChats(): void {
    this.chatsExpanded = !this.chatsExpanded;
  }

  /* --------------------------- New-chat contact picker --------------------------- */

  toggleContactPicker(): void {
    this.contactPickerOpen = !this.contactPickerOpen;
    if (this.contactPickerOpen) {
      this.contactSearchText = '';
    }
  }

  closeContactPicker(): void {
    this.contactPickerOpen = false;
  }

  get filteredContacts(): User[] {
    const search = this.contactSearchText.trim().toLowerCase();
    if (!search) {
      return this.allUsers;
    }
    return this.allUsers.filter((u) => u.username.toLowerCase().includes(search));
  }

  /** Opens (or creates) a DM with the picked contact and closes the picker. */
  startNewChat(user: User): void {
    this.startDirectChat(user.id, user.username);
    this.contactPickerOpen = false;
  }

  /* --------------------------- New-group picker --------------------------- */

  toggleGroupPicker(): void {
    this.groupPickerOpen = !this.groupPickerOpen;
    if (this.groupPickerOpen) {
      this.groupPickerSearchText = '';
      this.groupNameText = '';
      this.groupSelectedUserIds = new Set<number>();
      this.groupCreateError = null;
    }
  }

  closeGroupPicker(): void {
    this.groupPickerOpen = false;
  }

  get filteredGroupContacts(): User[] {
    const search = this.groupPickerSearchText.trim().toLowerCase();
    if (!search) {
      return this.allUsers;
    }
    return this.allUsers.filter((u) => u.username.toLowerCase().includes(search));
  }

  isGroupMemberSelected(userId: number): boolean {
    return this.groupSelectedUserIds.has(userId);
  }

  toggleGroupMemberSelection(userId: number): void {
    if (this.groupSelectedUserIds.has(userId)) {
      this.groupSelectedUserIds.delete(userId);
    } else {
      this.groupSelectedUserIds.add(userId);
    }
  }

  /** Creates the group, selects it, and closes the picker. Needs a name and at least one other member. */
  createGroup(): void {
    const name = this.groupNameText.trim();
    if (!name) {
      this.groupCreateError = 'Give the group a name.';
      return;
    }
    if (this.groupSelectedUserIds.size === 0) {
      this.groupCreateError = 'Pick at least one person to add.';
      return;
    }

    const dto: CreateGroupDTO = { name, memberIds: Array.from(this.groupSelectedUserIds) };
    this.creatingGroup = true;
    this.groupCreateError = null;

    this.chatService.createGroup(dto).subscribe({
      next: (room) => {
        this.creatingGroup = false;
        this.groupPickerOpen = false;
        const chat = this.toChatVM(room);
        // Put the new room straight into the list so it's there even before the next loadRooms().
        this.chats = [chat, ...this.chats.filter((c) => c.id !== chat.id)];
        this.selectChat(chat);
      },
      error: (err) => {
        this.creatingGroup = false;
        this.groupCreateError = err?.error?.message ?? 'Could not create the group. Try again.';
      },
    });
  }

  /* --------------------------- Add participant (existing group) --------------------------- */

  toggleAddMemberPicker(): void {
    this.addMemberPickerOpen = !this.addMemberPickerOpen;
    if (this.addMemberPickerOpen) {
      this.addMemberSearchText = '';
      this.addMemberSelectedUserIds = new Set<number>();
      this.addMemberError = null;
    }
  }

  closeAddMemberPicker(): void {
    this.addMemberPickerOpen = false;
  }

  /** Directory users who aren't already in the currently open group. */
  get addableContacts(): User[] {
    const existing = new Set(this.selectedChat?.memberIds ?? []);
    const search = this.addMemberSearchText.trim().toLowerCase();
    return this.allUsers
      .filter((u) => !existing.has(u.id))
      .filter((u) => !search || u.username.toLowerCase().includes(search));
  }

  isAddMemberSelected(userId: number): boolean {
    return this.addMemberSelectedUserIds.has(userId);
  }

  toggleAddMemberSelection(userId: number): void {
    if (this.addMemberSelectedUserIds.has(userId)) {
      this.addMemberSelectedUserIds.delete(userId);
    } else {
      this.addMemberSelectedUserIds.add(userId);
    }
  }

  addSelectedMembers(): void {
    const roomId = this.selectedChat?.id;
    if (roomId == null || roomId < 0 || this.addMemberSelectedUserIds.size === 0) {
      return;
    }
    const dto: AddMembersDTO = { userIds: Array.from(this.addMemberSelectedUserIds) };
    this.addingMembers = true;
    this.addMemberError = null;

    this.chatService.addMembers(roomId, dto).subscribe({
      next: (room) => {
        this.addingMembers = false;
        this.addMemberPickerOpen = false;
        this.applyUpdatedRoom(room);
      },
      error: (err) => {
        this.addingMembers = false;
        this.addMemberError = err?.error?.message ?? 'Could not add members. Try again.';
      },
    });
  }

  /* --------------------------- "More" menu: rename / leave --------------------------- */

  toggleGroupMenu(): void {
    this.moreMenuOpen = !this.moreMenuOpen;
    if (this.moreMenuOpen) {
      this.groupActionError = null;
    }
  }

  closeGroupMenu(): void {
    this.moreMenuOpen = false;
    this.renamingGroup = false;
  }

  startRenameGroup(): void {
    this.renamingGroup = true;
    this.renameGroupText = this.selectedChat?.name ?? '';
    this.groupActionError = null;
  }

  confirmRenameGroup(): void {
    const roomId = this.selectedChat?.id;
    const name = this.renameGroupText.trim();
    if (roomId == null || roomId < 0 || !name) {
      return;
    }
    const dto: RenameGroupDTO = { name };
    this.chatService.renameGroup(roomId, dto).subscribe({
      next: (room) => {
        this.renamingGroup = false;
        this.moreMenuOpen = false;
        this.applyUpdatedRoom(room);
      },
      error: (err) => {
        this.groupActionError = err?.error?.message ?? 'Could not rename the group. Try again.';
      },
    });
  }

  leaveGroup(): void {
    const roomId = this.selectedChat?.id;
    if (roomId == null || roomId < 0) {
      return;
    }
    if (!confirm(`Leave "${this.selectedChat?.name}"? You'll need to be re-added to come back.`)) {
      return;
    }
    this.chatService.leaveGroup(roomId).subscribe({
      next: () => {
        this.moreMenuOpen = false;
        this.chats = this.chats.filter((c) => c.id !== roomId);
        this.selectedChat = null;
        this.messages = [];
      },
      error: (err) => {
        this.groupActionError = err?.error?.message ?? 'Could not leave the group. Try again.';
      },
    });
  }

  /** After rename/add-members, refresh the room's row and the open header without a full reload. */
  private applyUpdatedRoom(room: ChatRoomResponseDTO): void {
    const chat = this.toChatVM(room);
    this.chats = this.chats.map((c) => (c.id === chat.id ? chat : c));
    if (this.selectedChat?.id === chat.id) {
      this.selectedChat = chat;
    }
  }

  /**
   * Loads every user's signup username from the chat service
   * (GET /api/chat/users -> Auth users table). The map includes me (so the
   * self-chat shows my real name); the contact list excludes me.
   */
  private loadUserNames(): void {
    this.chatService
      .getChatUsers()
      .pipe(catchError(() => of([] as ChatDirectoryUser[])))
      .subscribe((users) => {
        users.forEach((u) => this.userNames.set(u.id, u.username));
        this.allUsers = users
          .filter((u) => u.id !== this.currentUserId)
          .map((u) => ({ id: u.id, username: u.username, email: '', roles: [] } as User));
        this.loadRooms(); // rebuild chat list now that names are available
      });
  }

  private loadPresenceSnapshot(): void {
    this.chatService.getPresenceSnapshot().subscribe({
      next: (snapshot) => this.applyPresenceSnapshot(snapshot),
      error: (err) => console.error('Failed to load presence snapshot:', err),
    });
  }

  /**
   * The snapshot is the full truth: anyone missing from it is OFFLINE, so replace the map
   * instead of only adding to it (otherwise a missed OFFLINE event leaves someone "online" forever).
   */
  private applyPresenceSnapshot(snapshot: Record<string, PresenceStatus> | null | undefined): void {
    this.presenceByUser = new Map(
      Object.entries(snapshot ?? {}).map(
        ([userId, status]) => [Number(userId), status] as [number, PresenceStatus],
      ),
    );
  }

  /**
   * Status for a given user, defaulting to OFFLINE if we have no info yet.
   *
   * For ourselves, this reads ChatService.getMyStatus() instead of the
   * presenceByUser map. That map is only filled by the /api/chat/presence
   * snapshot and by /topic/presence broadcasts, and our own initial
   * AVAILABLE broadcast can be sent by the server before this client has
   * finished subscribing to that topic, so it's easy to end up with no entry
   * for ourselves (shown as a permanent, non-updating "Offline"). getMyStatus()
   * is the same in-memory value the status menu (chat-sidebar) sets, so it's
   * always accurate and updates the instant you pick a different status.
   */
  getPresence(userId: number | null): PresenceStatus {
    if (userId == null) {
      return 'OFFLINE';
    }
    if (userId === this.currentUserId) {
      return this.chatService.getMyStatus();
    }
    return this.presenceByUser.get(userId) ?? 'OFFLINE';
  }

  /** CSS modifier class ('available' | 'busy' | 'dnd' | 'brb' | 'away' | 'offline') for the dot on a given user. */
  presenceClass(userId: number | null): string {
    return presenceCssClass(this.getPresence(userId));
  }

  /** Human-readable label ('Available', 'Do not disturb', ...) for a given user. */
  presenceText(userId: number | null): string {
    return presenceLabel(this.getPresence(userId));
  }

  get isSelfChat(): boolean {
  return this.selectedChat?.type === 'DIRECT'
    && this.selectedChat?.otherUserId != null
    && this.selectedChat.otherUserId === this.currentUserId;
 }

  get isGroupChat(): boolean {
    return this.selectedChat?.type === 'GROUP';
  }

    ngOnDestroy(): void {
    this.destroy$.next();
    this.destroy$.complete();
    if (this.typingResetTimer) {
      clearTimeout(this.typingResetTimer);
    }
    if (this.presencePollTimer) {
      clearInterval(this.presencePollTimer);
    }
    // Socket is now owned by LayoutComponent (stays connected on every page so you show as online);
    // do NOT disconnect here, or leaving the chat page would take you offline.
  }

  // =====================================================
  // LOAD ROOM LIST (sidebar)
  // =====================================================

  loadRooms(): void {
    this.loadingRooms = true;
    this.chatService.getMyRooms().subscribe({
      next: (rooms) => {
        this.chats = rooms.map((r) => this.toChatVM(r));
        // Group rooms need a live subscription per room to receive messages.
        rooms
          .filter((r) => r.type === 'GROUP')
          .forEach((r) => this.chatService.subscribeToRoom(r.id));
        this.loadingRooms = false;
      },
      error: (err) => {
        console.error('Failed to load chat rooms:', err);
        this.loadingRooms = false;
      },
    });
  }

    private toChatVM(room: ChatRoomResponseDTO): Chat {
    const other = room.type === 'DIRECT'
      ? room.members.find((m) => m.userId !== this.currentUserId) ?? null
      : null;

    // A DIRECT room with no "other" member is a self-chat (see ChatService.findOrCreateDirectRoom
    // on the backend) — its only member is the current user themselves.
    const isSelfChat = room.type === 'DIRECT' && other === null;
    const resolvedOtherUserId = isSelfChat ? this.currentUserId : (other?.userId ?? null);

    return {
      id: room.id,
      type: room.type,
      name: room.type === 'GROUP'
        ? (room.name ?? 'Group')
        : isSelfChat
          ? `${this.displayNameFor(this.currentUserId)} (you)`
          : this.displayNameFor(resolvedOtherUserId),
      message: room.lastMessage?.message ?? '',
      time: room.lastMessage ? this.formatTime(room.lastMessage.createdAt) : '',
      otherUserId: resolvedOtherUserId,
      memberIds: room.members.map((m) => m.userId),
    };
  }

  /** Signup username from GET /api/chat/users; "User #id" only if the list failed to load. */
  private displayNameFor(userId: number | null): string {
    if (userId == null) {
      return 'Unknown user';
    }
    return this.userNames.get(userId) ?? `User #${userId}`;
  }

  // =====================================================
  // FILTERED CHATS
  // =====================================================

    /**
   * Teams-style merged list: every real chat room you have, PLUS a synthetic
   * placeholder row for every other directory user you haven't started a
   * conversation with yet (clicking one behaves exactly like startDirectChat —
   * the real room is created on the first message you send), PLUS a
   * guaranteed "chat with yourself" entry pinned first.
   */
  private get displayChats(): Chat[] {
    const realByOtherUserId = new Map<number, Chat>();
    const groupsAndOther: Chat[] = [];
    let selfChat: Chat | null = null;

    for (const chat of this.chats) {
      if (chat.type === 'DIRECT' && chat.otherUserId === this.currentUserId) {
        selfChat = chat; // the real self-chat room, once it's been created server-side
      } else if (chat.type === 'DIRECT' && chat.otherUserId != null) {
        realByOtherUserId.set(chat.otherUserId, chat);
      } else {
        groupsAndOther.push(chat);
      }
    }

    if (!selfChat && this.currentUserId != null) {
      selfChat = {
        id: -this.currentUserId,
        type: 'DIRECT',
        name: `${this.displayNameFor(this.currentUserId)} (you)`,
        message: '',
        time: '',
        otherUserId: this.currentUserId,
        memberIds: [this.currentUserId],
      };
    }

    const directoryPlaceholders: Chat[] = this.allUsers
      .filter((u) => !realByOtherUserId.has(u.id))
      .map((u) => ({
        id: -u.id,
        type: 'DIRECT' as const,
        name: u.username,
        message: '',
        time: '',
        otherUserId: u.id,
        memberIds: [] as number[],
      }));

    const rest = [...realByOtherUserId.values(), ...directoryPlaceholders, ...groupsAndOther]
      .sort((a, b) => a.name.localeCompare(b.name));

    return selfChat ? [selfChat, ...rest] : rest;
  }

  get filteredChats(): Chat[] {
    const search = this.searchText.trim().toLowerCase();
    if (!search) {
      return this.displayChats;
    }
    return this.displayChats.filter(
      (chat) =>
        chat.name.toLowerCase().includes(search) ||
        chat.message.toLowerCase().includes(search),
    );
  }

  get favoriteChats(): Chat[] {
    return this.filteredChats.filter((c) => this.isFavorite(c));
  }

  get otherChats(): Chat[] {
    return this.filteredChats.filter((c) => !this.isFavorite(c));
  }

  /**
   * trackBy for the sidebar *ngFor loops. displayChats() is a getter that
   * rebuilds the self-chat entry and every not-yet-messaged directory row as
   * brand-new objects on every call (it's called multiple times per change
   * detection pass, via favoriteChats/otherChats -> filteredChats). Without
   * this, Angular's default identity tracking sees "new" objects each time
   * and tears down + rebuilds those DOM rows, which shows up as a visible
   * flicker — most noticeable on the self-chat row, since it's synthetic
   * (negative id) until you've actually sent yourself a message, and
   * clicking any row triggers exactly this kind of change-detection pass.
   * The chat id itself is stable even though the wrapping object isn't, so
   * tracking by id keeps the existing DOM nodes and stops the flicker.
   */
  trackByChatId(_index: number, chat: Chat): number {
    return chat.id;
  }

  // =====================================================
  // SELECT CHAT — loads history + attaches live updates
  // =====================================================

    selectChat(chat: Chat): void {
    this.selectedChat = chat;
    this.messages = [];
    this.loadingMessages = false;
    this.isOtherPartyTyping = false;
    if (this.typingResetTimer) {
      clearTimeout(this.typingResetTimer);
      this.typingResetTimer = null;
    }

    // Synthetic directory row (never messaged yet, including a not-yet-created
    // self-chat) — no room exists server-side, so there's nothing to fetch.
    // The room gets created on the first sendMessage() (see sendFirstDirectMessage).
    if (chat.id < 0) {
      return;
    }

    this.loadingMessages = true;

    if (chat.type === 'GROUP') {
      this.chatService.subscribeToRoom(chat.id);
    }

    this.chatService.getMessages(chat.id).subscribe({
      next: (history) => {
        this.messages = history.map((m) => this.toMessageVM(m));
        this.loadingMessages = false;
        this.markIncomingAsRead(history);
      },
      error: (err) => {
        console.error('Failed to load messages for room', chat.id, err);
        this.loadingMessages = false;
      },
    });
  }

  private markIncomingAsRead(history: ChatMessageResponseDTO[]): void {
    history
      .filter((m) => m.senderId !== this.currentUserId && m.status !== 'READ')
      .forEach((m) => this.chatService.markRead(m.id).subscribe());
  }

  // =====================================================
  // SEND MESSAGE
  // =====================================================

  sendMessage(): void {
    const text = this.messageText.trim();
    if (!text || !this.selectedChat) {
      return;
    }

    this.sendError = null;

        // Brand-new direct chat with no room yet (see startDirectChat()) —
    // the very first send has to go by receiverId so the backend creates it.
    if (this.selectedChat.id < 0 && this.selectedChat.otherUserId !== null) {
      this.sendFirstDirectMessage(this.selectedChat.otherUserId, text);
      return;
    }

    const dto = { chatRoomId: this.selectedChat.id, message: text };

    this.chatService.sendMessage(dto).subscribe({
      next: (saved) => {
        // Optimistic append for the sender. Group rooms will also echo this
        // message back over /topic/room.{id}; onIncomingMessage() below
        // de-dupes by message id so it won't be shown twice.
        this.messages.push(this.toMessageVM(saved));
        this.updateChatPreview(saved);
        this.messageText = '';
      },
      error: (err) => {
        console.error('Failed to send message:', err);
        this.sendError = 'Message failed to send. Please try again.';
      },
    });
  }

  /** Starts (or reopens) a 1:1 chat with another user by id — wire to a "new message" action. */
  startDirectChat(otherUserId: number, displayName: string): void {
    const existing = this.chats.find((c) => c.type === 'DIRECT' && c.otherUserId === otherUserId);
    if (existing) {
      this.selectChat(existing);
      return;
    }
        // No room yet: sending the first message auto-creates it server-side.
    // Each un-started user gets their own negative id (-userId) so multiple
    // placeholder rows (including the self-chat) never collide with each
    // other or with a real room's positive id.
    this.selectedChat = {
      id: -otherUserId,
      type: 'DIRECT',
      name: displayName,
      message: '',
      time: '',
      otherUserId,
      memberIds: [],
    };
    this.messages = [];
  }

  private sendFirstDirectMessage(otherUserId: number, text: string): void {
    this.chatService.sendMessage({ receiverId: otherUserId, message: text }).subscribe({
      next: (saved) => {
        this.messages.push(this.toMessageVM(saved));
        this.loadRooms(); // pick up the freshly created room with its real id
        this.messageText = '';
      },
      error: (err) => {
        console.error('Failed to start direct chat:', err);
        this.sendError = 'Message failed to send. Please try again.';
      },
    });
  }

  // =====================================================
  // LIVE UPDATES (STOMP)
  // =====================================================

  private listenForLiveUpdates(): void {
    this.chatService.messages$
      .pipe(takeUntil(this.destroy$))
      .subscribe((msg) => this.onIncomingMessage(msg));

    this.chatService.statusUpdates$
      .pipe(takeUntil(this.destroy$))
      .subscribe((msg) => this.onStatusUpdate(msg));

    this.chatService.roomUpdates$
      .pipe(takeUntil(this.destroy$))
      .subscribe(() => this.loadRooms());

    this.chatService.presence$
      .pipe(takeUntil(this.destroy$))
      .subscribe((evt) => this.onPresenceChange(evt));

    // Full presence map sent over the socket on connect: shows users who were already online
    this.chatService.presenceSnapshotStream$
      .pipe(takeUntil(this.destroy$))
      .subscribe((snap) => this.applyPresenceSnapshot(snap));

    this.chatService.typing$
      .pipe(takeUntil(this.destroy$))
      .subscribe((evt) => this.onTypingEvent(evt));
  }

  private onPresenceChange(evt: PresenceEvent): void {
    this.presenceByUser.set(evt.userId, evt.status);
  }

  private onTypingEvent(evt: TypingEvent): void {
    const isForOpenChat =
      !!this.selectedChat &&
      ((evt.chatRoomId != null && evt.chatRoomId === this.selectedChat.id) ||
        (evt.receiverId != null && evt.senderId === this.selectedChat.otherUserId));

    if (!isForOpenChat) {
      return;
    }

    this.isOtherPartyTyping = evt.typing;

    if (this.typingResetTimer) {
      clearTimeout(this.typingResetTimer);
      this.typingResetTimer = null;
    }
    if (evt.typing) {
      // Safety net in case a "stopped typing" event is ever dropped — clear after a few seconds regardless.
      this.typingResetTimer = setTimeout(() => (this.isOtherPartyTyping = false), 5000);
    }
  }

  /** Wire this to (keyup) on the message input, alongside [(ngModel)]="messageText". */
  onMessageInput(): void {
    if (!this.selectedChat) {
      return;
    }
    if (this.selectedChat.type === 'GROUP') {
      this.chatService.notifyTyping({ chatRoomId: this.selectedChat.id });
    } else if (this.selectedChat.otherUserId != null) {
      this.chatService.notifyTyping({ receiverId: this.selectedChat.otherUserId });
    }
  }

  private onIncomingMessage(msg: ChatMessageResponseDTO): void {
    this.updateChatPreview(msg);

    const isOpenRoom = this.selectedChat?.id === msg.chatRoomId;
    if (!isOpenRoom) {
      return;
    }

    const alreadyShown = this.messages.some((m) => m.id === msg.id);
    if (alreadyShown) {
      return;
    }

    this.messages.push(this.toMessageVM(msg));

    if (msg.senderId !== this.currentUserId) {
      this.chatService.markDelivered(msg.id).subscribe();
      this.chatService.markRead(msg.id).subscribe();
    }
  }

  private onStatusUpdate(msg: ChatMessageResponseDTO): void {
    const target = this.messages.find((m) => m.id === msg.id);
    if (target) {
      target.status = msg.status;
    }
  }

  private updateChatPreview(msg: ChatMessageResponseDTO): void {
    const chat = this.chats.find((c) => c.id === msg.chatRoomId);
    if (chat) {
      chat.message = msg.message;
      chat.time = this.formatTime(msg.createdAt);
    }
  }

  // =====================================================
  // VIEW HELPERS
  // =====================================================

  private toMessageVM(dto: ChatMessageResponseDTO): Message {
    return {
      id: dto.id,
      text: dto.message,
      sender: dto.senderId === this.currentUserId ? 'me' : 'other',
      status: dto.status,
      time: this.formatTime(dto.createdAt),
      isSystem: dto.type === 'SYSTEM',
      dateKey: this.toDateKey(dto.createdAt),
    };
  }

  private toDateKey(iso: string): string {
    try {
      return new Date(iso).toISOString().slice(0, 10); // YYYY-MM-DD
    } catch {
      return '';
    }
  }

  /** True when this message starts a new day compared to the one before it — show a divider above it. */
  isNewDay(index: number): boolean {
    if (index === 0) {
      return true;
    }
    return this.messages[index].dateKey !== this.messages[index - 1].dateKey;
  }

  /** "Today" / "Yesterday" / e.g. "14 Sep 2026" for the day-divider label. */
  dateLabel(dateKey: string): string {
    if (!dateKey) {
      return '';
    }
    const today = new Date();
    const todayKey = today.toISOString().slice(0, 10);
    const yesterday = new Date(today);
    yesterday.setDate(yesterday.getDate() - 1);
    const yesterdayKey = yesterday.toISOString().slice(0, 10);

    if (dateKey === todayKey) return 'Today';
    if (dateKey === yesterdayKey) return 'Yesterday';

    return new Date(dateKey).toLocaleDateString([], { day: 'numeric', month: 'short', year: 'numeric' });
  }

  private formatTime(iso: string): string {
    try {
      return new Date(iso).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
    } catch {
      return '';
    }
  }

  toggleSearch(): void {
    this.searchVisible = !this.searchVisible;
    if (!this.searchVisible) {
      this.searchText = '';
    }
  }

  toggleMoreMenu(): void {
    this.moreMenuVisible = !this.moreMenuVisible;
  }

  toggleFavorites(): void {
    this.favoritesExpanded = !this.favoritesExpanded;
  }

  setFilter(filter: 'unread' | 'mentions'): void {
    this.activeFilter = filter;
  }

  selectModule(module: string): void {
    console.log('Selected module:', module);
  }

  getInitials(name: string): string {
    // "Aradhya12 (you)" -> "Aradhya12", so the "(you)" tag never leaks into the avatar.
    const words = name.replace(/\(you\)/i, '').trim().split(/\s+/).filter(Boolean);
    if (words.length === 0) {
      return '?';
    }
    if (words.length === 1) {
      return words[0].substring(0, 2).toUpperCase();
    }
    return (words[0][0] + words[words.length - 1][0]).toUpperCase();
  }
}