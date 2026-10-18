import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { DragDropModule, CdkDragDrop, moveItemInArray, transferArrayItem } from '@angular/cdk/drag-drop';
import { Observable } from 'rxjs';

import { BoardContextService } from 'src/app/core/services/Ticket/board-context.service';
import { TaskDetailPanelComponent } from '../../task-detail-panel/task-detail-panel.component';

import { BacklogResponse } from 'src/app/models/Board.model';
import { TaskResponse } from 'src/app/models/Ticket.model';
import { UserListItem } from 'src/app/core/services/Ticket/ticket.service';

@Component({
  selector: 'app-board-backlogs',
  standalone: true,
  imports: [CommonModule, FormsModule, DragDropModule, TaskDetailPanelComponent],
  templateUrl: './board-backlogs.component.html',
  styleUrl: './board-backlogs.component.scss'
})
export class BoardBacklogsComponent {

  backlog$: Observable<BacklogResponse | null> = this.boardContext.backlog$;
  loading$: Observable<boolean> = this.boardContext.loadingBacklog$;

  // ---- filters ----
  searchText = '';
  statusFilter = '';
  assigneeFilter: number | null = null;

  // ---- collapse state ----
  collapsedSprintIds = new Set<number>();
  backlogCollapsed = false;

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

  constructor(public boardContext: BoardContextService) {}

  get allUsers(): UserListItem[] {
    return this.boardContext.users;
  }

  // ===================== SPRINT ACTIONS =====================

  submitCreateSprint(): void {
    if (!this.newSprintName.trim()) return;
    this.boardContext.createSprint({
      name: this.newSprintName.trim(),
      goal: this.newSprintGoal.trim() || undefined,
      startDate: this.newSprintStart,
      endDate: this.newSprintEnd
    });
    this.showCreateSprint = false;
    this.newSprintName = '';
    this.newSprintGoal = '';
    this.newSprintStart = null;
    this.newSprintEnd = null;
  }

  startSprint(sprintId: number): void { this.boardContext.startSprint(sprintId); }

  completeSprint(sprintId: number): void {
    if (!confirm('Complete this sprint? Incomplete items will remain in the sprint record.')) return;
    this.boardContext.completeSprint(sprintId);
  }

  toggleSprintCollapse(sprintId: number): void {
    if (this.collapsedSprintIds.has(sprintId)) this.collapsedSprintIds.delete(sprintId);
    else this.collapsedSprintIds.add(sprintId);
  }

  isSprintCollapsed(sprintId: number): boolean {
    return this.collapsedSprintIds.has(sprintId);
  }

  // ===================== FILTERING =====================

  filteredTasks(tasks: TaskResponse[]): TaskResponse[] {
    const q = this.searchText.trim().toLowerCase();
    return tasks.filter(t => {
      const matchesSearch = !q || t.title.toLowerCase().includes(q) || (t.key || '').toLowerCase().includes(q);
      const matchesStatus = !this.statusFilter || t.status === this.statusFilter;
      const matchesAssignee = this.assigneeFilter == null || t.assignedTo === this.assigneeFilter;
      return matchesSearch && matchesStatus && matchesAssignee;
    });
  }

  uniqueAssignees(backlog: BacklogResponse): UserListItem[] {
    const ids = new Set<number>();
    backlog.sprints.forEach(s => s.tasks.forEach(t => { if (t.assignedTo) ids.add(t.assignedTo); }));
    backlog.backlog.tasks.forEach(t => { if (t.assignedTo) ids.add(t.assignedTo); });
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
    task.status = newStatus; // optimistic
    this.boardContext.updateStatus(task, newStatus);
  }

  onStoryPointsChange(task: TaskResponse, value: string): void {
    const points = value === '' ? null : Number(value);
    this.boardContext.updateStoryPoints(task.id, points);
  }

  toggleAssigneeDropdown(taskId: number): void {
    this.openAssigneeFor = this.openAssigneeFor === taskId ? null : taskId;
  }

  onAssigneeChange(task: TaskResponse, userId: number): void {
    this.openAssigneeFor = null;
    this.boardContext.assignTask(task.id, userId);
  }

  getAssigneeName(userId?: number): string { return this.boardContext.getAssigneeName(userId); }
  getAssigneeInitials(userId?: number): string { return this.boardContext.getAssigneeInitials(userId); }

  labelList(labels?: string): string[] {
    return labels ? labels.split(',').map(l => l.trim()).filter(Boolean) : [];
  }

  statusBadgeClass(status: string): string {
    const map: Record<string, string> = {
      TO_DO: 'pill-todo', IN_PROGRESS: 'pill-progress', IN_REVIEW: 'pill-review', COMPLETE: 'pill-complete'
    };
    return map[status] || 'pill-todo';
  }

  openTaskDetail(task: TaskResponse): void { this.selectedTask = task; }
  closeTaskDetail(): void { this.selectedTask = null; }
  onTaskUpdatedFromPanel(updated: TaskResponse): void {
    this.selectedTask = updated;
    this.boardContext.refresh();
  }

  // ===================== QUICK CREATE =====================

  startQuickCreate(groupKey: number | 'backlog'): void { this.creatingInGroup = groupKey; this.quickTitle = ''; }
  cancelQuickCreate(): void { this.creatingInGroup = null; this.quickTitle = ''; }

  submitQuickCreate(): void {
    if (!this.quickTitle.trim() || this.creatingInGroup === null) return;
    this.boardContext.createQuickTask(this.quickTitle, this.creatingInGroup);
    this.cancelQuickCreate();
  }

  // ===================== DRAG & DROP =====================

  dropListIds(backlog: BacklogResponse): string[] {
    return [...backlog.sprints.map(s => 'sprint-' + s.sprintId), 'backlog-list'];
  }

  drop(event: CdkDragDrop<TaskResponse[]>, targetSprintId: number | null): void {
    if (event.previousContainer === event.container) {
      moveItemInArray(event.container.data, event.previousIndex, event.currentIndex);
      return;
    }
    const task = event.previousContainer.data[event.previousIndex];
    transferArrayItem(event.previousContainer.data, event.container.data, event.previousIndex, event.currentIndex);
    this.boardContext.moveTaskToSprint(task.id, targetSprintId);
  }
}
