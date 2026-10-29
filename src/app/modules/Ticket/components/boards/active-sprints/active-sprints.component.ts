import { Component, OnInit, OnDestroy, HostListener } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { DragDropModule, CdkDragDrop, moveItemInArray, transferArrayItem } from '@angular/cdk/drag-drop';
import { Subscription } from 'rxjs';

import { TicketService } from 'src/app/core/services/Ticket/ticket.service';
import { UserService } from 'src/app/core/services/userservice/user.service';
import { BoardContextService } from 'src/app/core/services/Ticket/board-context.service';
import { TaskDetailPanelComponent } from '../../task-detail-panel/task-detail-panel.component';
import { RaiseTicketComponent } from '../../raise-ticket/raise-ticket.component';
import { TaskResponse } from 'src/app/models/Ticket.model';

export type ColumnKey = 'OPEN' | 'TO_DO' | 'IN_PROGRESS' | 'IN_REVIEW' | 'COMPLETE';

export interface ColumnDefinition {
  id: ColumnKey;
  title: string;
  tickets: TaskResponse[];
}

export interface UserSummaryItem {
  id: any;
  name: string;
  initials: string;
  color: string;
  taskCount: number;
}

@Component({
  selector: 'app-active-sprints',
  standalone: true,
  imports: [
    CommonModule,
    FormsModule,
    DragDropModule,
    TaskDetailPanelComponent,
    RaiseTicketComponent
  ],
  templateUrl: './active-sprints.component.html',
  styleUrl: './active-sprints.component.scss'
})
export class ActiveSprintsComponent implements OnInit, OnDestroy {
  isLoading: boolean = false;
  currentBoardId: number | null = null;
  masterTasks: TaskResponse[] = [];

  columns: ColumnDefinition[] = [
    { id: 'OPEN', title: 'Open', tickets: [] },
    { id: 'TO_DO', title: 'To Do', tickets: [] },
    { id: 'IN_PROGRESS', title: 'In Progress', tickets: [] },
    { id: 'IN_REVIEW', title: 'In Review', tickets: [] },
    { id: 'COMPLETE', title: 'Complete', tickets: [] }
  ];

  selectedTask: any = null;
  showCreateModal: boolean = false;
  showUsersDropdown: boolean = false;

  // Search & Filter options
  searchQuery: string = '';
  selectedType: string = 'All';
  selectedAssigneeId: any = null;

  allUsersList: any[] = [];
  usersMap: { [key: string]: any } = {};
  private avatarColor: string = '#5243aa';
  private subs: Subscription = new Subscription();

  constructor(
    private ticketService: TicketService,
    private userService: UserService,
    public boardContext: BoardContextService
  ) {}

  ngOnInit(): void {
    // 1. Load users to populate the name & initials dictionary
    this.loadUsers();

    // 2. Listen to board selection changes strictly using selectedBoardId$
    this.subs.add(
      this.boardContext.selectedBoardId$.subscribe(boardId => {
        if (boardId) {
          this.currentBoardId = boardId;
          this.loadTasksForBoard(boardId);
        } else if (this.boardContext.selectedBoardId) {
          this.currentBoardId = this.boardContext.selectedBoardId;
          this.loadTasksForBoard(this.boardContext.selectedBoardId);
        }
      })
    );
  }

  ngOnDestroy(): void {
    this.subs.unsubscribe();
  }

  // Close users popover on outside click
  @HostListener('document:click', ['$event'])
  onDocumentClick(event: MouseEvent): void {
    const target = event.target as HTMLElement;
    if (!target.closest('.users-popover-container')) {
      this.showUsersDropdown = false;
    }
  }

  // Store user array into dictionary for fast lookup
  private indexUsers(list: any[]): void {
    if (!Array.isArray(list) || list.length === 0) return;

    list.forEach((u: any) => {
      if (!u) return;
      const possibleIds = [u.id, u.userId, u._id, u.empId, u.key];
      for (const rawId of possibleIds) {
        if (rawId !== undefined && rawId !== null && rawId !== '') {
          this.usersMap[String(rawId)] = u;
          const numId = Number(rawId);
          if (!isNaN(numId)) {
            this.usersMap[numId] = u;
          }
        }
      }
    });

    if (this.masterTasks && this.masterTasks.length > 0) {
      this.distributeTasks();
    }
  }

