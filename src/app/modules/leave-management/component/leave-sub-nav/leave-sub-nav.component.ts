
import { Component, EventEmitter, Input, Output } from '@angular/core';
import { CommonModule } from '@angular/common';

@Component({
  selector: 'app-leave-sub-nav',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './leave-sub-nav.component.html',
  styleUrl: './leave-sub-nav.component.scss'
})
export class LeaveSubNavComponent {
  @Input() activeTab: string = 'apply-leave';
  @Output() activeTabChange = new EventEmitter<string>();

  tabs = [
    { id: 'apply-leave', label: 'Apply Leave' },
    { id: 'my-requests', label: 'My Requests' },
    { id: 'reports', label: 'Reports' }
  ];

  public setActiveTab(tabId: string): void {
    this.activeTab = tabId;
    this.activeTabChange.emit(tabId);
  }
}

