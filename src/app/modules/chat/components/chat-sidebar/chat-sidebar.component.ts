import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { RouterLink, RouterLinkActive, RouterOutlet } from '@angular/router';
import { CalendarComponent } from '../calendar/calendar.component';
import { ActivityComponent } from '../activity/activity.component';
import { CallsComponent } from '../calls/calls.component';
import { Router } from '@angular/router';

@Component({
  selector: 'app-chat-sidebar',
  standalone: true,
  imports: [
    CommonModule,
    FormsModule,
    RouterLink,
    RouterLinkActive,
    RouterOutlet,
    CalendarComponent,
    ActivityComponent,
    CallsComponent,
  ],
  templateUrl: './chat-sidebar.component.html',
  styleUrls: ['./chat-sidebar.component.scss'],
})
export class ChatSidebarComponent implements OnInit {

  constructor(
    private router: Router
  ) {}

  loggedInUser: any = null;

  activeIcon = 'chatWorkspace';

  searchText = '';

  goBackHome(): void {
  this.router.navigate(['/']);
}

  ngOnInit(): void {

    this.initializeLoggedInUser();

  }


  initializeLoggedInUser(): void {

    const id =
      localStorage.getItem('loggedInId');

    const username =
      localStorage.getItem('loggedInUsername');


    if (id && username) {

      this.loggedInUser = {

        id: Number(id),

        username: username,

      };

      console.log(
        '✅ loggedInUser:',
        this.loggedInUser
      );

    } else {

      console.error(
        '❌ Missing loggedInId or loggedInUsername in localStorage'
      );

    }

  }


  setActiveIcon(icon: string): void {

    this.activeIcon = icon;

  }


  getLoggedInInitials(): string {

    const username =
      localStorage.getItem('loggedInUsername');


    if (!username) {

      return 'MR';

    }


    const name =
      username.trim();


    const parts =
      name
        .split(' ')
        .filter(part => part.length > 0);


    if (parts.length >= 2) {

      return (
        parts[0].charAt(0) +
        parts[1].charAt(0)
      ).toUpperCase();

    }


    return name
      .substring(0, 2)
      .toUpperCase();

  }

}