  // Fetch users from both services to ensure full coverage
  loadUsers(): void {
    this.userService.getAllUsers().subscribe({
      next: (res: any) => {
        const rawList = Array.isArray(res) ? res : (res?.data || res?.users || []);
        this.allUsersList = rawList;
        this.indexUsers(this.allUsersList);
      },
      error: () => {
        this.ticketService.getAllUsers().subscribe({
          next: (users: any) => {
            const list = Array.isArray(users) ? users : (users?.data || []);
            this.allUsersList = list;
            this.indexUsers(this.allUsersList);
          },
          error: (err) => console.error('Failed to load users:', err)
        });
      }
    });
  }

  // Fetch tasks belonging strictly to the selected board ID
  loadTasksForBoard(boardId: number): void {
    if (!boardId) return;

    this.isLoading = true;
    this.currentBoardId = boardId;

    this.ticketService.getTasksByBoard(boardId).subscribe({
      next: (response: any) => {
        const tasks: any[] = Array.isArray(response) ? response : (response?.data || []);
        const flatList: TaskResponse[] = [];

        const extractTasks = (list: any[]) => {
          if (!list || !Array.isArray(list)) return;
          for (const item of list) {
            flatList.push(item);
            if (item.children && Array.isArray(item.children) && item.children.length > 0) {
              extractTasks(item.children);
            }
          }
        };

        extractTasks(tasks);

        this.masterTasks = flatList;
        this.distributeTasks();
        this.isLoading = false;
      },
      error: (err: any) => {
        console.error('Failed to load board tasks:', err);
        this.masterTasks = [];
        this.distributeTasks();
        this.isLoading = false;
      }
    });
  }

  // Normalize backend status enum to column keys
  normalizeStatus(status?: string): ColumnKey {
    const s = (status || 'OPEN').toUpperCase().replace(/[\s-]/g, '_');
    if (s === 'OPEN') return 'OPEN';
    if (s === 'TO_DO' || s === 'TODO') return 'TO_DO';
    if (s === 'IN_PROGRESS') return 'IN_PROGRESS';
    if (s === 'IN_REVIEW' || s === 'IN_TESTING' || s === 'TESTING') return 'IN_REVIEW';
    if (s === 'COMPLETE' || s === 'DONE') return 'COMPLETE';
    return 'OPEN';
  }

  // Distribute tasks across columns matching search and filter options
  distributeTasks(): void {
    const q = this.searchQuery.trim().toLowerCase();

    const filtered = this.masterTasks.filter(t => {
      const matchQuery = !q ||
        (t.title && t.title.toLowerCase().includes(q)) ||
        (t.key && t.key.toLowerCase().includes(q)) ||
        String(t.id).includes(q);

      const matchType = this.selectedType === 'All' ||
        (t.type && t.type.toLowerCase() === this.selectedType.toLowerCase());

      const matchAssignee = !this.selectedAssigneeId || String(t.assignedTo) === String(this.selectedAssigneeId);

      return matchQuery && matchType && matchAssignee;
    });

    this.columns.forEach(col => {
      col.tickets = filtered.filter(t => this.normalizeStatus(t.status) === col.id);
    });
  }

  // Handle Drag & Drop status updates across columns
  onDrop(event: CdkDragDrop<TaskResponse[]>, targetCol: ColumnDefinition): void {
    if (event.previousContainer === event.container) {
      moveItemInArray(event.container.data, event.previousIndex, event.currentIndex);
      return;
    }

    const task = event.previousContainer.data[event.previousIndex];
    const prevStatus = task.status;

    transferArrayItem(
      event.previousContainer.data,
      event.container.data,
      event.previousIndex,
      event.currentIndex
    );

    task.status = targetCol.id;

    const masterItem = this.masterTasks.find(t => t.id === task.id);
    if (masterItem) {
      masterItem.status = targetCol.id;
    }

    this.ticketService.updateTaskStatus(task.id, task.id, targetCol.id).subscribe({
      error: () => {
        task.status = prevStatus;
        if (masterItem) masterItem.status = prevStatus;
        this.distributeTasks();
      }
    });
  }

  // Retrieve user's full name from object or mapped user ID
  getUserFullName(assignee?: any): string {
    if (!assignee) return 'Unassigned';

    let userObj: any = null;

    if (typeof assignee === 'object') {
      userObj = assignee;
    } else {
      const cleanId = String(assignee).trim();
      const numId = Number(cleanId);
      userObj = this.usersMap[cleanId] || (!isNaN(numId) ? this.usersMap[numId] : null);

      if (!userObj && Array.isArray(this.allUsersList)) {
        userObj = this.allUsersList.find((u: any) => {
          if (!u) return false;
          return String(u.id ?? u.userId ?? u._id ?? u.empId) === cleanId;
        });
      }
    }

    if (userObj) {
      const first = (userObj.firstName || userObj.first_name || '').trim();
      const last = (userObj.lastName || userObj.last_name || '').trim();
      const full = `${first} ${last}`.trim();
      return full || userObj.fullName || userObj.name || userObj.username || userObj.email || `User ${assignee}`;
    }

    return `User ${assignee}`;
  }

