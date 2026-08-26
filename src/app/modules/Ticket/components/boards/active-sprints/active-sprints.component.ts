import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { DragDropModule, CdkDragDrop, transferArrayItem, moveItemInArray } from '@angular/cdk/drag-drop';
import { Observable, map } from 'rxjs';

import { BoardContextService } from 'src/app/core/services/Ticket/board-context.service';
import { TaskDetailPanelComponent } from '../../task-detail-panel/task-detail-panel.component';

import { BacklogResponse, SprintGroup } from 'src/app/models/Board.model';
import { TaskResponse } from 'src/app/models/Ticket.model';

type ColumnKey = 'TO_DO' | 'IN_PROGRESS' | 'IN_REVIEW' | 'COMPLETE';

interface Column {
  key: ColumnKey;
  label: string;
  tasks: TaskResponse[];
}

@Component({
  selector: 'app-active-sprints',
  standalone: true,
  imports: [CommonModule, DragDropModule, TaskDetailPanelComponent],
  templateUrl: './active-sprints.component.html',
  styleUrl: './active-sprints.component.scss'
})
export class ActiveSprintsComponent {

  /** Only sprints currently in ACTIVE status — this is the whole point of this tab. */
  activeSprints$: Observable<SprintGroup[]> = this.boardContext.backlog$.pipe(
    map((backlog: BacklogResponse | null) => backlog ? backlog.sprints.filter(s => s.status === 'ACTIVE') : [])
  );

  selectedTask: TaskResponse | null = null;

  constructor(public boardContext: BoardContextService) {}

  /** Builds the 4 Kanban columns for one active sprint from its flat task list. */
  buildColumns(sprint: SprintGroup): Column[] {
    const columnDefs: { key: ColumnKey; label: string }[] = [
      { key: 'TO_DO', label: 'To Do' },
      { key: 'IN_PROGRESS', label: 'In Progress' },
      { key: 'IN_REVIEW', label: 'In Review' },
      { key: 'COMPLETE', label: 'Complete' },
    ];
    return columnDefs.map(def => ({
      key: def.key,
      label: def.label,
      tasks: sprint.tasks.filter(t => t.status === def.key)
    }));
  }

  columnDropListIds(sprintId: number): string[] {
    return ['TO_DO', 'IN_PROGRESS', 'IN_REVIEW', 'COMPLETE'].map(s => `col-${sprintId}-${s}`);
  }

  drop(event: CdkDragDrop<TaskResponse[]>, targetStatus: ColumnKey): void {
    if (event.previousContainer === event.container) {
      moveItemInArray(event.container.data, event.previousIndex, event.currentIndex);
      return;
    }
    const task = event.previousContainer.data[event.previousIndex];
    transferArrayItem(event.previousContainer.data, event.container.data, event.previousIndex, event.currentIndex);
    task.status = targetStatus;
    this.boardContext.updateStatus(task, targetStatus);
  }

  completeSprint(sprintId: number): void {
    if (!confirm('Complete this sprint?')) return;
    this.boardContext.completeSprint(sprintId);
  }

  getAssigneeInitials(userId?: number): string { return this.boardContext.getAssigneeInitials(userId); }
  getAssigneeName(userId?: number): string { return this.boardContext.getAssigneeName(userId); }

  openTaskDetail(task: TaskResponse): void { this.selectedTask = task; }
  closeTaskDetail(): void { this.selectedTask = null; }
  onTaskUpdatedFromPanel(updated: TaskResponse): void {
    this.selectedTask = updated;
    this.boardContext.refresh();
  }
}
