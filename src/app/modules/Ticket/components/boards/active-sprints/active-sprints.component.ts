import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { DragDropModule, CdkDragDrop, transferArrayItem, moveItemInArray } from '@angular/cdk/drag-drop';
import { Observable, map } from 'rxjs';

import { BoardContextService } from 'src/app/core/services/Ticket/board-context.service';
import { TaskDetailPanelComponent } from '../../task-detail-panel/task-detail-panel.component';

import { BacklogResponse, SprintGroup } from 'src/app/models/Board.model';
import { TaskResponse } from 'src/app/models/Ticket.model';

type ColumnKey = 'OPEN' | 'TO_DO' | 'IN_PROGRESS' | 'IN_TESTING' | 'DONE';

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
  activeSprints$: Observable<SprintGroup[]> = this.boardContext.backlog$.pipe(
    map((backlog: BacklogResponse | null) => backlog ? backlog.sprints.filter(s => s.status === 'ACTIVE') : [])
  );

  selectedTask: TaskResponse | null = null;

  constructor(public boardContext: BoardContextService) {}

  // Calculates the sum of all tasks across all columns in the active sprint(s)
  getTotalTaskCount(activeSprints: SprintGroup[] | null): number {
    if (!activeSprints) return 0;
    return activeSprints.reduce((total, sprint) => total + sprint.tasks.length, 0);
  }

  buildColumns(sprint: SprintGroup): Column[] {
    const columnDefs: { key: ColumnKey; label: string }[] = [
      { key: 'OPEN', label: 'Open' },
      { key: 'TO_DO', label: 'TO_DO' },
      { key: 'IN_PROGRESS', label: 'In Progress' },
      { key: 'IN_TESTING', label: 'In Testing' },
      { key: 'DONE', label: 'Done' },
    ];
    return columnDefs.map(def => ({
      key: def.key,
      label: def.label,
      tasks: sprint.tasks.filter(t => t.status === def.key)
    }));
  }

  columnDropListIds(sprintId: number): string[] {
    return ['OPEN', 'TO_DO', 'IN_PROGRESS', 'IN_TESTING', 'DONE'].map(s => `col-${sprintId}-${s}`);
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

  getAssigneeInitials(userId?: number): string { return this.boardContext.getAssigneeInitials(userId); }
  getAssigneeName(userId?: number): string { return this.boardContext.getAssigneeName(userId); }

  openTaskDetail(task: TaskResponse): void { this.selectedTask = task; }
  closeTaskDetail(): void { this.selectedTask = null; }
  onTaskUpdatedFromPanel(updated: TaskResponse): void {
    this.selectedTask = updated;
    this.boardContext.refresh();
  }
}
