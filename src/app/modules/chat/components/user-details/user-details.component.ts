import { CommonModule } from '@angular/common';
import {
  Component,
  ElementRef,
  Input,
  ViewChild,
  OnChanges,
  SimpleChanges,
  Output,
  EventEmitter,
  OnInit,
  OnDestroy,
  ChangeDetectorRef,
} from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Subject, takeUntil } from 'rxjs';
import { ChatMessageResponseDTO, ChatService } from '../chat.service';
import { UserDto } from '../directmessages/directmessages.component';

export interface Message {
  id?: number;
  senderId: string;
  receiverId: string;
  content: string;
  timestamp: string;
  status?: string;
  isDateLabel?: boolean;
  displayDate?: string;
}

@Component({
  selector: 'app-user-details',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './user-details.component.html',
  styleUrls: ['./user-details.component.scss'],
})
export class UserDetailsComponent implements OnInit, OnChanges, OnDestroy {
  @ViewChild('chatContent') chatContentRef!: ElementRef;
  @ViewChild('messageArea') messageArea!: ElementRef;
  @ViewChild('messageInput') messageInputRef!: ElementRef;
  @ViewChild('chatWrapper') chatWrapper!: ElementRef;

  @Input() user: any; // Receiver (UserDto)
  @Input() loggedInUserId!: number; // Sender

  @Output() messageSent = new EventEmitter<Message>();

  messages: Message[] = [];
  newMessage: string = '';

  private destroy$ = new Subject<void>();
  private chatRoomId: number | null = null;

  private connected = false;
  loadingMessages = false;
  autoScrollEnabled = true;

  constructor(
    private chatService: ChatService,
    private cdRef: ChangeDetectorRef
  ) {}

  ngOnInit(): void {
    if (this.user && this.loggedInUserId) {
      this.loadMessages();
    }

    this.chatService.connect();

    this.chatService.isConnected$
      .pipe(takeUntil(this.destroy$))
      .subscribe((state) => (this.connected = state));

    // messages$ fires for 1:1 AND every subscribed group room — filter to
    // this open direct conversation only.
    this.chatService.messages$
      .pipe(takeUntil(this.destroy$))
      .subscribe((dto: ChatMessageResponseDTO) => {
        if (!this.user || dto.senderId !== Number(this.user.id)) return;

        this.chatRoomId = dto.chatRoomId;
        this.appendIncoming(dto);
        this.chatService.markRead(dto.id).pipe(takeUntil(this.destroy$)).subscribe();
      });

    this.chatService.statusUpdates$
      .pipe(takeUntil(this.destroy$))
      .subscribe((dto: ChatMessageResponseDTO) => {
        const target = this.messages.find((m) => m.id === dto.id);
        if (target) target.status = dto.status;
      });
  }

  ngAfterViewInit(): void {
    this.scrollToBottom();
  }

  ngOnChanges(changes: SimpleChanges): void {
    if (changes['user'] && this.user) {
      this.user.initials =
        (this.user.firstName?.[0] || '') + (this.user.lastName?.[0] || '');
      this.chatRoomId = null;
      this.loadMessages();
    }
  }

  ngOnDestroy(): void {
    this.destroy$.next();
    this.destroy$.complete();
  }

  private appendIncoming(dto: ChatMessageResponseDTO): void {
    this.pushWithDateLabel(this.toLocalMessage(dto));
    this.cdRef.detectChanges();
    if (this.autoScrollEnabled) {
      setTimeout(() => this.scrollToBottom(), 100);
    }
  }

  private toLocalMessage(dto: ChatMessageResponseDTO): Message {
    return {
      id: dto.id,
      senderId: dto.senderId.toString(),
      receiverId: this.loggedInUserId?.toString() ?? '',
      content: dto.message,
      timestamp: dto.createdAt,
      status: dto.status,
    };
  }

  private pushWithDateLabel(message: Message): void {
    const displayDate = this.getDisplayDate(message.timestamp);
    const lastDisplayDate = this.messages
      .filter((m) => m.isDateLabel)
      .slice(-1)[0]?.displayDate;
    if (lastDisplayDate !== displayDate) {
      this.messages.push({
        isDateLabel: true,
        content: '',
        senderId: '',
        receiverId: '',
        timestamp: '',
        displayDate,
      });
    }
    this.messages.push(message);
  }

