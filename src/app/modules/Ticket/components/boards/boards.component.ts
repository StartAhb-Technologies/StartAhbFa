import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { RouterModule } from '@angular/router';

import { BoardContextService } from 'src/app/core/services/Ticket/board-context.service';
import { SpaceService } from 'src/app/core/services/Ticket/space.service';
import { RecentService } from 'src/app/core/services/Ticket/recent.service';
import { SpaceResponse } from 'src/app/models/Space.model';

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
  newBoardSpaceId: number | null = null;   // NEW — the "which space?" selection

  // NEW — populated from the Spaces backend, used to fill the dropdown
  availableSpaces: SpaceResponse[] = [];
  loadingSpaces = false;

  constructor(
    public boardContext: BoardContextService,
    private spaceService: SpaceService,
    private recentService: RecentService
  ) {}

  ngOnInit(): void {
    this.boardContext.init();
    this.loadAvailableSpaces();
  }

  private loadAvailableSpaces(): void {
    this.loadingSpaces = true;
    this.spaceService.getAllSpaces().subscribe({
      next: (spaces) => {
        this.availableSpaces = spaces || [];
        // Convenience default: if the user only belongs to one space,
        // pre-select it so they don't have to open the dropdown at all.
        if (this.availableSpaces.length === 1) {
          this.newBoardSpaceId = this.availableSpaces[0].id;
        }
        this.loadingSpaces = false;
      },
      error: () => (this.loadingSpaces = false)
    });
  }

  onBoardSwitch(boardId: number): void {
    this.boardContext.selectBoard(boardId);
    // add / refresh this board in the user's Recent list (non-critical)
    this.recentService.recordRecent({ itemType: 'BOARD', itemId: boardId }).subscribe({ error: () => {} });
  }

  openCreateBoard(): void {
    this.showCreateBoard = true;
    // Refresh the space list every time the form opens, in case a space
    // was created/joined since the page first loaded.
    this.loadAvailableSpaces();
  }

  submitCreateBoard(): void {
    if (!this.newBoardName.trim() || !this.newBoardKeyPrefix.trim() || !this.newBoardSpaceId) {
      return;
    }

    this.boardContext.createBoard({
      name: this.newBoardName.trim(),
      keyPrefix: this.newBoardKeyPrefix.trim().toUpperCase(),
      spaceId: this.newBoardSpaceId
    });

    this.cancelCreateBoard();
  }

  cancelCreateBoard(): void {
    this.showCreateBoard = false;
    this.newBoardName = '';
    this.newBoardKeyPrefix = '';
    this.newBoardSpaceId = this.availableSpaces.length === 1 ? this.availableSpaces[0].id : null;
  }
}
