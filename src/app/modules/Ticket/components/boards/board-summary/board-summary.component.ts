import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Observable, map } from 'rxjs';

import { BoardContextService } from 'src/app/core/services/Ticket/board-context.service';
import { BacklogResponse } from 'src/app/models/Board.model';

interface SummaryStats {
  totalTasks: number;
  toDo: number;
  inProgress: number;
  inReview: number;
  complete: number;
  totalStoryPoints: number;
  activeSprintName: string | null;
  sprintCount: number;
  backlogCount: number;
}

@Component({
  selector: 'app-board-summary',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './board-summary.component.html',
  styleUrl: './board-summary.component.scss'
})
export class BoardSummaryComponent {

  stats$: Observable<SummaryStats | null> = this.boardContext.backlog$.pipe(
    map((backlog: BacklogResponse | null) => backlog ? this.computeStats(backlog) : null)
  );

  constructor(public boardContext: BoardContextService) {}

  private computeStats(backlog: BacklogResponse): SummaryStats {
    const allTasks = [
      ...backlog.sprints.flatMap(s => s.tasks),
      ...backlog.backlog.tasks
    ];

    const activeSprint = backlog.sprints.find(s => s.status === 'ACTIVE');

    return {
      totalTasks: allTasks.length,
      toDo: allTasks.filter(t => t.status === 'TO_DO').length,
      inProgress: allTasks.filter(t => t.status === 'IN_PROGRESS').length,
      inReview: allTasks.filter(t => t.status === 'IN_REVIEW').length,
      complete: allTasks.filter(t => t.status === 'COMPLETE').length,
      totalStoryPoints: allTasks.reduce((sum, t) => sum + (t.storyPoints || 0), 0),
      activeSprintName: activeSprint ? activeSprint.name : null,
      sprintCount: backlog.sprints.length,
      backlogCount: backlog.backlog.tasks.length
    };
  }

  /** Simple percentage for the little progress bar, guarded against divide-by-zero. */
  percent(part: number, total: number): number {
    return total === 0 ? 0 : Math.round((part / total) * 100);
  }
}
