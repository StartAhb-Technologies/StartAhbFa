import {
  Component,
  OnInit,
  HostListener
} from '@angular/core';

import {
  CommonModule
} from '@angular/common';

import {
  FormsModule
} from '@angular/forms';

import {
  HttpClient
} from '@angular/common/http';

import {
  SpaceService
} from 'src/app/core/services/Ticket/space.service';

import {
  SpaceResponse,SprintResponse
} from 'src/app/models/Space.model';

import {
  BoardResponse
} from 'src/app/models/Board.model';



const COLOR_PALETTE: string[] = [
  '#2563eb',
  '#7c3aed',
  '#15803d',
  '#ea580c',
  '#dc2626',
  '#0891b2',
  '#c026d3'
];

@Component({
  selector: 'app-spaces',
  standalone: true,
  imports: [
    CommonModule,
    FormsModule
  ],
  templateUrl: './spaces.component.html',
  styleUrl: './spaces.component.scss'
})
export class SpacesComponent implements OnInit {

  spaces: SpaceResponse[] = [];
  loading = false;

  showCreateForm = false;
  newSpaceName = '';
  newSpaceDescription = '';
  showEditSpaceForm = false;

editSpaceId: number | null = null;
editSpaceName = '';
editSpaceDescription = '';
  openMenuId: number | null = null;
  selectedSpace: SpaceResponse | null = null;

  spaceBoards: BoardResponse[] = [];
  loadingBoards = false;

  showCreateBoardForm = false;
  newBoardName = '';
  newBoardKey = '';

  openBoardMenuId: number | null = null;
  openSprintMenuId: number | null = null;
  showEditBoardForm = false;
  showEditSprintForm = false;
editSprintName = '';
editingSprint: SprintResponse | null = null;

editBoardId: number | null = null;
editBoardName = '';
editBoardKey = '';

  expandedBoardId: number | null = null;
  loadingSprints = false;
  boardSprints: { [boardId: number]: SprintResponse[] } = {};
  newSprintName = '';
showSpaceMessage = false;
spaceMessage = '';
spaceMessageType: 'success' | 'error' = 'success';

  constructor(
    private spaceService: SpaceService,
    private http: HttpClient
  ) {}

  ngOnInit(): void {
    this.loadSpaces();
  }

  @HostListener('document:click')
  onDocumentClick(): void {
    this.openMenuId = null;
    this.openBoardMenuId = null;
    this.openSprintMenuId = null;
  }

  loadSpaces(): void {
    this.loading = true;
    this.spaceService.getAllSpaces().subscribe({
      next: (spaces: SpaceResponse[]) => {
        this.spaces = spaces || [];
        this.loading = false;
      },
      error: (err: any) => {
        console.error('Error loading spaces:', err);
        this.loading = false;
      }
    });
  }

  submitCreateSpace(): void {
  const name = this.newSpaceName.trim();

  if (!name) {
    alert('Please enter a space name.');
    return;
  }

  const description = this.newSpaceDescription.trim();

  const color =
    COLOR_PALETTE[
      this.spaces.length % COLOR_PALETTE.length
    ];

  const spaceData = {
    updatedName: name,
    updatedDescription: description || undefined,
    icon: name.charAt(0).toUpperCase(),
    color: color
  };

  this.spaceService.createSpace(spaceData).subscribe({

    next: (createdSpace: SpaceResponse) => {

      this.spaces = [
        ...this.spaces,
        createdSpace
      ];

      this.cancelCreateSpace();
    },

    error: (err: any) => {
      console.error('Create space error:', err);

      alert(
        err?.error?.message ||
        'Could not create space'
      );
    }
  });
}

  cancelCreateSpace(): void {
    this.showCreateForm = false;
    this.newSpaceName = '';
    this.newSpaceDescription = '';
  }

  toggleSpaceMenu(event: MouseEvent, spaceId: number): void {
    event.stopPropagation();
    this.openMenuId = this.openMenuId === spaceId ? null : spaceId;
    this.openBoardMenuId = null;
    this.openSprintMenuId = null;
  }