  // Dynamically extract 2-letter initials for any assignee name (Never numbers)
  getUserInitials(assignee?: any): string {
    if (!assignee) return '?';

    let userObj: any = null;

    if (typeof assignee === 'object') {
      userObj = assignee;
    } else {
      const cleanId = String(assignee).trim();
      const numId = Number(cleanId);
      userObj = this.usersMap[cleanId] || (!isNaN(numId) ? this.usersMap[numId] : null);

      if (!userObj && Array.isArray(this.allUsersList)) {
        userObj = this.allUsersList.find((u: any) => {
          if (!u) return false;
          return String(u.id ?? u.userId ?? u._id ?? u.empId) === cleanId;
        });
      }
    }

    let nameStr = '';
    if (userObj) {
      const first = (userObj.firstName || userObj.first_name || '').trim();
      const last = (userObj.lastName || userObj.last_name || '').trim();
      if (first && last) {
        return (first.charAt(0) + last.charAt(0)).toUpperCase();
      }
      nameStr = first || last || userObj.fullName || userObj.name || userObj.username || '';
    } else if (typeof assignee === 'string' && isNaN(Number(assignee))) {
      nameStr = assignee.trim();
    }

    if (nameStr) {
      const parts = nameStr.split(/[\s._-]+/).filter((p: string) => p.length > 0);
      if (parts.length >= 2) {
        return (parts[0].charAt(0) + parts[1].charAt(0)).toUpperCase();
      } else if (parts.length === 1) {
        const word = parts[0];
        return word.length >= 2 ? word.substring(0, 2).toUpperCase() : word.toUpperCase();
      }
    }

    return 'U';
  }

  // Calculate task counts per user and prepare member popover summary
  getUsersSummary(): { visible: UserSummaryItem[]; allList: UserSummaryItem[]; countLabel: string } {
    const userCountMap = new Map<any, number>();

    for (const task of this.masterTasks) {
      if (task.assignedTo) {
        const uid = task.assignedTo;
        userCountMap.set(uid, (userCountMap.get(uid) || 0) + 1);
      }
    }

    const list: UserSummaryItem[] = [];

    userCountMap.forEach((count, uid) => {
      list.push({
        id: uid,
        name: this.getUserFullName(uid),
        initials: this.getUserInitials(uid),
        color: this.avatarColor,
        taskCount: count
      });
    });

    const isAbove20 = list.length > 20;
    const countLabel = isAbove20 ? '20+' : `${list.length}`;

    return {
      visible: list.slice(0, 5),
      allList: list,
      countLabel: countLabel
    };
  }

  // Toggle member dropdown card
  toggleUsersDropdown(event: MouseEvent): void {
    event.stopPropagation();
    this.showUsersDropdown = !this.showUsersDropdown;
  }

  // Filter column cards by clicked assignee avatar
  toggleAssigneeFilter(userId: any): void {
    this.selectedAssigneeId = this.selectedAssigneeId === userId ? null : userId;
    this.showUsersDropdown = false;
    this.distributeTasks();
  }

  // Reset active filter selections
  clearFilters(): void {
    this.searchQuery = '';
    this.selectedType = 'All';
    this.selectedAssigneeId = null;
    this.distributeTasks();
  }

  // Open ticket creation modal
  addNewIssue(): void {
    this.showCreateModal = true;
  }

  // Reload tasks when modal closes after ticket creation
  onModalClosed(): void {
    this.showCreateModal = false;
    if (this.currentBoardId) {
      this.loadTasksForBoard(this.currentBoardId);
    }
  }

  // Open side drawer panel for task details
  openTaskDetail(task: TaskResponse): void {
    this.selectedTask = task;
  }

  // Close task detail panel
  closeTaskDetail(): void {
    this.selectedTask = null;
  }

  // Refresh task in state and reload board after edits
  onTaskUpdatedFromPanel(updated: TaskResponse): void {
    this.selectedTask = updated;
    if (this.currentBoardId) {
      this.loadTasksForBoard(this.currentBoardId);
    }
  }
}
