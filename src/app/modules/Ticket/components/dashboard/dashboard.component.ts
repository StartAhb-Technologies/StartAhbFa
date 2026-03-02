import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router } from '@angular/router';
import { TicketService } from 'src/app/core/services/Ticket/ticket.service';
import { TaskResponse } from 'src/app/models/Ticket.model';

@Component({
  selector: 'app-dashboard',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './dashboard.component.html',
  styleUrls: ['./dashboard.component.scss']
})
export class DashboardComponent implements OnInit {

  activeMenu = 'Tasks';
  activeTab = 'Scrum Updates';

  menuItems = ['Home', 'Tasks', 'Team', 'Help', 'Notifications'];
  tabs = ['Scrum Updates', 'Sheets', 'Project Details'];

  columns = ['TO_DO', 'IN_PROGRESS', 'IN_REVIEW', 'COMPLETE'];

  tasks: TaskResponse[] = [];

  // ✅ default view = LIST
  viewMode: 'list' | 'board' = 'list';

  constructor(
    private ticketService: TicketService,
    private router: Router   // ✅ FIX HERE
  ) {}

  ngOnInit(): void {
    this.loadTasks();
  }

  // ✅ BOTH global +Add Task & column +Add Task
  addTask(status?: string) {
    this.router.navigate(
      ['/layout/ticket/raise'],
      status ? { queryParams: { status } } : {}
    );
  }

  loadTasks() {
    this.ticketService.getRootTasks().subscribe({
      next: (data: TaskResponse[]) => this.tasks = data,
      error: (err) => console.error('Error loading tasks', err)
    });
  }

  getTasks(status: string) {
    return this.tasks.filter(task => task.status === status);
  }

  setActiveMenu(menu: string) {
    this.activeMenu = menu;
  }

  setActiveTab(tab: string) {
    this.activeTab = tab;
  }
}