  editSpace(
  event: MouseEvent,
  space: SpaceResponse
): void {

  event.stopPropagation();

  this.openMenuId = null;

  this.editSpaceId = space.id;
  this.editSpaceName = space.name || '';
  this.editSpaceDescription = space.description || '';

  this.showEditSpaceForm = true;
}
saveEditSpace(): void {

  if (this.editSpaceId === null) {
    return;
  }

  const trimmedName = this.editSpaceName.trim();
  const trimmedDescription = this.editSpaceDescription.trim();

  if (!trimmedName) {
    this.showSpaceMessageBox(
      'Space name cannot be empty.',
      'error'
    );
    return;
  }

  const request = {
    updatedName: trimmedName,
    updatedDescription: trimmedDescription
  };

  this.spaceService
    .updateSpace(
      this.editSpaceId,
      request
    )
    .subscribe({

      next: (updatedSpace: SpaceResponse) => {

        // Update space list
        this.spaces = this.spaces.map(
          (item: SpaceResponse) => {

            if (item.id === this.editSpaceId) {

              return {
                ...item,
                ...updatedSpace,
                name: trimmedName,
                description: trimmedDescription,
                icon: trimmedName
                  .charAt(0)
                  .toUpperCase()
              };

            }

            return item;
          }
        );

        // Update selected space
        if (
          this.selectedSpace &&
          this.selectedSpace.id === this.editSpaceId
        ) {

          this.selectedSpace = {
            ...this.selectedSpace,
            ...updatedSpace,
            name: trimmedName,
            description: trimmedDescription,
            icon: trimmedName
              .charAt(0)
              .toUpperCase()
          };

        }

        // Close edit form
        this.showEditSpaceForm = false;

        this.editSpaceId = null;
        this.editSpaceName = '';
        this.editSpaceDescription = '';

        // Show success message
        this.showSpaceMessageBox(
          'Space updated successfully.',
          'success'
        );
      },

      error: (error) => {

        console.error(
          'Error updating space:',
          error
        );

        this.showSpaceMessageBox(
          error?.error?.message ||
          'Failed to update space.',
          'error'
        );
      }

    });
}
cancelEditSpace(): void {

  this.showEditSpaceForm = false;

  this.editSpaceId = null;
  this.editSpaceName = '';
  this.editSpaceDescription = '';
}

  deleteSpace(event: MouseEvent, space: SpaceResponse): void {
    event.stopPropagation();
    this.openMenuId = null;

    const confirmed = window.confirm(`Are you sure you want to delete "${space.updatedName}"?`);
    if (!confirmed) return;

    this.spaceService.deleteSpace(space.id).subscribe({
      next: () => {
        this.spaces = this.spaces.filter((item: SpaceResponse) => item.id !== space.id);
        if (this.selectedSpace && this.selectedSpace.id === space.id) {
          this.closeDetail();
        }
      },
      error: (err: any) => {
        console.error('Delete space error:', err);
        alert(err?.error?.message || 'Could not delete space');
      }
    });
  }

  openSpace(space: SpaceResponse): void {
    this.selectedSpace = space;
    this.expandedBoardId = null;
    this.boardSprints = {};
    this.loadBoards(space.id);
  }

  closeDetail(): void {
    this.selectedSpace = null;
    this.spaceBoards = [];
    this.showCreateBoardForm = false;
    this.expandedBoardId = null;
    this.boardSprints = {};
  }

  loadBoards(spaceId: number): void {
    this.loadingBoards = true;
    this.spaceService.getBoardsInSpace(spaceId).subscribe({
      next: (boards: BoardResponse[]) => {
        this.spaceBoards = boards || [];
        this.loadingBoards = false;
      },
      error: (err: any) => {
        console.error('Error loading boards:', err);
        this.spaceBoards = [];
        this.loadingBoards = false;
      }
    });
  }

  cancelCreateBoard(): void {
    this.showCreateBoardForm = false;
    this.newBoardName = '';
    this.newBoardKey = '';
  }

  submitCreateBoard(): void {
    if (!this.selectedSpace) return;

    const name = this.newBoardName.trim();
    const key = this.newBoardKey.trim();

    if (!name || !key) {
      alert('Please enter both board name and board key.');
      return;
    }

    const boardPayload = {
      updatedName: name,
      updatedKeyPrefix: key.toUpperCase()
    };

    this.spaceService.createBoard(this.selectedSpace.id, boardPayload).subscribe({
      next: (createdBoard: BoardResponse) => {
        this.spaceBoards = [...this.spaceBoards, createdBoard];
        this.cancelCreateBoard();
      },
      error: (err: any) => {
        console.error('Create board error:', err);
        alert(err?.error?.message || 'Could not create board');
      }
    });
  }

