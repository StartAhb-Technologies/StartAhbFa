import { Component, OnInit } from '@angular/core';
import { RouterModule, Router, NavigationEnd } from '@angular/router';
import { CommonModule } from '@angular/common';
import { MatIconModule } from '@angular/material/icon';
import { TokenService } from 'src/app/core/services/tokenservice/token.service';
import { jwtDecode } from 'jwt-decode';
import { Role } from 'src/app/role/role.enum';
import { filter } from 'rxjs/operators';

import { TimesheetSubNavComponent } from '../timesheet-sub-nav/timesheet-sub-nav.component';
import { LeaveSubNavComponent } from 'src/app/modules/leave-management/component/leave-sub-nav/leave-sub-nav.component';

@Component({
  selector: 'app-timesheet-navbar',
  standalone: true,
  imports: [RouterModule, CommonModule, MatIconModule, TimesheetSubNavComponent, LeaveSubNavComponent],
  templateUrl: './timesheet-navbar.component.html', 
  styleUrls: ['./timesheet-navbar.component.scss']
})
export class TimesheetNavbarComponent implements OnInit {
  public topNavbarVisible: boolean = true;
  public currentUserRoles: string[] = [];
  public activeTab: string = 'home';
  public activeSubTab: string = 'attendance';
  public activeLeaveSubTab: string = 'apply-leave';

  constructor(
    private tokenService: TokenService,
    private router: Router
  ) {}

  public setActiveTab(tabId: string): void {
    this.activeTab = tabId;
    switch (tabId) {
      case 'home':
        this.router.navigate(['/layout/timesheet/homepage']);
        break;
      case 'timesheet':
        this.router.navigate(['/layout/timesheet/attendance']);
        break;
      case 'leave':
        this.router.navigate(['/layout/timesheet/leave/apply']);
        break;
      case 'calendar':
        this.router.navigate(['/layout/timesheet/calendar']);
        break;
      case 'team':
        this.router.navigate(['/layout/timesheet/teams']);
        break;
      case 'manager':
        this.router.navigate(['/layout/timesheet/approve-timesheet']);
        break;
      case 'profile':
        this.router.navigate(['/layout/timesheet/profile']);
        break;
      default:
        break;
    }
  }

  public onTimesheetSubTabChange(subTab: string): void {
    this.activeSubTab = subTab;
    if (subTab === 'attendance') {
      this.router.navigate(['/layout/timesheet/attendance']);
    } else if (subTab === 'timelog' || subTab === 'time-log') {
      this.router.navigate(['/layout/timesheet/time-log']);
    } else if (subTab === 'timesheets') {
      this.router.navigate(['/layout/timesheet/timesheets']);
    }
  }

  public onLeaveSubTabChange(subTab: string): void {
    this.activeLeaveSubTab = subTab;
    if (subTab === 'apply-leave' || subTab === 'apply') {
      this.router.navigate(['/layout/timesheet/leave/apply']);
    } else if (subTab === 'my-requests') {
      this.router.navigate(['/layout/timesheet/leave/my-requests']);
    } else if (subTab === 'reports') {
      this.router.navigate(['/layout/timesheet/leave/reports']);
    }
  }

  ngOnInit(): void {
    this.syncTabWithUrl(this.router.url);

    this.router.events.pipe(
      filter(event => event instanceof NavigationEnd)
    ).subscribe((event: any) => {
      this.syncTabWithUrl(event.urlAfterRedirects || event.url);
    });

    const token = this.tokenService.getAccessToken();

    if (token) {
      try {
        const decoded: any = jwtDecode(token);
        this.currentUserRoles = this.extractRoles(decoded);
      } catch (error) {
        console.error('Error decoding token:', error);
        this.currentUserRoles = [];
      }
    } else {
      console.warn('No access token found');
    }
  }

  private syncTabWithUrl(url: string): void {
    if (url.includes('/homepage')) {
      this.activeTab = 'home';
    } else if (url.includes('/attendance') || url.includes('/time-log') || url.includes('/timesheets')) {
      this.activeTab = 'timesheet';
      if (url.includes('/time-log')) this.activeSubTab = 'timelog';
      else if (url.includes('/timesheets')) this.activeSubTab = 'timesheets';
      else this.activeSubTab = 'attendance';
    } else if (url.includes('/leave')) {
      this.activeTab = 'leave';
      if (url.includes('/my-requests')) this.activeLeaveSubTab = 'my-requests';
      else if (url.includes('/reports')) this.activeLeaveSubTab = 'reports';
      else this.activeLeaveSubTab = 'apply-leave';
    } else if (url.includes('/calendar')) {
      this.activeTab = 'calendar';
    } else if (url.includes('/teams')) {
      this.activeTab = 'team';
    } else if (url.includes('/approve-timesheet')) {
      this.activeTab = 'manager';
    } else if (url.includes('/edit-profile') || url.includes('/profile')) {
      this.activeTab = 'profile';
    }
  }

  private extractRoles(decodedToken: any): string[] {
    if (!decodedToken) return [];

    const possibleProps = ['roles', 'authorities', 'authority', 'scope', 'permissions'];

    for (const prop of possibleProps) {
      const roles = decodedToken[prop];

      if (roles) {
        if (Array.isArray(roles) && typeof roles[0] === 'string') {
          return roles;
        }

        if (Array.isArray(roles) && typeof roles[0] === 'object') {
          return roles.map((r: any) => r.authority || r.role || r.name);
        }

        if (typeof roles === 'string') return [roles];
      }
    }

    return [];
  }

  isUser(): boolean {
    return this.currentUserRoles.includes(Role.User);
  }

  isAdmin(): boolean {
    return this.currentUserRoles.includes(Role.Admin);
  }

  isManager(): boolean {
    return this.currentUserRoles.includes(Role.Manager);
  }

  isApprover(): boolean {
    return this.isAdmin() || this.isManager();
  }
}
