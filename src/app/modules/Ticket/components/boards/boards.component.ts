import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { RouterModule } from '@angular/router';

import { BoardContextService } from 'src/app/core/services/Ticket/board-context.service';

@Component({
  selector: 'app-boards',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterModule],
  templateUrl: './boards.component.html',
  styleUrl: './boards.component.scss'
})
export class BoardsComponent implements OnInit {

  showCreateBoard = false;
  newBoardName = '';
  newBoardKeyPrefix = '';

  constructor(public boardContext: BoardContextService) {}

  ngOnInit(): void {
    this.boardContext.init();
  }

  onBoardSwitch(boardId: number): void {
    this.boardContext.selectBoard(boardId);
  }

  submitCreateBoard(): void {
    if (!this.newBoardName.trim() || !this.newBoardKeyPrefix.trim()) return;
    this.boardContext.createBoard({
      name: this.newBoardName.trim(),
      keyPrefix: this.newBoardKeyPrefix.trim().toUpperCase()
    });
    this.showCreateBoard = false;
    this.newBoardName = '';
    this.newBoardKeyPrefix = '';
  }
}
