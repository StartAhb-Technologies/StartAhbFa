import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { TicketService } from 'src/app/core/services/Ticket/ticket.service';
import { Router } from '@angular/router';
import { UserService } from 'src/app/core/services/userservice/user.service';
import { AuthService } from 'src/app/core/services/authservice/auth.service';
import { FormsModule } from '@angular/forms';
import { TaskResponse } from 'src/app/models/Ticket.model';
import { TaskDetailPanelComponent } from "../task-detail-panel/task-detail-panel.component";

@Component({
  selector: 'app-personal-list',
  standalone: true,
  imports: [CommonModule, FormsModule, TaskDetailPanelComponent],
  templateUrl: './personal-list.component.html',
  styleUrl: './personal-list.component.scss'
})
export class PersonalListComponent implements OnInit {

  usersList: any[] = [];
  personalTasks: any[] = [];
  currentUserId: number = 0;
  usersMap: any = {};
  selectedTask: TaskResponse | null = null;

  tasks: any = {
    COMPLETE: [],
    IN_REVIEW: [],
    IN_PROGRESS: [],
    TO_DO: []
  };

  constructor(
    private ticketService: TicketService,
    private router: Router,
    private userService: UserService,
    private authService: AuthService
  ) { }

  ngOnInit(): void {
    const userId = this.authService.getUserId();

    console.log('Raw User ID:', userId);
    this.currentUserId = Number(userId);

    if (!this.currentUserId || isNaN(this.currentUserId)) {
      console.error('Invalid user ID:', userId);
    }

    this.loadUsers();
    this.loadTasks();
  }

  // ================= USERS =================
  loadUsers(): void {
    this.userService.getAllUsers().subscribe({
      next: (res: any) => {

        console.log("Users API:", res);

        // ✅ IMPORTANT
        this.usersList = Array.isArray(res) ? res : (res.data || []);

        // ✅ map names
        this.usersMap = {};
        this.usersList.forEach((u: any) => {
          this.usersMap[u.id] =
            `${u.firstName || ''} ${u.lastName || ''}`;
        });

        console.log("UsersList:", this.usersList);
      },
      error: (err) => {
        console.error('Error loading users:', err);
      }
    });
  }

  // ================= TASKS =================
  loadTasks(): void {
    this.ticketService.getRootTasks().subscribe({
      next: (res: any[]) => {

        this.personalTasks = [];

        res.forEach(task => {

          const createdBy = Number(task.createdBy);
          const assignedTo = Number(task.assignedTo);
          const dueDate = task.dueDate;
          const createdAt = task.createdAt;

          console.log('TASK CHECK:', {
            title: task.title,
            createdBy,
            assignedTo,
            currentUser: this.currentUserId
          });

          // Filter personal tasks
          if (
            createdBy === this.currentUserId &&
            assignedTo === this.currentUserId
          ) {

            this.personalTasks.push({
              ...task,
              assigneeName: 'You',
              dueDate: dueDate ? new Date(dueDate) : null,
              createdAt: createdAt,
              selectedUserId: assignedTo || null
            });

            console.log('Added Personal Task:', task.title);
          }

        });

        console.log('FINAL PERSONAL LIST:', this.personalTasks);
      },
      error: (err) => {
        console.error('Error loading personal tasks:', err);
      }
    });
  }

  // ================= ASSIGN =================
  assignTasks(taskId: number, userId: any): void {

    console.log("Task ID:", taskId);
    console.log("Selected User:", userId);

    if (!userId) return;

    this.ticketService.assignTask(taskId, Number(userId)).subscribe({
      next: () => {
        console.log('Assigned successfully');
      },
      error: (err: any) => {
        console.error('Assign failed', err);
      }
    });
  }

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
}