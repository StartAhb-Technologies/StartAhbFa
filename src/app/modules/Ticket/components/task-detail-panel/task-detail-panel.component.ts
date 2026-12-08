import {
  Component,
  Input,
  Output,
  EventEmitter,
  OnInit,
  OnChanges,
  SimpleChanges,
  AfterViewInit,
  ViewChild,
  ElementRef
} from '@angular/core';

import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';

import { QuillStorageService } from 'src/app/core/services/Ticket/quill-storage.service';
import { TaskResponse } from 'src/app/models/Ticket.model';

import Quill from 'quill';

import {
  MessageItem,
  TicketService,
  UserListItem
} from 'src/app/core/services/Ticket/ticket.service';

import {
  StarredService,
  StarredItemResponse
} from 'src/app/services/starred.service';


export interface UserItem {
  id: number;
  name: string;
  role: string;
  initials: string;
}


@Component({
  selector: 'app-task-detail-panel',
  standalone: true,
  imports: [
    CommonModule,
    FormsModule
  ],
  templateUrl: './task-detail-panel.component.html',
  styleUrls: ['./task-detail-panel.component.scss']
})
export class TaskDetailPanelComponent
  implements OnInit, OnChanges, AfterViewInit {


  // ============================================================
  // INPUT / OUTPUT
  // ============================================================

  @Input() task: TaskResponse | null = null;

  @Output() closed =
    new EventEmitter<void>();

  @Output() taskUpdated =
    new EventEmitter<TaskResponse>();


  // ============================================================
  // ⭐ STARRED
  // ============================================================

  isStarred: boolean = false;

  isStarLoading: boolean = false;


  // ============================================================
  // DESCRIPTION / QUILL
  // ============================================================

  @ViewChild('descEditorContainer')
  descEditorContainer!: ElementRef;

  private quill!: Quill;

  isEditingDescription: boolean = false;

  isSavingDescription: boolean = false;

  isDescExpanded: boolean = false;

  descriptionHtml: string = '';


  // ============================================================
  // MESSAGES
  // ============================================================

  messages: MessageItem[] = [];

  newMessage: string = '';

  isSendingMessage: boolean = false;

  isLoadingMessages: boolean = false;


  // ============================================================
  // STATUS
  // ============================================================

  statusOptions: string[] = [
    'TO_DO',
    'IN_PROGRESS',
    'IN_REVIEW',
    'COMPLETE'
  ];

  isEditingStatus: boolean = false;

  isUpdatingStatus: boolean = false;


  // ============================================================
  // SUBTASKS
  // ============================================================

  subtasks: TaskResponse[] = [];

  isLoadingSubtasks: boolean = false;

  selectedSubtask: TaskResponse | null = null;

  // Resolves the sprint name safely from the task payload
  getSprintDisplayName(): string {
    if (!this.task) {
      return '';
    }

    const t = this.task as any;

    // 1. Direct sprint name property
    if (t.sprintName) {
      return t.sprintName;
    }

    // 2. Sprint object format (sprint: { name: '...', sprintName: '...' })
    if (t.sprint && typeof t.sprint === 'object') {
      return t.sprint.name || t.sprint.sprintName || `Sprint ${t.sprint.id || t.sprint.sprintId}`;
    }

    // 3. Direct string ga sprint unte
    if (typeof t.sprint === 'string') {
      return t.sprint;
    }

    // 4. Sprint ID unte
    if (t.sprintId) {
      return `Sprint ${t.sprintId}`;
    }

    return '';
  }

  // ============================================================
  // USERS / ASSIGNEE
  // ============================================================
  users: UserItem[] = [];

  isEditingAssignee: boolean = false;

  isLoadingUsers: boolean = false;

  isAssigning: boolean = false;


  // ============================================================
  // CONSTRUCTOR
  // ============================================================

  constructor(
    private ticketService: TicketService,
    private quillStorage: QuillStorageService,
    private router: Router,
    private starredService: StarredService
  ) {}


  // ============================================================
  // LIFECYCLE
  // ============================================================

  ngOnInit(): void {

    if (this.task) {
      this.init();
    }

  }


  ngOnChanges(
    changes: SimpleChanges
  ): void {

    if (
      changes['task'] &&
      this.task
    ) {

      this.reset();

      this.init();

    }

  }


  ngAfterViewInit(): void {}


  // ============================================================
  // INIT / RESET
  // ============================================================

  private reset(): void {

    this.messages = [];

    this.subtasks = [];

    this.newMessage = '';

    this.isEditingStatus = false;

    this.isEditingDescription = false;

    this.isEditingAssignee = false;

    this.isDescExpanded = false;

    this.descriptionHtml = '';

    this.selectedSubtask = null;

    this.quill = null!;


    // Reset star state

    this.isStarred = false;

    this.isStarLoading = false;

  }


  private init(): void {

    this.loadMessages();

    this.loadSubtasks();

    this.loadDescription();

    this.loadUsers();

    this.loadStarStatus();

  }


  // ============================================================
  // ⭐ LOAD STAR STATUS
  // ============================================================

  loadStarStatus(): void {

    if (!this.task?.id) {
      return;
    }


    this.starredService
      .getStarredItems()
      .subscribe({

        next: (
          items: StarredItemResponse[]
        ) => {

          this.isStarred =
            items.some(
              item =>
                item.taskId ===
                this.task?.id
            );

          console.log(
            'Current task star status:',
            this.isStarred
          );

        },

        error: (error: any) => {

          console.error(
            'Error loading star status:',
            error
          );

          this.isStarred = false;

        }

      });

  }


  // ============================================================
// ⭐ TOGGLE STAR
// ============================================================

toggleStar(): void {

  // Task lekapothe return
  if (!this.task?.id) {
    console.warn('No task selected');
    return;
  }

  // Already API call running ayithe return
  if (this.isStarLoading) {
    return;
  }

  const taskId = this.task.id;

  this.isStarLoading = true;


  // ============================================================
  // ⭐ REMOVE STAR
  // ============================================================

  if (this.isStarred) {

    console.log(
      'Removing star for task:',
      taskId
    );

    this.starredService
      .removeStar(taskId)
      .subscribe({

        next: (response) => {

          console.log(
            'Star removed successfully:',
            response
          );

          this.isStarred = false;

          this.isStarLoading = false;

        },

        error: (error) => {

          console.error(
            'Error removing star:',
            error
          );

          this.isStarLoading = false;

        }

      });

    return;
  }


  // ============================================================
  // ⭐ ADD STAR
  // ============================================================

  console.log(
    'Adding star for task:',
    taskId
  );

  this.starredService
    .addStar(taskId)
    .subscribe({

      next: (response: StarredItemResponse) => {

        console.log(
          'Star added successfully:',
          response
        );

        // ⭐ Change icon to filled star
        this.isStarred = true;

        this.isStarLoading = false;

      },

      error: (error) => {

        console.error(
          'Error adding star:',
          error
        );

        this.isStarLoading = false;

      }

    });

}

  // ============================================================
  // DESCRIPTION
  // ============================================================

  private initQuill(): void {

    if (this.quill) {
      return;
    }

    if (!this.descEditorContainer) {
      return;
    }


    this.quill =
      new Quill(
        this.descEditorContainer.nativeElement,
        {
          theme: 'snow',

          placeholder:
            'Add a description...',

          modules: {

            toolbar: [

              [
                'bold',
                'italic',
                'underline',
                'strike'
              ],

              [
                { list: 'ordered' },
                { list: 'bullet' }
              ],

              [
                'blockquote',
                'code-block'
              ],

              ['link'],

              ['clean']

            ]

          }

        }
      );

  }


  async loadDescription(): Promise<void> {

    if (!this.task) {
      return;
    }


    const stored: any =
      await this.quillStorage.load(
        this.task.id
      );


    if (stored?.description) {

      const tempQuill =
        new Quill(
          document.createElement('div')
        );


      tempQuill.setContents(
        stored.description
      );


      this.descriptionHtml =
        tempQuill.root.innerHTML;

    }

    else {

      this.descriptionHtml = '';

    }

  }


  async startEditingDescription(): Promise<void> {

    this.isEditingDescription = true;


    setTimeout(
      async () => {

        this.initQuill();


        if (this.task) {

          const stored: any =
            await this.quillStorage.load(
              this.task.id
            );


          if (stored?.description) {

            this.quill.setContents(
              stored.description
            );

          }

        }


        this.quill?.focus();

      },
      0
    );

  }


  async saveDescription(): Promise<void> {

    if (
      !this.task ||
      !this.quill
    ) {
      return;
    }


    this.isSavingDescription = true;


    const delta =
      this.quill.getContents();


    await this.quillStorage.save(
      this.task.id,
      delta
    );


    this.descriptionHtml =
      this.quill.root.innerHTML;


    this.isEditingDescription = false;

    this.isSavingDescription = false;

    this.quill = null!;

  }


  cancelEditDescription(): void {

    this.isEditingDescription = false;

    this.quill = null!;

    this.loadDescription();

  }


  toggleDesc(): void {

    this.isDescExpanded =
      !this.isDescExpanded;

  }


  get hasLongDesc(): boolean {

    return (
      this.descriptionHtml?.length || 0
    ) > 280;

  }


  // ============================================================
  // STATUS
  // ============================================================

  updateStatus(
    newStatus: string
  ): void {

    if (!this.task) {
      return;
    }


    this.isUpdatingStatus = true;


    this.ticketService
      .updateTaskStatus(
        this.task.id,
        this.task.id,
        newStatus
      )
      .subscribe({

        next: (
          updated: TaskResponse
        ) => {

          this.task = updated;

          this.taskUpdated.emit(
            updated
          );

          this.isEditingStatus = false;

          this.isUpdatingStatus = false;

        },

        error: (err: any) => {

          this.isUpdatingStatus = false;

          this.isEditingStatus = false;


          const backendMessage =
            err?.error?.message;


          if (
            err?.status === 403 &&
            backendMessage
          ) {

            alert(
              backendMessage
            );

          }

          else {

            alert(
              'Failed to update status. Please try again.'
            );

          }

        }

      });

  }


  // ============================================================
  // USERS
  // ============================================================

  loadUsers(): void {

    this.isLoadingUsers = true;


    this.ticketService
      .getAllUsers()
      .subscribe({

        next: (
          data: UserListItem[]
        ) => {

          this.users =
            data.map(
              u => ({

                id: u.id,

                name:
                  (
                    u.fullName ||
                    `${u.firstName || ''} ${u.lastName || ''}`
                  ).trim()
                  ||
                  u.username
                  ||
                  `User ${u.id}`,

                role: '',

                initials:
                  this.getInitials(

                    (
                      u.fullName ||
                      `${u.firstName || ''} ${u.lastName || ''}`
                    ).trim()
                    ||
                    u.username
                    ||
                    `U${u.id}`

                  )

              })
            );


          this.isLoadingUsers = false;

        },

        error: (error: any) => {

          console.error(
            'Failed to load users:',
            error
          );

          this.isLoadingUsers = false;

          this.users = [];

        }

      });

  }


  assignTask(
    userId: number
  ): void {

    if (!this.task) {
      return;
    }


    this.isAssigning = true;


    this.ticketService
      .assignTask(
        this.task.id,
        userId
      )
      .subscribe({

        next: (
          updated: TaskResponse
        ) => {

          this.task = updated;

          this.taskUpdated.emit(
            updated
          );

          this.isEditingAssignee = false;

          this.isAssigning = false;

        },

        error: (error: any) => {

          console.error(
            'Assign task failed:',
            error
          );


          this.task = {

            ...this.task!,

            assignedTo: userId

          };


          this.taskUpdated.emit(
            this.task!
          );


          this.isEditingAssignee = false;

          this.isAssigning = false;

        }

      });

  }


  getAssigneeName(): string {

    if (!this.task?.assignedTo) {
      return '';
    }


    if (this.task.assignedToName) {
      return this.task.assignedToName;
    }


    const u =
      this.users.find(
        x =>
          x.id ===
          this.task!.assignedTo
      );


    return u
      ? u.name
      : `User ${this.task.assignedTo}`;

  }


  getAssigneeInitials(): string {

    return this.getInitials(

      this.getAssigneeName()
      ||
      `U${this.task?.assignedTo}`

    );

  }


  getCreatedByName(): string {

    if (!this.task?.createdBy) {
      return 'Unknown';
    }


    if (this.task.createdByName) {
      return this.task.createdByName;
    }


    const u =
      this.users.find(
        x =>
          x.id ===
          this.task!.createdBy
      );


    return u
      ? u.name
      : `User ${this.task.createdBy}`;

  }


  getCreatedByInitials(): string {

    return this.getInitials(

      this.getCreatedByName()
      ||
      `U${this.task?.createdBy}`

    );

  }


  // ============================================================
  // SUBTASKS
  // ============================================================

  createSubtask(): void {

    if (!this.task) {
      return;
    }


    this.router.navigate(
      ['/layout/ticket/raise'],
      {
        queryParams: {

          parentId:
            this.task.id,

          type:
            'SUBTASK',

          status:
            this.task.status

        }

      }
    );

  }


  openSubtask(
    sub: TaskResponse
  ): void {

    this.selectedSubtask = sub;

  }


  closeSubtask(): void {

    this.selectedSubtask = null;

  }


  onSubtaskUpdated(
    updated: TaskResponse
  ): void {

    const idx =
      this.subtasks.findIndex(
        s =>
          s.id ===
          updated.id
      );


    if (idx !== -1) {

      this.subtasks[idx] =
        updated;


      this.subtasks = [
        ...this.subtasks
      ];

    }


    this.selectedSubtask =
      updated;

  }


  loadSubtasks(): void {

    if (!this.task) {
      return;
    }


    this.isLoadingSubtasks = true;


    this.ticketService
      .getChildTasks(
        this.task.id
      )
      .subscribe({

        next: (
          data: TaskResponse[]
        ) => {

          this.subtasks = data;

          this.isLoadingSubtasks = false;

        },

        error: (error: any) => {

          console.error(
            'Failed to load subtasks:',
            error
          );

          this.isLoadingSubtasks = false;

        }

      });

  }


  // ============================================================
  // MESSAGES
  // ============================================================

  loadMessages(): void {

    if (!this.task) {
      return;
    }


    this.isLoadingMessages = true;


    this.ticketService
      .getMessages(
        this.task.id
      )
      .subscribe({

        next: (
          data: MessageItem[]
        ) => {

          this.messages =
            data.map(
              m => ({

                ...m,

                senderInitials:
                  this.getInitials(

                    m.senderName ||
                    `User ${m.senderId}`

                  )

              })
            );


          this.isLoadingMessages = false;

        },

        error: (error: any) => {

          console.error(
            'Failed to load messages:',
            error
          );

          this.isLoadingMessages = false;

        }

      });

  }


  sendMessage(): void {

    if (
      !this.newMessage.trim() ||
      !this.task
    ) {
      return;
    }


    this.isSendingMessage = true;


    this.ticketService
      .addMessage(
        this.task.id,
        this.newMessage.trim()
      )
      .subscribe({

        next: (
          msg: MessageItem
        ) => {

          this.messages.push({

            ...msg,

            senderInitials:
              this.getInitials(

                msg.senderName ||
                `User ${msg.senderId}`

              )

          });


          this.newMessage = '';

          this.isSendingMessage = false;

        },

        error: (error: any) => {

          console.error(
            'Failed to send message:',
            error
          );

          this.isSendingMessage = false;

        }

      });

  }


  // ============================================================
  // HELPERS
  // ============================================================

  close(): void {

    this.closed.emit();

  }


  getStatusClass(
    s: string
  ): string {

    const map:
      Record<string, string> = {

        'TO_DO':
          'status-todo',

        'IN_PROGRESS':
          'status-inprogress',

        'IN_REVIEW':
          'status-inreview',

        'COMPLETE':
          'status-complete'

      };


    return (
      map[s] ||
      'status-todo'
    );

  }


  getPriorityClass(
    p: string
  ): string {

    const map:
      Record<string, string> = {

        'LOW':
          'priority-low',

        'MEDIUM':
          'priority-medium',

        'HIGH':
          'priority-high',

        'URGENT':
          'priority-urgent'

      };


    return (
      map[p] ||
      'priority-low'
    );

  }


  getInitials(
    name: string
  ): string {

    if (!name?.trim()) {
      return 'U';
    }


    return name
      .split(' ')
      .map(
        n => n[0]
      )
      .join('')
      .toUpperCase()
      .slice(0, 2);

  }


  formatDate(
    d: string | undefined
  ): string {

    if (!d) {
      return '';
    }


    return new Date(d)
      .toLocaleDateString(
        'en-US',
        {

          month: 'short',

          day: 'numeric',

          hour: '2-digit',

          minute: '2-digit'

        }
      );

  }


  onKeydown(
    event: KeyboardEvent
  ): void {

    if (
      event.key === 'Enter' &&
      (
        event.ctrlKey ||
        event.metaKey
      )
    ) {

      this.sendMessage();

    }

  }


  onBackdropClick(
    event: MouseEvent
  ): void {

    if (
      (
        event.target as HTMLElement
      ).classList.contains(
        'panel-backdrop'
      )
    ) {

      this.close();

    }

  }
}
