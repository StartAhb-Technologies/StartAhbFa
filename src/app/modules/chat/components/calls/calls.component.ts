import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';

@Component({
  selector: 'app-calls',
  standalone: true,
  imports: [
    CommonModule,
    FormsModule
  ],
  templateUrl: './calls.component.html',
  styleUrls: ['./calls.component.scss']
})
export class CallsComponent {

  searchName = '';

  activeTab = 'personal';

  callHistory: any[] = [];

  setActiveTab(tab: string): void {
    this.activeTab = tab;
  }

  makeCall(): void {

    if (!this.searchName.trim()) {
      return;
    }

    console.log('Calling:', this.searchName);

    // Backend call functionality can be added later.
  }

  selectHistoryFilter(filter: string): void {
    console.log('History filter:', filter);
  }
}