  loadMessages(): void {
    if (!this.user || !this.loggedInUserId) return;
    this.loadingMessages = true;

    this.chatService.getMyRooms()
      .pipe(takeUntil(this.destroy$))
      .subscribe({
        next: (rooms) => {
          const otherUserId = Number(this.user.id);
          const room = rooms.find(
            (r) => r.type === 'DIRECT' && r.members.some((m) => m.userId === otherUserId)
          );

          if (!room) {
            this.chatRoomId = null;
            this.messages = [];
            this.loadingMessages = false;
            return;
          }

          this.chatRoomId = room.id;
          this.chatService.getMessages(room.id)
            .pipe(takeUntil(this.destroy$))
            .subscribe({
              next: (history) => {
                this.messages = [];
                let lastDate = '';
                history.forEach((dto) => {
                  const displayDate = this.getDisplayDate(dto.createdAt);
                  if (lastDate !== displayDate) {
                    this.messages.push({
                      isDateLabel: true,
                      content: '',
                      senderId: '',
                      receiverId: '',
                      timestamp: '',
                      displayDate,
                    });
                    lastDate = displayDate;
                  }
                  this.messages.push(this.toLocalMessage(dto));
                });

                history
                  .filter((dto) => dto.senderId === otherUserId && dto.status !== 'READ')
                  .forEach((dto) =>
                    this.chatService.markRead(dto.id).pipe(takeUntil(this.destroy$)).subscribe()
                  );

                this.loadingMessages = false;
                setTimeout(() => this.scrollToBottom(), 100);
              },
              error: (err) => {
                console.error('Failed to load chat history:', err);
                this.loadingMessages = false;
              },
            });
        },
        error: (err) => {
          console.error('Failed to load chat rooms:', err);
          this.loadingMessages = false;
        },
      });
  }

  sendMessage(): void {
    const trimmed = this.newMessage.trim();
    if (!trimmed || !this.user || !this.loggedInUserId) return;

    this.newMessage = '';

    this.chatService.sendMessage({ receiverId: Number(this.user.id), message: trimmed })
      .pipe(takeUntil(this.destroy$))
      .subscribe({
        next: (dto) => {
          this.chatRoomId = dto.chatRoomId;
          const localMessage = this.toLocalMessage(dto);
          this.pushWithDateLabel(localMessage);
          this.messageSent.emit(localMessage);
          this.cdRef.detectChanges();
          setTimeout(() => this.scrollToBottom(), 100);
        },
        error: (err) => {
          console.error('Failed to send message:', err);
          this.newMessage = trimmed;
        },
      });
  }

  scrollToBottom(): void {
    try {
      const el = this.chatContentRef?.nativeElement;
      if (el) el.scrollTop = el.scrollHeight;
    } catch (err) {
      console.warn('❌ Scroll error:', err);
    }
  }

  handleKeyPress(event: KeyboardEvent): void {
    if (event.key === 'Enter') {
      event.preventDefault();
      this.sendMessage();
    }
  }

  getDisplayDate(isoDate: string): string {
    const date = new Date(isoDate);
    const now = new Date();

    const isSameDay = date.toDateString() === now.toDateString();
    const yesterday = new Date(now);
    yesterday.setDate(now.getDate() - 1);
    const isYesterday = date.toDateString() === yesterday.toDateString();

    if (isSameDay) return 'Today';
    if (isYesterday) return 'Yesterday';

    const diff = now.getTime() - date.getTime();
    const daysDiff = diff / (1000 * 60 * 60 * 24);
    if (daysDiff < 7) {
      return date.toLocaleDateString('en-US', { weekday: 'long' });
    }

    return date.toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
      year: 'numeric',
    });
  }

  onScroll(event: Event): void {
    const target = event.target as HTMLElement;
    const isAtBottom =
      target.scrollHeight - target.scrollTop === target.clientHeight;
    this.autoScrollEnabled = isAtBottom;
  }

  getInitials(user: UserDto): string {
    return (
      (user.firstName?.charAt(0) || '') + (user.lastName?.charAt(0) || '')
    ).toUpperCase();
  }

  getAvatarColor(user: UserDto): string {
    const colors = ['#5A67D8', '#48BB78', '#ED8936', '#E53E3E', '#319795', '#805AD5'];
    const hash = (user.firstName + user.lastName)
      .split('')
      .reduce((acc, char) => acc + char.charCodeAt(0), 0);
    return colors[hash % colors.length];
  }
}