  toggleBoardMenu(event: MouseEvent, boardId: number): void {
    event.stopPropagation();
    this.openBoardMenuId = this.openBoardMenuId === boardId ? null : boardId;
    this.openMenuId = null;
    this.openSprintMenuId = null;
  }

editBoard(
  event: MouseEvent,
  board: BoardResponse
): void {

  event.stopPropagation();

  this.openBoardMenuId = null;

  this.editBoardId = board.id;

  this.editBoardName =
    board.updatedName || board.name || '';

  this.editBoardKey =
    board.updatedKeyPrefix || board.keyPrefix || '';

  this.showEditBoardForm = true;
}
saveEditBoard(): void {

  const name = this.editBoardName.trim();
  const keyPrefix = this.editBoardKey.trim();

  if (!name) {
    alert('Please enter board name.');
    return;
  }

  if (!keyPrefix) {
    alert('Please enter board key.');
    return;
  }

  if (this.editBoardId === null || !this.selectedSpace) {
    return;
  }

  const request = {
    updatedName: name,
    updatedKeyPrefix: keyPrefix
  };

  console.log('UPDATE BOARD REQUEST:', request);

  this.spaceService
    .updateBoard(
      this.selectedSpace.id,
      this.editBoardId,
      request
    )
    .subscribe({
      next: (updatedBoard: BoardResponse) => {

        const index = this.spaceBoards.findIndex(
          board => board.id === this.editBoardId
        );

        if (index !== -1) {
          this.spaceBoards[index] = updatedBoard;
        }

        this.showEditBoardForm = false;
        this.editBoardId = null;
        this.editBoardName = '';
        this.editBoardKey = '';

        alert('Board updated successfully.');
      },

      error: (error) => {
        console.error('UPDATE BOARD ERROR:', error);
        console.error('ERROR BODY:', error.error);

        alert(
          error?.error?.message ||
          error?.error ||
          'Failed to update board.'
        );
      }
    });
}
cancelEditBoard(): void {

  this.showEditBoardForm = false;

  this.editBoardId = null;
  this.editBoardName = '';
  this.editBoardKey = '';
}

  deleteBoard(event: MouseEvent, board: BoardResponse): void {
    event.stopPropagation();
    this.openBoardMenuId = null;

    if (!this.selectedSpace) return;

    const confirmed = window.confirm(`Are you sure you want to delete board "${board.updatedName}"?`);
    if (!confirmed) return;

    this.spaceService.deleteBoard(this.selectedSpace.id, board.id).subscribe({
      next: () => {
        this.spaceBoards = this.spaceBoards.filter(b => b.id !== board.id);
        if (this.expandedBoardId === board.id) {
          this.expandedBoardId = null;
        }
      },
      error: (err: any) => {
        console.error('Delete board error:', err);
        alert('Could not delete board');
      }
    });
  }

  openBoard(board: BoardResponse): void {}

  toggleSprints(board: BoardResponse): void {
    if (this.expandedBoardId === board.id) {
      this.expandedBoardId = null;
    } else {
      this.expandedBoardId = board.id;
      if (!this.boardSprints[board.id]) {
        this.loadSprintsForBoard(board.id);
      }
    }
  }

  loadSprintsForBoard(boardId: number): void {
  this.loadingSprints = true;

  this.spaceService.getSprintsByBoard(boardId).subscribe({
    next: (sprints) => {
      this.boardSprints[boardId] = sprints || [];
      this.loadingSprints = false;
    },
    error: (err) => {
      console.error('Error loading sprints from database:', err);
      this.boardSprints[boardId] = [];
      this.loadingSprints = false;
    }
  });
}

