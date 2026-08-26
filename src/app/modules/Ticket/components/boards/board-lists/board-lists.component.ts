import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Observable, map } from 'rxjs';

import { BoardContextService } from 'src/app/core/services/Ticket/board-context.service';
import { TaskDetailPanelComponent } from '../../task-detail-panel/task-detail-panel.component';
import { BacklogResponse } from 'src/app/models/Board.model';
import { TaskResponse } from 'src/app/models/Ticket.model';

@Component({
  selector: 'app-board-lists',
  standalone: true,
  imports: [CommonModule, FormsModule, TaskDetailPanelComponent],
  templateUrl: './board-lists.component.html',
  styleUrl: './board-lists.component.scss'
})
export class BoardListsComponent {

  searchText = '';
  statusFilter = '';
  selectedTask: TaskResponse | null = null;

  /** Every task on the board, sprint tasks and backlog tasks combined into one flat list. */
  allTasks$: Observable<TaskResponse[]> = this.boardContext.backlog$.pipe(
    map((backlog: BacklogResponse | null) => backlog
      ? [...backlog.sprints.flatMap(s => s.tasks), ...backlog.backlog.tasks]
      : []
    )
  );

  constructor(public boardContext: BoardContextService) {}

  filtered(tasks: TaskResponse[]): TaskResponse[] {
    const q = this.searchText.trim().toLowerCase();
    return tasks.filter(t => {
      const matchesSearch = !q || t.title.toLowerCase().includes(q) || (t.key || '').toLowerCase().includes(q);
      const matchesStatus = !this.statusFilter || t.status === this.statusFilter;
      return matchesSearch && matchesStatus;
    });
  }

  getAssigneeInitials(userId?: number): string { return this.boardContext.getAssigneeInitials(userId); }
  getAssigneeName(userId?: number): string { return this.boardContext.getAssigneeName(userId); }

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
}
