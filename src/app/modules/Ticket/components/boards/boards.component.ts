import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { DragDropModule, CdkDragDrop, moveItemInArray, transferArrayItem } from '@angular/cdk/drag-drop';

import { BoardService } from 'src/app/core/services/Ticket/board.service';
import { TicketService, UserListItem } from 'src/app/core/services/Ticket/ticket.service';
import { TaskDetailPanelComponent } from '../task-detail-panel/task-detail-panel.component';

import { BoardResponse, SprintGroup, BacklogResponse } from 'src/app/models/Board.model';
import { TaskResponse, CreateTaskRequest } from 'src/app/models/Ticket.model';

type TabKey = 'summary' | 'backlogs' | 'sprints' | 'calendar' | 'lists';

@Component({
  selector: 'app-boards',
  standalone: true,
  imports: [CommonModule, FormsModule, DragDropModule, TaskDetailPanelComponent],
  templateUrl: './boards.component.html',
  styleUrl: './boards.component.scss'
})
export class BoardsComponent implements OnInit {

  // ---- boards ----
  boards: BoardResponse[] = [];
  selectedBoardId: number | null = null;
  loadingBoards = false;

  // ---- backlog data ----
  backlog: BacklogResponse | null = null;
  loadingBacklog = false;

  // ---- users (for assignee picker) ----
  allUsers: UserListItem[] = [];

  // ---- tabs ----
  activeTab: TabKey = 'backlogs';

  // ---- filters ----
  searchText = '';
  statusFilter = '';
  assigneeFilter: number | null = null;

  // ---- collapse state ----
  collapsedSprintIds = new Set<number>();
  backlogCollapsed = false;

  // ---- create board form ----
  showCreateBoard = false;
  newBoardName = '';
  newBoardKeyPrefix = '';

  // ---- create sprint form ----
  showCreateSprint = false;
  newSprintName = '';
  newSprintGoal = '';
  newSprintStart: string | null = null;
  newSprintEnd: string | null = null;

  // ---- inline "+ Create" ticket row ----
  creatingInGroup: number | 'backlog' | null = null;
  quickTitle = '';

  // ---- assignee dropdown open state (per task id) ----
  openAssigneeFor: number | null = null;

  // ---- task detail panel ----
  selectedTask: TaskResponse | null = null;

  constructor(
    private boardService: BoardService,
    private ticketService: TicketService
  ) {}

  ngOnInit(): void {
    this.loadUsers();
    this.loadBoards();
  }

  // ===================== LOADING =====================

  loadUsers(): void {
    this.ticketService.getAllUsers().subscribe({
      next: (users) => (this.allUsers = users || []),
      error: () => (this.allUsers = [])
    });
  }

  loadBoards(): void {
    this.loadingBoards = true;
    this.boardService.getAllBoards().subscribe({
      next: (boards) => {
        this.boards = boards || [];
        this.loadingBoards = false;
        if (this.boards.length > 0) {
          this.selectedBoardId = this.boards[0].id;
          this.loadBacklog();
        }
      },
      error: () => (this.loadingBoards = false)
    });
  }

  loadBacklog(): void {
    if (!this.selectedBoardId) return;
    this.loadingBacklog = true;
    this.boardService.getBacklog(this.selectedBoardId).subscribe({
      next: (res) => {
        this.backlog = res;
        this.loadingBacklog = false;
      },
      error: () => (this.loadingBacklog = false)
    });
  }

  onBoardSwitch(boardId: number): void {
    this.selectedBoardId = boardId;
    this.loadBacklog();
  }

  // ===================== CREATE BOARD =====================

  submitCreateBoard(): void {
    if (!this.newBoardName.trim() || !this.newBoardKeyPrefix.trim()) return;

    this.boardService.createBoard({
      name: this.newBoardName.trim(),
      keyPrefix: this.newBoardKeyPrefix.trim().toUpperCase()
    }).subscribe({
      next: (board) => {
        this.showCreateBoard = false;
        this.newBoardName = '';
        this.newBoardKeyPrefix = '';
        this.boards.push(board);
        this.selectedBoardId = board.id;
        this.loadBacklog();
      },
      error: (err) => alert(err?.error?.message || 'Could not create board')
    });
  }

