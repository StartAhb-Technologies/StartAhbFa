import { Injectable, OnDestroy } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Client, IMessage, StompSubscription } from '@stomp/stompjs';
// eslint-disable-next-line @typescript-eslint/no-var-requires
import SockJS from 'sockjs-client/dist/sockjs';
import { BehaviorSubject, fromEvent, merge, Observable, Subject } from 'rxjs';
import { debounceTime, tap } from 'rxjs/operators';
import { environment } from 'src/environments/environment';
import { TokenService } from 'src/app/core/services/tokenservice/token.service';

/* ------------------------- Presence & typing ------------------------- */

export type PresenceStatus = 'AVAILABLE' | 'BUSY' | 'DO_NOT_DISTURB' | 'BE_RIGHT_BACK' | 'AWAY' | 'OFFLINE';

/** One entry in the chat contact list (GET /api/chat/users) - read from the Auth users table. */
export interface ChatDirectoryUser {
  id: number;
  username: string;
}

export interface PresenceEvent {
  userId: number;
  status: PresenceStatus;
}

export interface TypingEvent {
  chatRoomId?: number;
  receiverId?: number;
  senderId: number;
  typing: boolean;
}

const IDLE_THRESHOLD_MS = 5 * 60 * 1000; // 5 minutes
const TYPING_STOP_DELAY_MS = 3000;

export function presenceLabel(status: PresenceStatus): string {
  switch (status) {
    case 'AVAILABLE': return 'Available';
    case 'BUSY': return 'Busy';
    case 'DO_NOT_DISTURB': return 'Do not disturb';
    case 'BE_RIGHT_BACK': return 'Be right back';
    case 'AWAY': return 'Away';
    case 'OFFLINE': default: return 'Offline';
  }
}

export function presenceCssClass(status: PresenceStatus): string {
  switch (status) {
    case 'AVAILABLE': return 'available';
    case 'BUSY': return 'busy';
    case 'DO_NOT_DISTURB': return 'dnd';
    case 'BE_RIGHT_BACK': return 'brb';
    case 'AWAY': return 'away';
    case 'OFFLINE': default: return 'offline';
  }
}

/* ===================================================================== */

export interface SendMessageDTO {
  receiverId?: number;
  chatRoomId?: number;
  message: string;
}

export type MessageStatus = 'SENT' | 'DELIVERED' | 'READ';

export interface ChatMessageResponseDTO {
  id: number;
  chatRoomId: number;
  senderId: number;
  message: string;
  status: MessageStatus;
  createdAt: string;
  /** TEXT or SYSTEM (group create/rename/join/leave notices). */
  type?: 'TEXT' | 'SYSTEM';
}

export interface ChatMemberResponseDTO {
  userId: number;
  role: 'ADMIN' | 'MEMBER';
  joinedAt: string;
}

export interface ChatRoomResponseDTO {
  id: number;
  type: 'DIRECT' | 'GROUP';
  name: string | null;
  createdAt: string;
  members: ChatMemberResponseDTO[];
  lastMessage: ChatMessageResponseDTO | null;
}

export interface CreateGroupDTO {
  name: string;
  memberIds: number[];
}

export interface RenameGroupDTO {
  name: string;
}

export interface AddMembersDTO {
  userIds: number[];
}

@Injectable({ providedIn: 'root' })
export class ChatService implements OnDestroy {

  private readonly apiUrl = `${environment.baseUrl}/api/chat`;
  private readonly wsUrl = `${environment.baseUrl}/ws-chat`;

  private client: Client | null = null;
  private roomSubs = new Map<number, StompSubscription>();
  private roomTypingSubs = new Map<number, StompSubscription>();
  /** Group rooms we want live updates for. Kept separately from roomSubs so a room requested
   *  before the socket is connected is subscribed as soon as it connects (not silently lost). */
  private desiredRooms = new Set<number>();
  private directSub: StompSubscription | null = null;
  private statusSub: StompSubscription | null = null;
  private roomsSub: StompSubscription | null = null;
  private presenceSub: StompSubscription | null = null;
  private directTypingSub: StompSubscription | null = null;
  private snapshotSub: StompSubscription | null = null;