  createSprintForBoard(board: BoardResponse): void {
  const sprintName = this.newSprintName.trim();
  const spaceName = this.selectedSpace?.name;
  const boardId = board.id;

  if (!sprintName) {
    alert('Please enter a sprint name.');
    return;
  }

  if (!spaceName) {
    alert('Please select a space.');
    return;
  }

  const payload = {
    name: sprintName,
    spaceName: spaceName,
    boardId: boardId
  };

  this.spaceService.createSprint(payload).subscribe({
    next: (createdSprint) => {
      if (!this.boardSprints[board.id]) {
        this.boardSprints[board.id] = [];
      }

      this.boardSprints[board.id] = [
        ...this.boardSprints[board.id],
        createdSprint
      ];

      this.newSprintName = '';
    },

    error: (err) => {
      console.error('Error saving sprint to database:', err);
      alert(
        err?.error?.message ||
        'Could not save sprint to database.'
      );
    }
  });
}

  toggleSprintMenu(
  event: MouseEvent,
  sprintId: number
): void {
  event.stopPropagation();

  this.openSprintMenuId =
    this.openSprintMenuId === sprintId
      ? null
      : sprintId;

  this.openMenuId = null;
  this.openBoardMenuId = null;
}

editSprint(
  event: MouseEvent,
  board: BoardResponse,
  sprint: SprintResponse
): void {

  event.stopPropagation();

  this.openSprintMenuId = null;
  this.openBoardMenuId = null;

  this.editingSprint = sprint;
  this.editSprintName = sprint.name;

  this.showEditSprintForm = true;
}
cancelEditSprint(): void {
  this.showEditSprintForm = false;
  this.editSprintName = '';
  this.editingSprint = null;
}
saveEditSprint(): void {

  if (!this.editingSprint) {
    return;
  }

  const updatedName = this.editSprintName.trim();

  if (!updatedName) {
    alert('Sprint name cannot be empty.');
    return;
  }

  const sprintId = this.editingSprint.id;

  // Find the board containing this sprint
  const boardId = this.findBoardIdForSprint(sprintId);

  if (boardId === null) {
    alert('Board not found for this sprint.');
    return;
  }

  this.spaceService.updateSprint(
    boardId,
    sprintId,
    updatedName
  ).subscribe({

    next: (updatedSprint) => {

      const sprints = this.boardSprints[boardId] || [];

      this.boardSprints[boardId] = sprints.map(sprint =>
        sprint.id === sprintId
          ? updatedSprint
          : sprint
      );

      this.cancelEditSprint();

    },

    error: (err) => {

      console.error(
        'Error updating sprint:',
        err
      );

      alert(
        err?.error?.message ||
        'Could not update sprint in database.'
      );
    }
  });
}
findBoardIdForSprint(
  sprintId: number
): number | null {

  for (const boardId of Object.keys(this.boardSprints)) {

    const sprints =
      this.boardSprints[Number(boardId)] || [];

    const found =
      sprints.some(sprint => sprint.id === sprintId);

    if (found) {
      return Number(boardId);
    }
  }

  return null;
}

  deleteSprint(
  event: MouseEvent,
  board: BoardResponse,
  sprint: SprintResponse
): void {

  event.stopPropagation();
  this.openSprintMenuId = null;

  const confirmed = window.confirm(
    `Are you sure you want to delete sprint "${sprint.name}"?`
  );

  if (!confirmed) {
    return;
  }

  this.spaceService.deleteSprint(sprint.id).subscribe({
    next: () => {
      this.boardSprints[board.id] =
        (this.boardSprints[board.id] || [])
          .filter(s => s.id !== sprint.id);
    },

    error: (err) => {
      console.error('Error deleting sprint:', err);
      alert('Could not delete sprint from database.');
    }
  });
}

  selectSprint(sprint: SprintResponse): void {
    console.log('Selected sprint:', sprint);
  }
  showSpaceMessageBox(
  message: string,
  type: 'success' | 'error'
): void {
  this.spaceMessage = message;
  this.spaceMessageType = type;
  this.showSpaceMessage = true;

  setTimeout(() => {
    this.showSpaceMessage = false;
  }, 3000);
}
openCreateSpace(): void {

  this.newSpaceName = '';
  this.newSpaceDescription = '';

  this.openMenuId = null;
  this.openBoardMenuId = null;
  this.openSprintMenuId = null;

  this.showCreateForm = true;
}
openCreateBoard(): void {

  if (!this.selectedSpace) {
    alert('Please select a space first.');
    return;
  }

  this.newBoardName = '';
  this.newBoardKey = '';

  this.openMenuId = null;
  this.openBoardMenuId = null;
  this.openSprintMenuId = null;

  this.showCreateBoardForm = true;
}
}
