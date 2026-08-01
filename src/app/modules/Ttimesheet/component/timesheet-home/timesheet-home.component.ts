import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { CalendarComponent } from '../calendar/calendar.component';

@Component({
  selector: 'app-timesheet-home',
  standalone: true,
  imports: [CommonModule, CalendarComponent],
  templateUrl: './timesheet-home.component.html',
  styleUrl: './timesheet-home.component.scss',
})
export class TimesheetHomeComponent {}