  // ===================== CREATE SPRINT =====================

  submitCreateSprint(): void {
    if (!this.selectedBoardId || !this.newSprintName.trim()) return;

    this.boardService.createSprint(this.selectedBoardId, {
      name: this.newSprintName.trim(),
      goal: this.newSprintGoal.trim() || undefined,
      startDate: this.newSprintStart,
      endDate: this.newSprintEnd
    }).subscribe({
      next: () => {
        this.showCreateSprint = false;
        this.newSprintName = '';
        this.newSprintGoal = '';
        this.newSprintStart = null;
        this.newSprintEnd = null;
        this.loadBacklog();
      },
      error: (err) => alert(err?.error?.message || 'Could not create sprint')
    });
  }

  // ===================== SPRINT LIFECYCLE =====================

  startSprint(sprintId: number): void {
    this.boardService.startSprint(sprintId).subscribe({
      next: () => this.loadBacklog(),
      error: (err) => alert(err?.error?.message || 'Could not start sprint')
    });
  }

  completeSprint(sprintId: number): void {
    if (!confirm('Complete this sprint? Incomplete items will remain in the sprint record.')) return;
    this.boardService.completeSprint(sprintId).subscribe({
      next: () => this.loadBacklog(),
      error: (err) => alert(err?.error?.message || 'Could not complete sprint')
    });
  }

  toggleSprintCollapse(sprintId: number): void {
    if (this.collapsedSprintIds.has(sprintId)) {
      this.collapsedSprintIds.delete(sprintId);
    } else {
      this.collapsedSprintIds.add(sprintId);
    }
  }

  isSprintCollapsed(sprintId: number): boolean {
    return this.collapsedSprintIds.has(sprintId);
  }

  // ===================== FILTERING =====================

  filteredTasks(tasks: TaskResponse[]): TaskResponse[] {
    const q = this.searchText.trim().toLowerCase();
    return tasks.filter(t => {
      const matchesSearch = !q ||
        t.title.toLowerCase().includes(q) ||
        (t.key || '').toLowerCase().includes(q);
      const matchesStatus = !this.statusFilter || t.status === this.statusFilter;
      const matchesAssignee = this.assigneeFilter == null || t.assignedTo === this.assigneeFilter;
      return matchesSearch && matchesStatus && matchesAssignee;
    });
  }

  /** Unique assignees currently appearing anywhere in the backlog, for the filter avatar row. */
  get uniqueAssignees(): UserListItem[] {
    if (!this.backlog) return [];
    const ids = new Set<number>();
    this.backlog.sprints.forEach(s => s.tasks.forEach(t => { if (t.assignedTo) ids.add(t.assignedTo); }));
    this.backlog.backlog.tasks.forEach(t => { if (t.assignedTo) ids.add(t.assignedTo); });
    return this.allUsers.filter(u => ids.has(u.id));
  }

  clearFilters(): void {
    this.searchText = '';
    this.statusFilter = '';
    this.assigneeFilter = null;
  }

  toggleAssigneeFilter(userId: number): void {
    this.assigneeFilter = this.assigneeFilter === userId ? null : userId;
  }

  // ===================== ROW ACTIONS =====================

  onStatusChange(task: TaskResponse, newStatus: string): void {
    const previous = task.status;
    task.status = newStatus; // optimistic
    this.ticketService.updateTaskStatus(task.id, task.id, newStatus).subscribe({
      next: () => this.loadBacklog(), // refresh so sprint status-summary pills update too
      error: (err) => {
        task.status = previous; // revert
        alert(err?.error?.message || 'Could not update status');
      }
    });
  }

  onStoryPointsChange(task: TaskResponse, value: string): void {
    const points = value === '' ? null : Number(value);
    this.boardService.updateStoryPoints(task.id, points).subscribe({
      next: (updated) => { task.storyPoints = updated.storyPoints; },
      error: (err) => alert(err?.error?.message || 'Could not update story points')
    });
  }

  toggleAssigneeDropdown(taskId: number): void {
    this.openAssigneeFor = this.openAssigneeFor === taskId ? null : taskId;
  }

