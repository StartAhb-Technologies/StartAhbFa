import { Component, EventEmitter, Input, Output } from '@angular/core';
import { CommonModule } from '@angular/common';

@Component({
  selector: 'app-timesheet-sub-nav',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './timesheet-sub-nav.component.html',
  styleUrl: './timesheet-sub-nav.component.scss'
})
export class TimesheetSubNavComponent {
  @Input() activeTab: string = 'attendance';
  @Output() activeTabChange = new EventEmitter<string>();

  tabs = [
    { id: 'attendance', label: 'Attendance' },
    { id: 'timelog', label: 'Time Log' },
    { id: 'timesheets', label: 'Timesheets' }
  ];

  setActiveTab(tabId: string): void {
    this.activeTab = tabId;
    this.activeTabChange.emit(tabId);
  }
}