  private readonly connected$ = new BehaviorSubject<boolean>(false);
  private readonly incomingMessage$ = new Subject<ChatMessageResponseDTO>();
  private readonly statusUpdate$ = new Subject<ChatMessageResponseDTO>();
  private readonly roomUpdate$ = new Subject<ChatRoomResponseDTO>();
  private readonly presenceEvent$ = new Subject<PresenceEvent>();
  /** Full "who is online right now" map (userId -> status), sent by the server once per (re)connect. */
  private readonly presenceSnapshot$ = new Subject<Record<string, PresenceStatus>>();
  private readonly typingEvent$ = new Subject<TypingEvent>();

  private myStatus: PresenceStatus = 'AVAILABLE';
  private awayIsAutomatic = false;
  private idleTimer: ReturnType<typeof setTimeout> | null = null;
  private idleWatcherStarted = false;
  private readonly typingStopTimers = new Map<string, ReturnType<typeof setTimeout>>();

  constructor(private http: HttpClient, private tokenService: TokenService) {}

  getMyRooms(): Observable<ChatRoomResponseDTO[]> {
    return this.http.get<ChatRoomResponseDTO[]>(`${this.apiUrl}/my-rooms`);
  }

  getMessages(chatRoomId: number): Observable<ChatMessageResponseDTO[]> {
    return this.http.get<ChatMessageResponseDTO[]>(`${this.apiUrl}/${chatRoomId}`);
  }

  sendMessage(dto: SendMessageDTO): Observable<ChatMessageResponseDTO> {
    return this.http.post<ChatMessageResponseDTO>(`${this.apiUrl}/send`, dto);
  }

  markDelivered(messageId: number): Observable<string> {
    return this.http.put(`${this.apiUrl}/delivered/${messageId}`, {}, { responseType: 'text' });
  }

  markRead(messageId: number): Observable<string> {
    return this.http.put(`${this.apiUrl}/read/${messageId}`, {}, { responseType: 'text' });
  }

  createGroup(dto: CreateGroupDTO): Observable<ChatRoomResponseDTO> {
    return this.http.post<ChatRoomResponseDTO>(`${this.apiUrl}/groups`, dto);
  }

  renameGroup(roomId: number, dto: RenameGroupDTO): Observable<ChatRoomResponseDTO> {
    return this.http.put<ChatRoomResponseDTO>(`${this.apiUrl}/groups/${roomId}`, dto);
  }

  addMembers(roomId: number, dto: AddMembersDTO): Observable<ChatRoomResponseDTO> {
    return this.http.post<ChatRoomResponseDTO>(`${this.apiUrl}/groups/${roomId}/members`, dto);
  }

  removeMember(roomId: number, userId: number): Observable<ChatRoomResponseDTO> {
    return this.http.delete<ChatRoomResponseDTO>(`${this.apiUrl}/groups/${roomId}/members/${userId}`);
  }

  leaveGroup(roomId: number): Observable<string> {
    return this.http.post(`${this.apiUrl}/groups/${roomId}/leave`, {}, { responseType: 'text' });
  }

  getOnlineUsers(): Observable<number[]> {
    return this.http.get<number[]>(`${this.apiUrl}/online-users`);
  }

  /**
   * Chat contact list (id + signup username) for every user, read by the chat
   * service straight from the Auth users table. Works for every role.
   */
  getChatUsers(): Observable<ChatDirectoryUser[]> {
    return this.http.get<ChatDirectoryUser[]>(`${this.apiUrl}/users`);
  }

  getPresenceSnapshot(): Observable<Record<number, PresenceStatus>> {
    return this.http.get<Record<number, PresenceStatus>>(`${this.apiUrl}/presence`);
  }

  get isConnected$(): Observable<boolean> {
    return this.connected$.asObservable();
  }

  get messages$(): Observable<ChatMessageResponseDTO> {
    return this.incomingMessage$.asObservable();
  }

  get statusUpdates$(): Observable<ChatMessageResponseDTO> {
    return this.statusUpdate$.asObservable();
  }

  get roomUpdates$(): Observable<ChatRoomResponseDTO> {
    return this.roomUpdate$.asObservable();
  }

  get presence$(): Observable<PresenceEvent> {
    return this.presenceEvent$.asObservable();
  }

  get presenceSnapshotStream$(): Observable<Record<string, PresenceStatus>> {
    return this.presenceSnapshot$.asObservable();
  }

