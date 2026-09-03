import { ChangeDetectionStrategy, ChangeDetectorRef, Component, OnDestroy, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Subject, combineLatest, takeUntil } from 'rxjs';

import { BoardContextService } from 'src/app/core/services/Ticket/board-context.service';
import { TaskResponse } from 'src/app/models/Ticket.model';
import { TaskDetailPanelComponent } from '../../task-detail-panel/task-detail-panel.component';

interface ListUser {
  id: number;
  name: string;
  initials: string;
}

interface ListGroup {
  key: string;
  label: string;
  tasks: TaskResponse[];
}

type FilterName = 'assignee' | 'reporter' | 'priority' | 'status';
type GroupBy = 'none' | 'status' | 'assignee' | 'reporter';

@Component({
  selector: 'app-board-lists',
  standalone: true,
  imports: [CommonModule, FormsModule, TaskDetailPanelComponent],
  templateUrl: './board-lists.component.html',
  styleUrl: './board-lists.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class BoardListsComponent implements OnInit, OnDestroy {
  private readonly destroy$ = new Subject<void>();

  readonly pageSize = 50;

  searchText = '';
  selectedAssigneeId: number | null = null;
  selectedReporterId: number | null = null;
  selectedPriority = '';
  selectedStatus = '';

  openFilter: FilterName | null = null;
  showMoreMenu = false;
  groupBy: GroupBy = 'none';

  showCreate = false;
  createTitle = '';
  isCreating = false;

  currentPage = 1;
  isRefreshing = false;

  selectedIds = new Set<number>();
  selectedTask: TaskResponse | null = null;

  showColumns = {
    assignee: true,
    reporter: true,
    priority: true,
    status: true
  };

  readonly statusOptions = [
    { value: 'TO_DO', label: 'Open' },
    { value: 'IN_PROGRESS', label: 'In Development' },
    { value: 'IN_REVIEW', label: 'Under Consideration' },
    { value: 'COMPLETE', label: 'Closed' }
  ];

  readonly priorityOptions = [
    { value: 'CRITICAL', label: 'Critical' },
    { value: 'URGENT', label: 'Urgent' },
    { value: 'HIGH', label: 'High' },
    { value: 'MEDIUM', label: 'Medium' },
    { value: 'LOW', label: 'Low' }
  ];

  // Source data from the existing board context.
  tasks: TaskResponse[] = [];

  // Derived state is stored instead of being recalculated by Angular getters on every
  // change-detection pass. This is important for boards containing 1000+ work items.
  filteredTasks: TaskResponse[] = [];
  paginatedTasks: TaskResponse[] = [];
  groupedTasks: ListGroup[] = [];

  users: ListUser[] = [];
  quickUsers: ListUser[] = [];
  overflowUserCount = 0;
  reporterOptions: ListUser[] = [];
  assigneeOptions: ListUser[] = [];

  totalPages = 1;
  rangeStart = 0;
  rangeEnd = 0;
  activeFilterCount = 0;

  allCurrentPageSelected = false;
  someCurrentPageSelected = false;

  private readonly userByIdMap = new Map<number, ListUser>();

  constructor(
    public boardContext: BoardContextService,
    private readonly cdr: ChangeDetectorRef
  ) {}

  ngOnInit(): void {
    combineLatest([
      this.boardContext.backlog$,
      this.boardContext.users$
    ])
      .pipe(takeUntil(this.destroy$))
      .subscribe(([backlog, users]) => {
        this.buildUsers(users ?? []);

        const sprints = backlog?.sprints ?? [];
        const sprintTasks = sprints.flatMap(s => s.tasks ?? []);
        const backlogTasks = backlog?.backlog?.tasks ?? [];
        const all = [...sprintTasks, ...backlogTasks];

        const unique = new Map<number, TaskResponse>();
        for (const task of all) {
          if (task && task.id != null) unique.set(task.id, task);
        }

        this.tasks = [...unique.values()].sort((a, b) => {
          const aKey = a.key || `~${a.id}`;
          const bKey = b.key || `~${b.id}`;
          return aKey.localeCompare(bKey, undefined, {
            numeric: true,
            sensitivity: 'base'
          });
        });

        this.rebuildView();
      });
  }

  ngOnDestroy(): void {
    this.destroy$.next();
    this.destroy$.complete();
  }

  onSearch(): void {
    this.currentPage = 1;
    this.rebuildView();
  }

  toggleFilter(name: FilterName): void {
    this.showMoreMenu = false;
    this.openFilter = this.openFilter === name ? null : name;
  }

  closeMenus(): void {
    this.openFilter = null;
    this.showMoreMenu = false;
  }

  setAssignee(id: number | null): void {
    this.selectedAssigneeId = id;
    this.currentPage = 1;
    this.openFilter = null;
    this.rebuildView();
  }

  setReporter(id: number | null): void {
    this.selectedReporterId = id;
    this.currentPage = 1;
    this.openFilter = null;
    this.rebuildView();
  }

  setPriority(priority: string): void {
    this.selectedPriority = this.selectedPriority === priority ? '' : priority;
    this.currentPage = 1;
    this.openFilter = null;
    this.rebuildView();
  }

  setStatus(status: string): void {
    this.selectedStatus = this.selectedStatus === status ? '' : status;
    this.currentPage = 1;
    this.openFilter = null;
    this.rebuildView();
  }

  setUserFilter(userId: number): void {
    this.selectedAssigneeId = this.selectedAssigneeId === userId ? null : userId;
    this.currentPage = 1;
    this.rebuildView();
  }

  clearFilters(): void {
    this.searchText = '';
    this.selectedAssigneeId = null;
    this.selectedReporterId = null;
    this.selectedPriority = '';
    this.selectedStatus = '';
    this.currentPage = 1;
    this.closeMenus();
    this.rebuildView();
  }

  setGroupBy(group: GroupBy): void {
    this.groupBy = group;
    this.showMoreMenu = false;
    this.rebuildGroupedTasks();
  }

  toggleColumn(column: keyof typeof this.showColumns): void {
    this.showColumns[column] = !this.showColumns[column];
    this.cdr.markForCheck();
  }

  toggleMore(): void {
    this.openFilter = null;
    this.showMoreMenu = !this.showMoreMenu;
  }

  changePage(delta: number): void {
    const next = this.currentPage + delta;
    if (next < 1 || next > this.totalPages || next === this.currentPage) return;

    this.currentPage = next;
    this.selectedIds.clear();
    this.rebuildPaginationAndSelection();
  }

  toggleRow(taskId: number): void {
    if (this.selectedIds.has(taskId)) {
      this.selectedIds.delete(taskId);
    } else {
      this.selectedIds.add(taskId);
    }
    this.updateSelectionState();
  }

  toggleAllCurrentPage(): void {
    if (this.allCurrentPageSelected) {
      for (const task of this.paginatedTasks) {
        this.selectedIds.delete(task.id);
      }
    } else {
      for (const task of this.paginatedTasks) {
        this.selectedIds.add(task.id);
      }
    }
    this.updateSelectionState();
  }

  refresh(): void {
    if (this.isRefreshing) return;

    this.isRefreshing = true;
    this.boardContext.refresh();

    // BoardContextService emits updated data asynchronously. Keep the spinner short
    // and let the subscription above rebuild the view when the new data arrives.
    window.setTimeout(() => {
      this.isRefreshing = false;
      this.cdr.markForCheck();
    }, 600);
  }

  openTaskDetail(task: TaskResponse): void {
    this.selectedTask = task;
    this.cdr.markForCheck();
  }

  closeTaskDetail(): void {
    this.selectedTask = null;
    this.cdr.markForCheck();
  }

  onTaskUpdatedFromPanel(updated: TaskResponse): void {
    this.selectedTask = updated;
    this.boardContext.refresh();
    this.cdr.markForCheck();
  }

  changeStatus(task: TaskResponse, newStatus: string): void {
    if (!newStatus || newStatus === task.status) return;

    this.boardContext.updateStatus(task, newStatus);
  }

  changeAssignee(task: TaskResponse, userId: number): void {
    this.boardContext.assignTask(task.id, userId);
    this.openFilter = null;
  }

  startCreate(): void {
    this.showCreate = true;
    this.createTitle = '';
    this.showMoreMenu = false;
    window.setTimeout(() => {
      document.querySelector<HTMLInputElement>('.quick-create-input')?.focus();
    });
  }

  cancelCreate(): void {
    this.showCreate = false;
    this.createTitle = '';
    this.isCreating = false;
    this.cdr.markForCheck();
  }

  createTask(): void {
    const title = this.createTitle.trim();
    if (!title || this.isCreating) return;

    this.isCreating = true;
    this.boardContext.createQuickTask(title, 'backlog');
    this.cancelCreate();
  }

  assigneeName(userId?: number): string {
    if (!userId) return 'Unassigned';
    return this.userByIdMap.get(userId)?.name || this.boardContext.getAssigneeName(userId);
  }

  assigneeInitials(userId?: number): string {
    if (!userId) return '?';
    return this.userByIdMap.get(userId)?.initials || this.boardContext.getAssigneeInitials(userId);
  }

  reporterName(userId?: number): string {
    if (!userId) return 'Unknown';
    return this.userByIdMap.get(userId)?.name || `User #${userId}`;
  }

  reporterInitials(userId?: number): string {
    if (!userId) return '?';
    return this.userByIdMap.get(userId)?.initials || '?';
  }

  statusLabel(status: string): string {
    return this.statusOptions.find(option => option.value === status)?.label || status;
  }

  statusClass(status: string): string {
    switch (status) {
      case 'TO_DO': return 'status-open';
      case 'IN_PROGRESS': return 'status-development';
      case 'IN_REVIEW': return 'status-consideration';
      case 'COMPLETE': return 'status-closed';
      default: return 'status-open';
    }
  }

  priorityLabel(priority: string): string {
    return this.priorityOptions.find(option => option.value === priority)?.label || priority || 'None';
  }

  priorityClass(priority: string): string {
    return priority?.toLowerCase().replace(/[^a-z0-9]+/g, '-') || 'none';
  }

  taskTypeIcon(type: string): string {
    const normalized = (type || '').toUpperCase();
    if (normalized.includes('BUG')) return 'bug_report';
    if (normalized.includes('EPIC')) return 'auto_awesome';
    if (normalized.includes('SUB')) return 'subdirectory_arrow_right';
    if (normalized.includes('STORY')) return 'bookmark';
    return 'assignment';
  }

  typeClass(type: string): string {
    return (type || 'task').toLowerCase().replace(/[^a-z0-9]+/g, '-');
  }

  trackByTaskId = (_index: number, task: TaskResponse): number => task.id;
  trackByUserId = (_index: number, user: ListUser): number => user.id;
  trackByOptionValue = (_index: number, option: { value: string }): string => option.value;
  trackByGroup = (_index: number, group: ListGroup): string => group.key;

  private buildUsers(sourceUsers: any[]): void {
    const nextUsers: ListUser[] = sourceUsers.map(user => {
      const name = (user.fullName || `${user.firstName || ''} ${user.lastName || ''}`)
        .trim() || user.username || `User ${user.id}`;

      return {
        id: user.id,
        name,
        initials: this.initials(name)
      };
    });

    this.users = nextUsers;
    this.quickUsers = nextUsers.slice(0, 4);
    this.overflowUserCount = Math.max(0, nextUsers.length - this.quickUsers.length);

    this.userByIdMap.clear();
    for (const user of nextUsers) this.userByIdMap.set(user.id, user);
  }

  private rebuildView(): void {
    const query = this.searchText.trim().toLowerCase();

    this.filteredTasks = this.tasks.filter(task => {
      if (this.selectedAssigneeId !== null && task.assignedTo !== this.selectedAssigneeId) return false;
      if (this.selectedReporterId !== null && task.createdBy !== this.selectedReporterId) return false;
      if (this.selectedPriority && task.priority !== this.selectedPriority) return false;
      if (this.selectedStatus && task.status !== this.selectedStatus) return false;

      if (!query) return true;

      return [
        task.key,
        task.title,
        task.type,
        this.assigneeName(task.assignedTo),
        this.reporterName(task.createdBy)
      ].some(value => String(value || '').toLowerCase().includes(query));
    });

    // Options only need to change when source tasks change. Building them here is cheap
    // compared with recalculating Sets and user lookups from template getters.
    const assigneeIds = new Set<number>();
    const reporterIds = new Set<number>();
    for (const task of this.tasks) {
      if (task.assignedTo) assigneeIds.add(task.assignedTo);
      if (task.createdBy) reporterIds.add(task.createdBy);
    }
    this.assigneeOptions = this.users.filter(user => assigneeIds.has(user.id));
    this.reporterOptions = this.users.filter(user => reporterIds.has(user.id));

    this.activeFilterCount = [
      this.selectedAssigneeId,
      this.selectedReporterId,
      this.selectedPriority,
      this.selectedStatus
    ].filter(value => value !== null && value !== '').length;

    const maxPage = Math.max(1, Math.ceil(this.filteredTasks.length / this.pageSize));
    if (this.currentPage > maxPage) this.currentPage = maxPage;

    this.rebuildPaginationAndSelection();
    this.cdr.markForCheck();
  }

  private rebuildPaginationAndSelection(): void {
    const start = (this.currentPage - 1) * this.pageSize;
    const end = Math.min(start + this.pageSize, this.filteredTasks.length);

    this.paginatedTasks = this.filteredTasks.slice(start, end);
    this.totalPages = Math.max(1, Math.ceil(this.filteredTasks.length / this.pageSize));
    this.rangeStart = this.filteredTasks.length ? start + 1 : 0;
    this.rangeEnd = end;

    const visibleIds = new Set(this.filteredTasks.map(task => task.id));
    for (const id of this.selectedIds) {
      if (!visibleIds.has(id)) this.selectedIds.delete(id);
    }

    this.rebuildGroupedTasks();
    this.updateSelectionState();
  }

  private rebuildGroupedTasks(): void {
    if (this.groupBy === 'none') {
      this.groupedTasks = [{ key: 'all', label: '', tasks: this.paginatedTasks }];
      return;
    }

    const groups = new Map<string, TaskResponse[]>();
    for (const task of this.paginatedTasks) {
      let label: string;
      switch (this.groupBy) {
        case 'status':
          label = this.statusLabel(task.status);
          break;
        case 'assignee':
          label = this.assigneeName(task.assignedTo);
          break;
        case 'reporter':
          label = this.reporterName(task.createdBy);
          break;
        default:
          label = '';
      }

      const existing = groups.get(label);
      if (existing) {
        existing.push(task);
      } else {
        groups.set(label, [task]);
      }
    }

    this.groupedTasks = [...groups.entries()].map(([label, tasks]) => ({
      key: `${this.groupBy}:${label}`,
      label,
      tasks
    }));
  }

  private updateSelectionState(): void {
    const count = this.paginatedTasks.reduce(
      (selected, task) => selected + (this.selectedIds.has(task.id) ? 1 : 0),
      0
    );

    this.allCurrentPageSelected = this.paginatedTasks.length > 0 && count === this.paginatedTasks.length;
    this.someCurrentPageSelected = count > 0 && count < this.paginatedTasks.length;
    this.cdr.markForCheck();
  }

  private initials(name: string): string {
    const parts = name.trim().split(/\s+/).filter(Boolean);
    if (!parts.length) return '?';
    return (parts.length === 1
      ? parts[0][0]
      : `${parts[0][0]}${parts[parts.length - 1][0]}`
    ).toUpperCase();
  }
}
