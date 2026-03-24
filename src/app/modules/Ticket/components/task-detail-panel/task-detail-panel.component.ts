import {
  Component,
  Input,
  Output,
  EventEmitter,
  OnInit,
  OnChanges,
  SimpleChanges
} from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { TicketService } from 'src/app/core/services/Ticket/ticket.service';
import { TaskResponse, CreateTaskRequest } from 'src/app/models/Ticket.model';
import { co } from '@fullcalendar/core/internal-common';

export interface MessageItem {
  id: number;
  taskId: number;
  message: string;
  senderId: number;
  createdAt: string;
  senderName?: string;
  senderInitials?: string;
}

@Component({
  selector: 'app-task-detail-panel',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './task-detail-panel.component.html',
  styleUrls: ['./task-detail-panel.component.scss']
})
export class TaskDetailPanelComponent implements OnInit, OnChanges {

  /** Pass the task to open. Set to null to close the panel. */
  @Input() task: TaskResponse | null = null;

  /** Emits when the panel should be closed */
  @Output() closed = new EventEmitter<void>();

  /** Emits when a task field is updated so parent can refresh */
  @Output() taskUpdated = new EventEmitter<TaskResponse>();

  messages: MessageItem[] = [];
  newMessage = '';
  isSendingMessage = false;
  isLoadingMessages = false;

  statusOptions = ['TO_DO', 'IN_PROGRESS', 'IN_REVIEW', 'COMPLETE'];
  priorityOptions = ['LOW', 'MEDIUM', 'HIGH', 'CRITICAL'];

  activeTab: 'activity' | 'subtasks' = 'activity';

  subtasks: TaskResponse[] = [];
  isLoadingSubtasks = false;

  // For inline status/priority editing
  isEditingStatus = false;
  isEditingPriority = false;

  constructor(private ticketService: TicketService) {}

  ngOnInit(): void {
    if (this.task) {
      this.loadMessages();
      this.loadSubtasks();
    }
  }

  ngOnChanges(changes: SimpleChanges): void {
    if (changes['task'] && this.task) {
      this.messages = [];
      this.subtasks = [];
      this.newMessage = '';
      this.isEditingStatus = false;
      this.isEditingPriority = false;
      this.loadMessages();
      this.loadSubtasks();
    }
  }

  close() {
    this.closed.emit();
  }

  loadMessages() {
    if (!this.task) return;
    this.isLoadingMessages = true;

    this.ticketService.getMessages(this.task.id).subscribe({
      next: (data: MessageItem[]) => {
        this.messages = data.map(m => ({
          ...m,
          senderInitials: this.getInitials(m.senderName || `User ${m.senderId}`)
        }));
        this.isLoadingMessages = false;
      },
      error: () => {
        this.isLoadingMessages = false;
      }
    });
  }

  loadSubtasks() {
    if (!this.task) return;
    this.isLoadingSubtasks = true;

    this.ticketService.getChildTasks(this.task.id).subscribe({
      next: (data: TaskResponse[]) => {
        this.subtasks = data;
        this.isLoadingSubtasks = false;
      },
      error: () => {
        this.isLoadingSubtasks = false;
      }
    });
  }

  sendMessage() {
    console.log('Attempting to send message:', this.newMessage);
    if (!this.newMessage.trim() || !this.task) return;
    this.isSendingMessage = true;

    console.log('Calling ticketService.addMessage with:', {
      taskId: this.task.id,
      message: this.newMessage.trim()
    });
    this.ticketService.addMessage(this.task.id, this.newMessage.trim()).subscribe({
      next: (msg: MessageItem) => {
        this.messages.push({
          ...msg,
          senderInitials: this.getInitials(msg.senderName || `User ${msg.senderId}`)
        });
        console.log('Message sent and added to list:', msg);
        this.newMessage = '';
        this.isSendingMessage = false;
        console.log('Current messages:', this.messages);
      },
      error: () => {
        this.isSendingMessage = false;
      }
    });
  }

  updateStatus(newStatus: string) {
    if (!this.task) return;
    this.ticketService.updateTaskStatus(this.task.id, this.task.id, newStatus).subscribe({
      next: (updated: TaskResponse) => {
        this.task = updated;
        this.taskUpdated.emit(updated);
        this.isEditingStatus = false;
      }
    });
  }

  updatePriority(newPriority: string) {
    if (!this.task) return;
    // Only update locally if no API for priority update exists yet
    this.task = { ...this.task, priority: newPriority as any };
    this.taskUpdated.emit(this.task);
    this.isEditingPriority = false;
  }

  getStatusClass(status: string): string {
    const map: Record<string, string> = {
      'TO_DO': 'status-todo',
      'IN_PROGRESS': 'status-inprogress',
      'IN_REVIEW': 'status-inreview',
      'COMPLETE': 'status-complete'
    };
    return map[status] || 'status-todo';
  }

  getPriorityClass(priority: string): string {
    const map: Record<string, string> = {
      'LOW': 'priority-low',
      'MEDIUM': 'priority-medium',
      'HIGH': 'priority-high',
      'CRITICAL': 'priority-critical'
    };
    return map[priority] || 'priority-low';
  }

  getInitials(name: string): string {
    return name
      .split(' ')
      .map(n => n[0])
      .join('')
      .toUpperCase()
      .slice(0, 2);
  }

  formatDate(dateStr: string): string {
    if (!dateStr) return '';
    const date = new Date(dateStr);
    return date.toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  }

  onKeydown(event: KeyboardEvent) {
    if (event.key === 'Enter' && (event.ctrlKey || event.metaKey)) {
      this.sendMessage();
    }
  }

  onBackdropClick(event: MouseEvent) {
    if ((event.target as HTMLElement).classList.contains('panel-backdrop')) {
      this.close();
    }
  }
}