  get typing$(): Observable<TypingEvent> {
    return this.typingEvent$.asObservable();
  }

  connect(): void {
    if (this.client?.active) {
      return;
    }

    const token = this.tokenService.getAccessToken() ?? '';

    this.client = new Client({
      webSocketFactory: () => new SockJS(`${this.wsUrl}?token=${encodeURIComponent(token)}`, null, { transports: ['websocket'] }),
      reconnectDelay: 3000,
      heartbeatIncoming: 10000,
      heartbeatOutgoing: 10000,
      onConnect: () => {
        this.connected$.next(true);

        this.directSub = this.client!.subscribe('/user/queue/messages', (frame: IMessage) => {
          this.incomingMessage$.next(JSON.parse(frame.body));
        });

        this.statusSub = this.client!.subscribe('/user/queue/status', (frame: IMessage) => {
          this.statusUpdate$.next(JSON.parse(frame.body));
        });

        this.roomsSub = this.client!.subscribe('/user/queue/rooms', (frame: IMessage) => {
          this.roomUpdate$.next(JSON.parse(frame.body));
        });

        this.presenceSub = this.client!.subscribe('/topic/presence', (frame: IMessage) => {
          this.presenceEvent$.next(JSON.parse(frame.body));
        });

        this.directTypingSub = this.client!.subscribe('/user/queue/typing', (frame: IMessage) => {
          this.typingEvent$.next(JSON.parse(frame.body));
        });

        // Ask the server who is online right now (one-shot reply sent straight to this client),
        // so users who were already online before we connected show the right status.
        this.snapshotSub?.unsubscribe();
        this.snapshotSub = this.client!.subscribe('/app/presence-snapshot', (frame: IMessage) => {
          this.presenceSnapshot$.next(JSON.parse(frame.body));
          this.snapshotSub?.unsubscribe();
        });

        // The server resets us to AVAILABLE on every (re)connect; re-send a manually chosen status.
        if (this.myStatus !== 'AVAILABLE') {
          this.client!.publish({
            destination: '/app/presence',
            body: JSON.stringify({ status: this.myStatus }),
          });
        }

        this.startIdleWatcher();

        // Old subscription objects died with the old connection. Attach every room we want
        // to listen to - including rooms requested before the socket was up.
        this.roomSubs.clear();
        this.roomTypingSubs.clear();
        [...this.desiredRooms].forEach((roomId) => this.attachRoomSubscriptions(roomId));
      },
      onStompError: (frame) => {
        console.error('STOMP protocol error:', frame.headers['message'], frame.body);
      },
      onWebSocketClose: () => {
        this.connected$.next(false);
      },
    });

    this.client.activate();
  }

  /** Starts listening to a group room (messages + typing). Safe to call before the socket is connected. */
  subscribeToRoom(roomId: number): void {
    this.desiredRooms.add(roomId);
    if (!this.client?.connected) {
      return; // onConnect attaches it as soon as the socket is up
    }
    this.attachRoomSubscriptions(roomId);
  }

  private attachRoomSubscriptions(roomId: number): void {
    if (!this.client || this.roomSubs.has(roomId)) {
      return;
    }
    try {
      const sub = this.client.subscribe(`/topic/room.${roomId}`, (frame: IMessage) => {
        this.incomingMessage$.next(JSON.parse(frame.body));
      });
      this.roomSubs.set(roomId, sub);

      const typingSub = this.client.subscribe(`/topic/room.${roomId}.typing`, (frame: IMessage) => {
        this.typingEvent$.next(JSON.parse(frame.body));
      });
      this.roomTypingSubs.set(roomId, typingSub);
    } catch (err) {
      console.warn('Could not subscribe to room', roomId, err);
    }
  }

  unsubscribeFromRoom(roomId: number): void {
    this.desiredRooms.delete(roomId);
    try {
      this.roomSubs.get(roomId)?.unsubscribe();
      this.roomTypingSubs.get(roomId)?.unsubscribe();
    } catch {
      /* socket already closed - the subscription died with it */
    }
    this.roomSubs.delete(roomId);
    this.roomTypingSubs.delete(roomId);
  }

