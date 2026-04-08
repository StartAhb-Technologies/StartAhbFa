import { Component, ViewChild } from '@angular/core';
import { UserService } from 'src/app/core/services/userservice/user.service';
import { StatusCardComponent } from "../status-card/status-card.component";
import { PersonalListComponent } from "../personal-list/personal-list.component";
import { CommonModule } from '@angular/common';

@Component({
  selector: 'app-task-card',
  standalone: true,
  imports: [StatusCardComponent, PersonalListComponent, CommonModule],
  templateUrl: './task-card.component.html',
  styleUrl: './task-card.component.scss'
})
export class TaskCardComponent {
  greeting: string = '';
  userData: any = null;
  isLoading: boolean = true;
  isAssignedExpanded = false;
  isPersonalExpanded = false;

  constructor(
    private userService: UserService
  ) { }

  ngOnInit() {
    this.updateGreeting();

    setInterval(() => {
      this.updateGreeting();
    }, 60000); // every 1 min

    this.loadUserProfile();
  }

  @ViewChild(StatusCardComponent) statusCard!: StatusCardComponent;

  openAddTask() {
    this.statusCard.openAddFromParent();
  }

  updateGreeting() {
    const hour = new Date().getHours();

    if (hour < 12) {
      this.greeting = 'Good morning';
    } else if (hour < 17) {
      this.greeting = 'Good afternoon';
    } else {
      this.greeting = 'Good evening';
    }
  }

  loadUserProfile() {
    this.userService.getUserProfile().subscribe(
      (data) => {
        if (data) {
          this.userData = data;
        }
        this.isLoading = false;
      },
      (error) => {
        console.error('Error loading profile data', error);
        this.isLoading = false;
      }
    );
  }

  toggleAssigned(): void {
    this.isAssignedExpanded = !this.isAssignedExpanded;
  }

  togglePersonal(): void {
   this.isPersonalExpanded = !this.isPersonalExpanded;
  }
}
