import { CommonModule } from '@angular/common';
import { Component } from '@angular/core';
import { map } from 'rxjs/operators';
import { BoardContextService } from 'src/app/core/services/Ticket/board-context.service';

interface BoardStats {
  totalTasks: number;

  completed: number;
  updated: number;
  created: number;
  dueSoon: number;

  sprintCount: number;
  backlogCount: number;
  totalStoryPoints: number;

  activeSprintName: string | null;

  toDo: number;
  inProgress: number;
  inReview: number;
  complete: number;

  lowPriority: number;
  mediumPriority: number;
  highPriority: number;
  highestPriority: number;

  taskTypes: {
    type: string;
    count: number;
  }[];

  recentTasks: any[];
}

@Component({
  selector: 'app-board-summary',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './board-summary.component.html',
  styleUrl: './board-summary.component.scss'
})
export class BoardSummaryComponent {

  isAutomationsOpen = false;

  openAutomations(): void {
    this.isAutomationsOpen = true;
  }

  closeAutomations(): void {
    this.isAutomationsOpen = false;
  }

  stats$ = this.boardContext.backlog$.pipe(

    map((backlog: any): BoardStats => {

      const tasks =
        backlog?.tasks ||
        backlog?.items ||
        [];

      const taskList = Array.isArray(tasks)
        ? tasks
        : [];

      const totalTasks = taskList.length;

      /*
       * -----------------------------
       * STATUS
       * -----------------------------
       */

      const toDo = taskList.filter(
        (task: any) =>
          this.normalizeStatus(
            task.status
          ) === 'TODO'
      ).length;

      const inProgress = taskList.filter(
        (task: any) =>
          this.normalizeStatus(
            task.status
          ) === 'IN_PROGRESS'
      ).length;

      const inReview = taskList.filter(
        (task: any) =>
          this.normalizeStatus(
            task.status
          ) === 'IN_REVIEW'
      ).length;

      const complete = taskList.filter(
        (task: any) =>
          this.isCompleted(task)
      ).length;


      /*
       * -----------------------------
       * COMPLETED
       * -----------------------------
       */

      const completed = complete;


      /*
       * -----------------------------
       * CREATED
       *
       * Tickets created recently.
       * -----------------------------
       */

      const created = taskList.filter(
        (task: any) =>
          this.isCreatedRecently(task)
      ).length;


      /*
       * -----------------------------
       * UPDATED
       *
       * Tickets updated recently.
       * -----------------------------
       */

      const updated = taskList.filter(
        (task: any) =>
          this.isUpdatedRecently(task)
      ).length;


      /*
       * -----------------------------
       * DUE SOON
       *
       * Due within the next 7 days.
       * -----------------------------
       */

      const dueSoon = taskList.filter(
        (task: any) =>
          this.isDueSoon(task)
      ).length;


      /*
       * -----------------------------
       * STORY POINTS
       * -----------------------------
       */

      const totalStoryPoints =
        taskList.reduce(
          (total: number, task: any) =>
            total +
            (
              Number(
                task.storyPoints ??
                task.story_points ??
                0
              ) || 0
            ),
          0
        );


      /*
       * -----------------------------
       * BACKLOG
       * -----------------------------
       */

      const backlogCount =
        taskList.filter(
          (task: any) =>
            !task.sprintId &&
            !task.sprint_id
        ).length;


      /*
       * -----------------------------
       * SPRINTS
       * -----------------------------
       */

      const sprintNames = taskList
        .map(
          (task: any) =>
            task.sprintName ??
            task.sprint_name
        )
        .filter(
          (name: any) =>
            !!name
        );

      const uniqueSprints = [
        ...new Set(sprintNames)
      ];


      const activeSprintTask =
        taskList.find(
          (task: any) =>
            this.normalizeStatus(
              task.sprintStatus ??
              task.sprint_status
            ) === 'ACTIVE'
        );


      const activeSprintName =
        activeSprintTask?.sprintName ??
        activeSprintTask?.sprint_name ??
        null;


      /*
       * -----------------------------
       * PRIORITY
       * -----------------------------
       */

      const lowPriority =
        taskList.filter(
          (task: any) =>
            this.normalizePriority(
              task.priority
            ) === 'LOW'
        ).length;

      const mediumPriority =
        taskList.filter(
          (task: any) =>
            this.normalizePriority(
              task.priority
            ) === 'MEDIUM'
        ).length;

      const highPriority =
        taskList.filter(
          (task: any) =>
            this.normalizePriority(
              task.priority
            ) === 'HIGH'
        ).length;

      const highestPriority =
        taskList.filter(
          (task: any) =>
            this.normalizePriority(
              task.priority
            ) === 'HIGHEST'
        ).length;


      /*
       * -----------------------------
       * TYPES OF WORK
       * -----------------------------
       */

      const typeMap =
        new Map<string, number>();

      taskList.forEach(
        (task: any) => {

          const type =
            task.type ??
            task.taskType ??
            task.task_type ??
            task.issueType ??
            task.issue_type ??
            'Task';

          const normalizedType =
            String(type)
              .trim() || 'Task';

          typeMap.set(
            normalizedType,
            (typeMap.get(normalizedType) || 0) + 1
          );
        }
      );

      const taskTypes =
        Array.from(
          typeMap.entries()
        )
        .map(
          ([type, count]) => ({
            type,
            count
          })
        )
        .sort(
          (a, b) =>
            b.count - a.count
        );


      /*
       * -----------------------------
       * RECENT ACTIVITY
       * -----------------------------
       */

      const recentTasks =
        [...taskList]
          .sort(
            (a: any, b: any) => {

              const dateA =
                new Date(
                  a.updatedAt ??
                  a.updated_at ??
                  a.createdAt ??
                  a.created_at ??
                  0
                ).getTime();

              const dateB =
                new Date(
                  b.updatedAt ??
                  b.updated_at ??
                  b.createdAt ??
                  b.created_at ??
                  0
                ).getTime();

              return dateB - dateA;
            }
          )
          .slice(0, 5);


      return {

        totalTasks,

        completed,
        updated,
        created,
        dueSoon,

        sprintCount:
          uniqueSprints.length,

        backlogCount,

        totalStoryPoints,

        activeSprintName,

        toDo,
        inProgress,
        inReview,
        complete,

        lowPriority,
        mediumPriority,
        highPriority,
        highestPriority,

        taskTypes,

        recentTasks

      };

    })

  );


