import { CommonModule } from '@angular/common';
import { Component } from '@angular/core';
import { Router } from '@angular/router';

@Component({
  selector: 'app-teams-ts',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './teams-ts.component.html',
  styleUrl: './teams-ts.component.scss'
})
export class TeamsTsComponent {
  activeTab: string = 'teams';

  tabs = [
    { id: 'teams', label: 'My Team' },
    { id: 'organisations', label: 'Organisations' }
  ];

  reportingManager = {
    initials: 'SJ',
    name: 'Sarah Johnson',
    role: 'Engineering Manager',
    description: 'Approves your Timesheets & Leave requests',
    email: 'sarah.johnson@company.com'
  };

  teammates = [
    {
      initials: 'DA',
      name: 'Deepa Anil Kumar (You)',
      role: 'Principal Software Engineer',
      status: '• In',
      statusClass: 'in',
      email: 'deepa.a@company.com'
    },
    {
      initials: 'JD',
      name: 'John Doe',
      role: 'Software Engineer',
      status: '• In',
      statusClass: 'in',
      email: 'john.doe@company.com'
    },
    {
      initials: 'JS',
      name: 'Jane Smith',
      role: 'Senior Software Engineer',
      status: 'On Leave',
      statusClass: 'leave',
      email: 'jane.smith@company.com'
    },
    {
      initials: 'RK',
      name: 'Ravi Kumar',
      role: 'Software Engineer',
      status: '◦ Out',
      statusClass: 'out',
      email: 'ravi.kumar@company.com'
    }
  ];

  announcements = [
    {
      icon: '⌂',
      type: 'info',
      title: 'Half-day office hours on Diwali eve, 8 Nov',
      meta: 'Posted 3 days ago · HR'
    },
    {
      icon: '✓',
      type: 'success',
      title: 'New check-in/check-out kiosk live for all offices',
      meta: 'Posted 1 week ago · IT'
    },
    {
      icon: '○',
      type: 'warning',
      title: 'Q3 timesheet approvals close on 31 Jul',
      meta: 'Posted 1 week ago · Finance'
    }
  ];

  departments = [
    {
      icon: '<>',
      name: 'Engineering',
      head: 'Sarah Johnson',
      members: 42
    },
    {
      icon: '□',
      name: 'Product',
      head: 'Michael Chen',
      members: 18
    },
    {
      icon: '○',
      name: 'Design',
      head: 'Priya Nair',
      members: 11
    },
    {
      icon: '♙',
      name: 'Human Resources',
      head: 'Anita Rao',
      members: 7
    },
    {
      icon: '$',
      name: 'Finance',
      head: 'Robert Fields',
      members: 9
    }
  ];

  holidays = [
    { date: '01 Jan 2026', day: 'Thu', name: 'New Year’s Day' },
    { date: '26 Jan 2026', day: 'Mon', name: 'Republic Day' },
    { date: '04 Mar 2026', day: 'Wed', name: 'Holi' },
    { date: '03 Apr 2026', day: 'Fri', name: 'Good Friday' },
    { date: '01 May 2026', day: 'Fri', name: 'Labour Day' },
    { date: '15 Aug 2026', day: 'Sat', name: 'Independence Day' },
    { date: '02 Oct 2026', day: 'Fri', name: 'Gandhi Jayanti' },
    { date: '09 Nov 2026', day: 'Mon', name: 'Diwali' },
    { date: '25 Dec 2026', day: 'Fri', name: 'Christmas Day' }
  ];

  constructor(private router: Router) {}

  setActiveTab(tabId: string): void {
    this.activeTab = tabId;
  }

  viewMyProfile(): void {
    this.router.navigate(['/layout/timesheet/ts-profile']);
  }
}