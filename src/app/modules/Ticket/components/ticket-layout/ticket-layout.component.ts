import { Component, HostListener } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router, RouterModule, RouterOutlet } from '@angular/router';

@Component({
  selector: 'app-ticket-layout',
  standalone: true,
  imports: [CommonModule, RouterModule, RouterOutlet],
  templateUrl: './ticket-layout.component.html',
  styleUrls: ['./ticket-layout.component.scss']
})
export class TicketLayoutComponent {
  showMyTasks = false;

  constructor(public router: Router) { }

  toggleMyTasks() {
    this.showMyTasks = !this.showMyTasks;
  }


  goToTaskHeader() {
    this.router.navigate(['/layout/ticket/taskcard']);

  }

  goToStatusCard() {
    this.router.navigate(['/layout/ticket/statuscard']);
  }

  goToCompleted() {
    this.router.navigate(['/layout/ticket/completed']);
  }

  goToPersonalList() {
    this.router.navigate(['/layout/ticket/personallist']);
  }

}