  constructor(
    public boardContext: BoardContextService
  ) {}


  /*
   * --------------------------------
   * STATUS NORMALIZATION
   * --------------------------------
   */

  private normalizeStatus(
    status: any
  ): string {

    if (!status) {
      return '';
    }

    return String(status)
      .trim()
      .toUpperCase()
      .replace(/[\s-]+/g, '_');
  }


  /*
   * --------------------------------
   * PRIORITY NORMALIZATION
   * --------------------------------
   */

  private normalizePriority(
    priority: any
  ): string {

    if (!priority) {
      return '';
    }

    return String(priority)
      .trim()
      .toUpperCase()
      .replace(/[\s-]+/g, '_');
  }


  /*
   * --------------------------------
   * COMPLETED CHECK
   * --------------------------------
   */

  private isCompleted(
    task: any
  ): boolean {

    const status =
      this.normalizeStatus(
        task.status
      );

    return (
      status === 'COMPLETE' ||
      status === 'COMPLETED' ||
      status === 'DONE'
    );
  }


  /*
   * --------------------------------
   * CREATED RECENTLY
   *
   * Last 7 days
   * --------------------------------
   */

  private isCreatedRecently(
    task: any
  ): boolean {

    const value =
      task.createdAt ??
      task.created_at ??
      task.creationDate ??
      task.creation_date;

    if (!value) {
      return false;
    }

    const created =
      new Date(value).getTime();

    if (Number.isNaN(created)) {
      return false;
    }

    const now =
      Date.now();

    const sevenDays =
      7 * 24 * 60 * 60 * 1000;

    return (
      created >= now - sevenDays &&
      created <= now
    );
  }


  /*
   * --------------------------------
   * UPDATED RECENTLY
   *
   * Last 7 days
   * --------------------------------
   */

  private isUpdatedRecently(
    task: any
  ): boolean {

    const value =
      task.updatedAt ??
      task.updated_at ??
      task.modifiedAt ??
      task.modified_at;

    if (!value) {
      return false;
    }

    const updated =
      new Date(value).getTime();

    if (Number.isNaN(updated)) {
      return false;
    }

    const now =
      Date.now();

    const sevenDays =
      7 * 24 * 60 * 60 * 1000;

    return (
      updated >= now - sevenDays &&
      updated <= now
    );
  }


  /*
   * --------------------------------
   * DUE SOON
   *
   * Next 7 days
   * --------------------------------
   */

  private isDueSoon(
    task: any
  ): boolean {

    const value =
      task.dueDate ??
      task.due_date;

    if (!value) {
      return false;
    }

    const due =
      new Date(value).getTime();

    if (Number.isNaN(due)) {
      return false;
    }

    const now =
      Date.now();

    const sevenDays =
      7 * 24 * 60 * 60 * 1000;

    return (
      due >= now &&
      due <= now + sevenDays
    );
  }


  /*
   * --------------------------------
   * PERCENTAGE
   * --------------------------------
   */

  percent(
    value: number,
    total: number
  ): number {

    if (
      !total ||
      total <= 0
    ) {
      return 0;
    }

    return Math.round(
      (value / total) * 100
    );
  }


  /*
   * --------------------------------
   * PRIORITY PERCENTAGE
   * --------------------------------
   */

  priorityPercent(
    value: number,
    stats: BoardStats
  ): number {

    const total =
      stats.lowPriority +
      stats.mediumPriority +
      stats.highPriority +
      stats.highestPriority;

    return this.percent(
      value,
      total
    );
  }


  /*
   * --------------------------------
   * TYPE PERCENTAGE
   * --------------------------------
   */

  typePercent(
    count: number,
    stats: BoardStats
  ): number {

    return this.percent(
      count,
      stats.totalTasks
    );
  }


  /*
   * --------------------------------
   * DATE FORMATTING
   * --------------------------------
   */

  formatDate(
    value: any
  ): string {

    if (!value) {
      return '';
    }

    const date =
      new Date(value);

    if (
      Number.isNaN(
        date.getTime()
      )
    ) {
      return '';
    }

    return date.toLocaleDateString(
      'en-US',
      {
        month: 'short',
        day: 'numeric'
      }
    );
  }

}