  onAssigneeChange(task: TaskResponse, userId: number): void {
    this.openAssigneeFor = null;
    this.ticketService.assignTask(task.id, userId).subscribe({
      next: (updated) => {
        task.assignedTo = updated.assignedTo;
        task.assignedToName = updated.assignedToName;
      },
      error: (err) => alert(err?.error?.message || 'Could not reassign task')
    });
  }

  getAssigneeName(userId?: number): string {
    if (!userId) return 'Unassigned';
    const u = this.allUsers.find(u => u.id === userId);
    return u ? u.fullName || `${u.firstName} ${u.lastName}` : `User #${userId}`;
  }

  getAssigneeInitials(userId?: number): string {
    if (!userId) return '?';
    const u = this.allUsers.find(u => u.id === userId);
    if (!u) return '?';
    return ((u.firstName?.[0] || '') + (u.lastName?.[0] || '')).toUpperCase() || u.username[0].toUpperCase();
  }

  labelList(labels?: string): string[] {
    return labels ? labels.split(',').map(l => l.trim()).filter(Boolean) : [];
  }

  statusBadgeClass(status: string): string {
    const map: Record<string, string> = {
      TO_DO: 'pill-todo',
      IN_PROGRESS: 'pill-progress',
      IN_REVIEW: 'pill-review',
      COMPLETE: 'pill-complete'
    };
    return map[status] || 'pill-todo';
  }

  openTaskDetail(task: TaskResponse): void {
    this.selectedTask = task;
  }

  closeTaskDetail(): void {
    this.selectedTask = null;
  }

  onTaskUpdatedFromPanel(updated: TaskResponse): void {
    this.selectedTask = updated;
    this.loadBacklog();
  }

  // ===================== QUICK CREATE =====================

  startQuickCreate(groupKey: number | 'backlog'): void {
    this.creatingInGroup = groupKey;
    this.quickTitle = '';
  }

  cancelQuickCreate(): void {
    this.creatingInGroup = null;
    this.quickTitle = '';
  }

  submitQuickCreate(): void {
    if (!this.quickTitle.trim() || !this.selectedBoardId || this.creatingInGroup === null) return;

    const request: CreateTaskRequest = {
      title: this.quickTitle.trim(),
      priority: 'MEDIUM',
      status: 'TO_DO',
      type: 'TICKET',
      boardId: this.selectedBoardId
    };

    this.ticketService.createTask(request).subscribe({
      next: (created) => {
        const targetSprintId = this.creatingInGroup === 'backlog' ? null : (this.creatingInGroup as number);
        if (targetSprintId !== null) {
          this.boardService.moveTaskToSprint(created.id, targetSprintId).subscribe({
            next: () => { this.cancelQuickCreate(); this.loadBacklog(); },
            error: () => { this.cancelQuickCreate(); this.loadBacklog(); }
          });
        } else {
          this.cancelQuickCreate();
          this.loadBacklog();
        }
      },
      error: (err) => alert(err?.error?.message || 'Could not create ticket')
    });
  }

  // ===================== DRAG & DROP BETWEEN SPRINTS/BACKLOG =====================

  /** Connects every sprint list + the backlog list so items can be dragged between any of them. */
  get allDropListIds(): string[] {
    if (!this.backlog) return [];
    return [
      ...this.backlog.sprints.map(s => 'sprint-' + s.sprintId),
      'backlog-list'
    ];
  }

  drop(event: CdkDragDrop<TaskResponse[]>, targetSprintId: number | null): void {
    if (event.previousContainer === event.container) {
      moveItemInArray(event.container.data, event.previousIndex, event.currentIndex);
      return;
    }

    const task = event.previousContainer.data[event.previousIndex];

    transferArrayItem(
      event.previousContainer.data,
      event.container.data,
      event.previousIndex,
      event.currentIndex
    );

    // Persist to backend; reload on failure to snap back to the real state.
    this.boardService.moveTaskToSprint(task.id, targetSprintId).subscribe({
      next: () => this.loadBacklog(),
      error: (err) => {
        alert(err?.error?.message || 'Could not move item');
        this.loadBacklog();
      }
    });
  }
}
