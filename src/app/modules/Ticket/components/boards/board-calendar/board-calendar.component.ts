import { CommonModule } from '@angular/common';
import {
  Component,
  OnDestroy,
  OnInit
} from '@angular/core';

import {
  FormsModule
} from '@angular/forms';

import {
  Subscription
} from 'rxjs';

import {
  BoardContextService
} from 'src/app/core/services/Ticket/board-context.service';


interface CalendarTask {

  id: number;

  title: string;

  dueDate?: string | Date | null;

  status?: string;

  priority?: string;

  type?: string;

  taskType?: string;

  issueType?: string;

  assignee?: any;

  assigneeName?: string;

  assigneeUsername?: string;

}


@Component({
  selector: 'app-board-calendar',

  standalone: true,

  imports: [
    CommonModule,
    FormsModule
  ],

  templateUrl:
    './board-calendar.component.html',

  styleUrl:
    './board-calendar.component.scss'
})
export class BoardCalendarComponent
  implements OnInit, OnDestroy {


  /* =========================================
     CURRENT MONTH
  ========================================= */

  currentDate = new Date();

  months: string[] = [
  'January',
  'February',
  'March',
  'April',
  'May',
  'June',
  'July',
  'August',
  'September',
  'October',
  'November',
  'December'
];

selectedMonthIndex = this.currentDate.getMonth();


  selectedDate: Date | null = null;


  calendarDays: Date[] = [];


  /* =========================================
     TASKS
  ========================================= */

  tasks: CalendarTask[] = [];


  filteredTasks: CalendarTask[] = [];


  /* =========================================
     FILTERS
  ========================================= */

  searchTerm = '';


  selectedAssignee = 'ALL';


  selectedType = 'ALL';


  selectedStatus = 'ALL';


  showFilters = false;
showViewMenu = false;

  /* =========================================
     DROPDOWN OPTIONS
  ========================================= */

  assignees: string[] = [];

  taskTypes: string[] = [];

  statuses: string[] = [];


  /* =========================================
     WEEK
     
     Figma screenshot starts Monday.
  ========================================= */

  weekDays = [
    'Mon',
    'Tue',
    'Wed',
    'Thu',
    'Fri',
    'Sat',
    'Sun'
  ];


  private backlogSubscription?: Subscription;


  constructor(
    public boardContext: BoardContextService
  ) {}


  ngOnInit(): void {

    this.generateCalendar();


    this.backlogSubscription =
      this.boardContext.backlog$
        .subscribe(
          (backlog: any) => {

            if (!backlog) {

              this.tasks = [];

              this.filteredTasks = [];

              this.buildFilterOptions();

              return;
            }


            const tasks =
              backlog.tasks ||
              backlog.items ||
              backlog ||
              [];


            this.tasks =
              Array.isArray(tasks)
                ? tasks.map(
                    (task: any) => ({

                      id: task.id,

                      title:
                        task.title ||
                        task.name ||
                        'Untitled task',

                      dueDate:
                        task.dueDate ||
                        task.due_date ||
                        null,

                      status:
                        task.status,

                      priority:
                        task.priority,

                      type:
                        task.type ||
                        task.taskType ||
                        task.task_type ||
                        task.issueType ||
                        task.issue_type ||
                        'Task',

                      taskType:
                        task.taskType,

                      issueType:
                        task.issueType,

                      assignee:
                        task.assignee,

                      assigneeName:
                        task.assigneeName,

                      assigneeUsername:
                        task.assigneeUsername

                    })
                  )
                : [];


            this.buildFilterOptions();

            this.applyFilters();

          }
        );

  }


  ngOnDestroy(): void {

    this.backlogSubscription?.unsubscribe();

  }


  /* =========================================
     BUILD FILTER OPTIONS
  ========================================= */

  private buildFilterOptions(): void {

    const typeSet =
      new Set<string>();

    const statusSet =
      new Set<string>();

    const assigneeSet =
      new Set<string>();


    this.tasks.forEach(
      (task: CalendarTask) => {

        const type =
          this.getTaskType(task);

        if (type) {
          typeSet.add(type);
        }


        if (task.status) {

          statusSet.add(
            String(task.status)
          );

        }


        const assignee =
          this.getAssigneeName(task);

        if (assignee) {

          assigneeSet.add(
            assignee
          );

        }

      }
    );


    this.taskTypes =
      Array.from(typeSet)
        .sort();


    this.statuses =
      Array.from(statusSet)
        .sort();


    this.assignees =
      Array.from(assigneeSet)
        .sort();

  }


  /* =========================================
     FILTER TASKS
  ========================================= */

  applyFilters(): void {

    const search =
      this.searchTerm
        .trim()
        .toLowerCase();


    this.filteredTasks =
      this.tasks.filter(
        (task: CalendarTask) => {


          /* Search */

          if (search) {

            const title =
              String(
                task.title || ''
              ).toLowerCase();


            if (
              !title.includes(search)
            ) {

              return false;

            }

          }


          /* Assignee */

          if (
            this.selectedAssignee !== 'ALL'
          ) {

            const assignee =
              this.getAssigneeName(task);


            if (
              assignee !==
              this.selectedAssignee
            ) {

              return false;

            }

          }


          /* Type */

          if (
            this.selectedType !== 'ALL'
          ) {

            const type =
              this.getTaskType(task);


            if (
              type !==
              this.selectedType
            ) {

              return false;

            }

          }


          /* Status */

          if (
            this.selectedStatus !== 'ALL'
          ) {

            const status =
              String(
                task.status || ''
              );


            if (
              status !==
              this.selectedStatus
            ) {

              return false;

            }

          }


          return true;

        }
      );

  }


  /* =========================================
     CLEAR FILTERS
  ========================================= */

  clearFilters(): void {

    this.searchTerm = '';

    this.selectedAssignee = 'ALL';

    this.selectedType = 'ALL';

    this.selectedStatus = 'ALL';

    this.applyFilters();

  }

  toggleViewMenu(): void {
  this.showViewMenu = !this.showViewMenu;
}


  /* =========================================
     CALENDAR GENERATION
     
     Monday → Sunday
     
     Always 6 rows = 42 cells,
     like Jira month view.
  ========================================= */

  generateCalendar(): void {

    const year =
      this.currentDate.getFullYear();

    const month =
      this.currentDate.getMonth();


    const firstDay =
      new Date(
        year,
        month,
        1
      );


    const lastDay =
      new Date(
        year,
        month + 1,
        0
      );


    /*
     * JavaScript:
     *
     * Sunday = 0
     * Monday = 1
     *
     * Convert so Monday = 0.
     */

    const startDay =
      (firstDay.getDay() + 6) % 7;


    const totalDays =
      lastDay.getDate();


    this.calendarDays = [];


    /* Previous month */

    for (
      let i = startDay - 1;
      i >= 0;
      i--
    ) {

      this.calendarDays.push(
        new Date(
          year,
          month,
          -i
        )
      );

    }


    /* Current month */

    for (
      let day = 1;
      day <= totalDays;
      day++
    ) {

      this.calendarDays.push(
        new Date(
          year,
          month,
          day
        )
      );

    }


    /* Next month */

    let nextDay = 1;


    while (
      this.calendarDays.length < 42
    ) {

      this.calendarDays.push(
        new Date(
          year,
          month + 1,
          nextDay++
        )
      );

    }

  }


  /* =========================================
     PREVIOUS MONTH
  ========================================= */

  previousMonth(): void {

  this.currentDate = new Date(
    this.currentDate.getFullYear(),
    this.currentDate.getMonth() - 1,
    1
  );

  this.selectedMonthIndex = this.currentDate.getMonth();

  this.generateCalendar();
}

  /* =========================================
   SELECT MONTH
========================================= */

selectMonth(index: number): void {

  if (index < 0 || index > 11) {
    return;
  }

  this.selectedMonthIndex = index;

  this.currentDate = new Date(
    this.currentDate.getFullYear(),
    index,
    1
  );

  this.selectedDate = null;

  this.generateCalendar();
}


  /* =========================================
     NEXT MONTH
  ========================================= */

 nextMonth(): void {

  this.currentDate = new Date(
    this.currentDate.getFullYear(),
    this.currentDate.getMonth() + 1,
    1
  );

  this.selectedMonthIndex = this.currentDate.getMonth();

  this.generateCalendar();
}


  /* =========================================
     TODAY
  ========================================= */

  goToToday(): void {

  const today = new Date();

  this.currentDate = new Date(
    today.getFullYear(),
    today.getMonth(),
    1
  );

  this.selectedMonthIndex = today.getMonth();

  this.selectedDate = new Date();

  this.generateCalendar();
}


  /* =========================================
     SELECT DATE
  ========================================= */

  selectDate(
    date: Date
  ): void {

    this.selectedDate =
      date;

  }


  /* =========================================
     CURRENT MONTH CHECK
  ========================================= */

  isCurrentMonth(
    date: Date
  ): boolean {

    return (
      date.getMonth() ===
        this.currentDate.getMonth() &&

      date.getFullYear() ===
        this.currentDate.getFullYear()
    );

  }


  /* =========================================
     TODAY CHECK
  ========================================= */

  isToday(
    date: Date
  ): boolean {

    const today =
      new Date();


    return (

      date.getDate() ===
        today.getDate() &&

      date.getMonth() ===
        today.getMonth() &&

      date.getFullYear() ===
        today.getFullYear()

    );

  }


  /* =========================================
     TASKS FOR DATE
  ========================================= */

  getTasksForDate(
    date: Date
  ): CalendarTask[] {

    return this.filteredTasks
      .filter(
        (task: CalendarTask) => {

          if (!task.dueDate) {

            return false;

          }


          const taskDate =
            new Date(
              task.dueDate
            );


          return (

            taskDate.getDate() ===
              date.getDate() &&

            taskDate.getMonth() ===
              date.getMonth() &&

            taskDate.getFullYear() ===
              date.getFullYear()

          );

        }
      );

  }


  /* =========================================
     MONTH NAME
  ========================================= */

  get monthName(): string {

    return this.currentDate
      .toLocaleDateString(
        'en-US',
        {
          month: 'short',
          year: 'numeric'
        }
      );

  }


  /* =========================================
     FULL MONTH NAME
  ========================================= */

  get fullMonthName(): string {

    return this.currentDate
      .toLocaleDateString(
        'en-US',
        {
          month: 'long',
          year: 'numeric'
        }
      );

  }


  /* =========================================
     TASK TYPE
  ========================================= */

  getTaskType(
    task: CalendarTask
  ): string {

    return (
      task.type ||
      task.taskType ||
      task.issueType ||
      'Task'
    );

  }


  /* =========================================
     ASSIGNEE
  ========================================= */

  getAssigneeName(
    task: CalendarTask
  ): string {

    if (task.assigneeName) {

      return task.assigneeName;

    }


    if (task.assigneeUsername) {

      return task.assigneeUsername;

    }


    if (
      typeof task.assignee === 'string'
    ) {

      return task.assignee;

    }


    if (
      task.assignee &&
      typeof task.assignee === 'object'
    ) {

      return (
        task.assignee.name ||
        task.assignee.username ||
        task.assignee.email ||
        ''
      );

    }


    return '';

  }


  /* =========================================
     TYPE CLASS
  ========================================= */

  getTaskTypeClass(
    task: CalendarTask
  ): string {

    const type =
      this.getTaskType(task)
        .toLowerCase()
        .replace(/\s+/g, '-');


    if (
      type.includes('story')
    ) {

      return 'story';

    }


    if (
      type.includes('bug')
    ) {

      return 'bug';

    }


    if (
      type.includes('epic')
    ) {

      return 'epic';

    }


    if (
      type.includes('milestone')
    ) {

      return 'milestone';

    }


    if (
      type.includes('automation')
    ) {

      return 'automation';

    }


    return 'task';

  }


  /* =========================================
     TYPE ICON
  ========================================= */

  getTaskTypeIcon(
    task: CalendarTask
  ): string {

    const type =
      this.getTaskType(task)
        .toLowerCase();


    if (
      type.includes('story')
    ) {

      return 'description';

    }


    if (
      type.includes('bug')
    ) {

      return 'bug_report';

    }


    if (
      type.includes('epic')
    ) {

      return 'diamond';

    }


    if (
      type.includes('milestone')
    ) {

      return 'flag';

    }


    if (
      type.includes('automation')
    ) {

      return 'bolt';

    }


    return 'check_box';

  }


  /* =========================================
     TRACK DATE
  ========================================= */

  trackByDate(
    index: number,
    date: Date
  ): string {

    return date.toISOString();

  }


  /* =========================================
     TRACK TASK
  ========================================= */

  trackByTask(
    index: number,
    task: CalendarTask
  ): number {

    return task.id;

  }

}