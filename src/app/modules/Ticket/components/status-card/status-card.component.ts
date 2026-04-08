import { CommonModule } from '@angular/common';
import { Component, OnInit } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Router, RouterModule } from "@angular/router";
import { TicketService } from 'src/app/core/services/Ticket/ticket.service';
import { TaskDetailPanelComponent } from "../task-detail-panel/task-detail-panel.component";
import { TaskResponse } from 'src/app/models/Ticket.model';

@Component({
  selector: 'app-status-card',
  standalone: true,
  imports: [FormsModule, CommonModule, RouterModule, TaskDetailPanelComponent],
  templateUrl: './status-card.component.html',
  styleUrl: './status-card.component.scss'
})
export class StatusCardComponent implements OnInit {

  openStatus: { [key: string]: boolean } = {};
  triggerAdd: boolean = false;
  isDrawerOpen = false;
  // ---- Task Detail Panel ----
  selectedTask: TaskResponse | null = null;


  // ✅ Use backend status directly (UPPERCASE)
  tasks: any = {
    COMPLETE: [],
    IN_REVIEW: [],
    IN_PROGRESS: [],
    TO_DO: []
  };

  constructor(
    private ticketService: TicketService,
    private router: Router
  ) { }

  ngOnInit(): void {
    this.loadTasks();
  }

  // ✅ Toggle section open/close
  toggle(status: string): void {
    this.openStatus[status] = !this.openStatus[status];
  }

  // ✅ Called from parent component
  openAddFromParent(): void {
    this.openStatus['TO_DO'] = true; // opens TODO section
  }

  // ✅ Load tasks from backend
  loadTasks(): void {
    this.ticketService.getRootTasks().subscribe({
      next: (res: any[]) => {

        this.tasks = {
          COMPLETE: [],
          IN_REVIEW: [],
          IN_PROGRESS: [],
          TO_DO: []
        };

        res.forEach(task => {

          // ✅ FIX: convert dueDate to Date
          if (task.dueDate) {
            task.dueDate = new Date(task.dueDate);
          }

          const status = task.status;

          if (this.tasks[status]) {
            this.tasks[status].push(task);
          }
        });

        console.log("Mapped Tasks:", this.tasks);
      },
      error: (err) => {
        console.error("Error loading tasks:", err);
      }
    });
  }

  // ✅ Navigate to Add Task page
  addTask(status?: string): void {
    this.router.navigate(
      ['/layout/ticket/raise'],
      status ? { queryParams: { status } } : {}
    );
  }

  // ---- Open panel when task is clicked ----
  openTask(task: TaskResponse) {
    this.selectedTask = task;
  }

  // ---- Close panel ----
  closePanel() {
    this.selectedTask = null;
  }

  // ---- Update task in list when status changes in panel ----
  onTaskUpdated(updatedTask: TaskResponse) {

    // 1. Remove task from all status lists
    Object.keys(this.tasks).forEach((status: string) => {
      this.tasks[status] = this.tasks[status].filter(
        (t: TaskResponse) => t.id !== updatedTask.id
      );
    });

    // 2. Add task to correct status list
    if (this.tasks[updatedTask.status]) {
      this.tasks[updatedTask.status].push(updatedTask);
    }

    // 3. Update selected task
    this.selectedTask = updatedTask;
  }
  // ✅ Counts (UPPERCASE keys)
  get completeCount(): number {
    return this.tasks.COMPLETE.length;
  }

  get reviewCount(): number {
    return this.tasks.IN_REVIEW.length;
  }

  get progressCount(): number {
    return this.tasks.IN_PROGRESS.length;
  }

  get todoCount(): number {
    return this.tasks.TO_DO.length;
  }


}