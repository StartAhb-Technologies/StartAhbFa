import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule, RouterOutlet } from '@angular/router';

@Component({
  selector: 'app-ticket-layout',
  standalone: true,
  imports: [
    CommonModule,
    RouterModule,
    RouterOutlet
  ],
  templateUrl: './ticket-layout.component.html',
  styleUrls: ['./ticket-layout.component.scss']
})
export class TicketLayoutComponent {

}