  /** Keeps live subscriptions in step with the group rooms the user is still in (drops left/removed ones). */
  syncGroupRooms(roomIds: number[]): void {
    const keep = new Set(roomIds);
    [...this.desiredRooms].filter((id) => !keep.has(id)).forEach((id) => this.unsubscribeFromRoom(id));
    roomIds.forEach((id) => this.subscribeToRoom(id));
  }

  notifyTyping(target: { chatRoomId?: number; receiverId?: number }): void {
    if (!this.client?.active) {
      return;
    }
    const key = target.chatRoomId != null ? `room:${target.chatRoomId}` : `user:${target.receiverId}`;

    if (!this.typingStopTimers.has(key)) {
      this.publishTyping(target, true);
    }
    const existing = this.typingStopTimers.get(key);
    if (existing) {
      clearTimeout(existing);
    }
    this.typingStopTimers.set(
      key,
      setTimeout(() => {
        this.typingStopTimers.delete(key);
        this.publishTyping(target, false);
      }, TYPING_STOP_DELAY_MS),
    );
  }

  /** Tell the others we stopped typing right away (e.g. after sending) instead of waiting for the idle timeout. */
  stopTyping(target: { chatRoomId?: number; receiverId?: number }): void {
    const key = target.chatRoomId != null ? `room:${target.chatRoomId}` : `user:${target.receiverId}`;
    const pending = this.typingStopTimers.get(key);
    if (pending) {
      clearTimeout(pending);
      this.typingStopTimers.delete(key);
      this.publishTyping(target, false);
    }
  }

  private publishTyping(target: { chatRoomId?: number; receiverId?: number }, typing: boolean): void {
    if (!this.client?.active) {
      return;
    }
    this.client.publish({
      destination: '/app/typing',
      body: JSON.stringify({ ...target, typing }),
    });
  }

  getMyStatus(): PresenceStatus {
    return this.myStatus;
  }

  setPresence(status: PresenceStatus, isManual = true): void {
    if (!this.client?.active || this.myStatus === status) {
      return;
    }
    this.myStatus = status;
    this.awayIsAutomatic = status === 'AWAY' && !isManual;
    this.client.publish({
      destination: '/app/presence',
      body: JSON.stringify({ status }),
    });
  }

  private startIdleWatcher(): void {
    if (this.idleWatcherStarted) {
      this.resetIdleTimer();
      return;
    }
    this.idleWatcherStarted = true;

    merge(fromEvent(document, 'mousemove'), fromEvent(document, 'keydown'), fromEvent(document, 'click'))
      .pipe(
        tap(() => {
          if (this.myStatus === 'AWAY' && this.awayIsAutomatic) {
            this.setPresence('AVAILABLE', false);
          }
        }),
        debounceTime(1000),
      )
      .subscribe(() => this.resetIdleTimer());

    this.resetIdleTimer();
  }

  private resetIdleTimer(): void {
    if (this.idleTimer) {
      clearTimeout(this.idleTimer);
    }
    this.idleTimer = setTimeout(() => {
      if (this.myStatus === 'AVAILABLE') {
        this.setPresence('AWAY', false);
      }
    }, IDLE_THRESHOLD_MS);
  }

  disconnect(): void {
    this.roomSubs.forEach((sub) => sub.unsubscribe());
    this.roomSubs.clear();
    this.roomTypingSubs.forEach((sub) => sub.unsubscribe());
    this.roomTypingSubs.clear();
    this.desiredRooms.clear();
    this.directSub?.unsubscribe();
    this.statusSub?.unsubscribe();
    this.roomsSub?.unsubscribe();
    this.presenceSub?.unsubscribe();
    this.directTypingSub?.unsubscribe();
    this.snapshotSub?.unsubscribe();
    this.directSub = this.statusSub = this.roomsSub = this.presenceSub = this.directTypingSub = this.snapshotSub = null;
    this.typingStopTimers.forEach((t) => clearTimeout(t));
    this.typingStopTimers.clear();
    if (this.idleTimer) {
      clearTimeout(this.idleTimer);
      this.idleTimer = null;
    }
    this.myStatus = 'AVAILABLE';
    this.awayIsAutomatic = false;
    this.client?.deactivate();
    this.connected$.next(false);
  }

  ngOnDestroy(): void {
    this.disconnect();
  }
}