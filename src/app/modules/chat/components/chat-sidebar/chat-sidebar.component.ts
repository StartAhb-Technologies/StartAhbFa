//import { Component, OnInit } from '@angular/core';
// import { CommonModule } from '@angular/common';
// import { FormsModule } from '@angular/forms';
// import { RouterLink, RouterLinkActive, RouterOutlet } from '@angular/router';
// import { CalendarComponent } from '../calendar/calendar.component';
// import { ActivityComponent } from '../activity/activity.component';
// import { CallsComponent } from '../calls/calls.component';
// import { Router } from '@angular/router';

// @Component({
//   selector: 'app-chat-sidebar',
//   standalone: true,
//   imports: [
//     CommonModule,
//     FormsModule,
//     RouterLink,
//     RouterLinkActive,
//     RouterOutlet,
//     CalendarComponent,
//     ActivityComponent,
//     CallsComponent,
//   ],
//   templateUrl: './chat-sidebar.component.html',
//   styleUrls: ['./chat-sidebar.component.scss'],
// })
// export class ChatSidebarComponent implements OnInit {

//   constructor(
//     private router: Router
//   ) {}

//   loggedInUser: any = null;

//   activeIcon = 'chatWorkspace';

//   searchText = '';

//   goBackHome(): void {
//   this.router.navigate(['/']);
// }

//   ngOnInit(): void {

//     this.initializeLoggedInUser();

//   }


//     initializeLoggedInUser(): void {
//     const id =
//       localStorage.getItem('loggedInId') ||
//       localStorage.getItem('userId');

//     const username =
//       localStorage.getItem('loggedInUsername') || 'User';

//     if (id) {
//       this.loggedInUser = {
//         id: Number(id),
//         username: username
//       };
//       console.log('✅ loggedInUser:', this.loggedInUser);
//     } else {
//       console.error('❌ Missing userId in localStorage');
//     }
//   }


//   setActiveIcon(icon: string): void {

//     this.activeIcon = icon;

//   }


//   getLoggedInInitials(): string {

//     const username =
//       localStorage.getItem('loggedInUsername');


//     if (!username) {

//       return 'MR';

//     }


//     const name =
//       username.trim();


//     const parts =
//       name
//         .split(' ')
//         .filter(part => part.length > 0);


//     if (parts.length >= 2) {

//       return (
//         parts[0].charAt(0) +
//         parts[1].charAt(0)
//       ).toUpperCase();

//     }


//     return name
//       .substring(0, 2)
//       .toUpperCase();

//   }

// }

import { Component, OnDestroy, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { RouterLink, RouterLinkActive, RouterOutlet } from '@angular/router';
import { CalendarComponent } from '../calendar/calendar.component';
import { ActivityComponent } from '../activity/activity.component';
import { CallsComponent } from '../calls/calls.component';
import { Router } from '@angular/router';
import { Subject, takeUntil } from 'rxjs';
import { ChatService, PresenceStatus, presenceCssClass } from '../chat.service';
import { AuthService } from 'src/app/core/services/authservice/auth.service';

export interface StatusOption {
  value: PresenceStatus;
  label: string;
  cssClass: string;
}

export const STATUS_OPTIONS: StatusOption[] = [
  { value: 'AVAILABLE', label: 'Available', cssClass: presenceCssClass('AVAILABLE') },
  { value: 'BUSY', label: 'Busy', cssClass: presenceCssClass('BUSY') },
  { value: 'DO_NOT_DISTURB', label: 'Do not disturb', cssClass: presenceCssClass('DO_NOT_DISTURB') },
  { value: 'BE_RIGHT_BACK', label: 'Be right back', cssClass: presenceCssClass('BE_RIGHT_BACK') },
  { value: 'AWAY', label: 'Away', cssClass: presenceCssClass('AWAY') },
  { value: 'OFFLINE', label: 'Appear offline', cssClass: presenceCssClass('OFFLINE') },
];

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
export class ChatSidebarComponent implements OnInit, OnDestroy {

  private readonly destroy$ = new Subject<void>();

  constructor(
    private router: Router,
    private chatService: ChatService,
    private authService: AuthService,
  ) {}

  loggedInUser: any = null;
  activeIcon = 'chatWorkspace';
  searchText = '';

  readonly statusOptions = STATUS_OPTIONS;
  statusMenuOpen = false;
  currentStatus: PresenceStatus = 'AVAILABLE';
  private currentUserId: number | null = null;

  get currentStatusOption(): StatusOption {
    return this.statusOptions.find((o) => o.value === this.currentStatus) ?? this.statusOptions[0];
  }

  toggleStatusMenu(): void {
    this.statusMenuOpen = !this.statusMenuOpen;
  }

  closeStatusMenu(): void {
    this.statusMenuOpen = false;
  }

  selectStatus(status: PresenceStatus): void {
    this.currentStatus = status;
    this.chatService.setPresence(status);
    this.statusMenuOpen = false;
  }

  ngOnDestroy(): void {
    this.destroy$.next();
    this.destroy$.complete();
  }

  goBackHome(): void {
    this.router.navigate(['/']);
  }

  ngOnInit(): void {
    this.initializeLoggedInUser();

    const rawId = this.authService.getUserId();
    this.currentUserId = rawId ? Number(rawId) : null;
    this.currentStatus = this.chatService.getMyStatus();

    this.chatService.presence$
      .pipe(takeUntil(this.destroy$))
      .subscribe((evt) => {
        if (evt.userId === this.currentUserId) {
          this.currentStatus = evt.status;
        }
      });
  }

  initializeLoggedInUser(): void {
    const id = localStorage.getItem('loggedInId') || localStorage.getItem('userId');
    const username = localStorage.getItem('loggedInUsername') || 'User';

    if (id) {
      this.loggedInUser = { id: Number(id), username: username };
      console.log('✅ loggedInUser:', this.loggedInUser);
    } else {
      console.error('❌ Missing userId in localStorage');
    }
  }

  setActiveIcon(icon: string): void {
    this.activeIcon = icon;
  }

  getLoggedInInitials(): string {
    const username = localStorage.getItem('loggedInUsername');
    if (!username) {
      return 'MR';
    }
    const name = username.trim();
    const parts = name.split(' ').filter(part => part.length > 0);
    if (parts.length >= 2) {
      return (parts[0].charAt(0) + parts[1].charAt(0)).toUpperCase();
    }
    return name.substring(0, 2).toUpperCase();
  }
}