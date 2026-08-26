import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { BoardContextService } from 'src/app/core/services/Ticket/board-context.service';

/**
 * Placeholder for now. A real calendar view needs each task's due date, and
 * the backend does not persist a dueDate on Task yet (the create-ticket form
 * collects one, but it is currently dropped — see the earlier POC notes).
 * Once that column exists, this component can render tasks on a month grid
 * using their dueDate the same way board-lists.component.ts reads the shared
 * BoardContextService.backlog$ stream.
 */
@Component({
  selector: 'app-board-calendar',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './board-calendar.component.html',
  styleUrl: './board-calendar.component.scss'
})
export class BoardCalendarComponent {
  constructor(public boardContext: BoardContextService) {}
}
