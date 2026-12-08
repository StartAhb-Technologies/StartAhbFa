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

import { catchError, forkJoin, of } from 'rxjs';

import {
  SpaceService
} from 'src/app/core/services/Ticket/space.service';
import { RecentService } from 'src/app/core/services/Ticket/recent.service';

import {
  SpaceMemberResponse,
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
  spaceMembers: { [spaceId: number]: SpaceMemberResponse[] } = {};
loadingMembers: { [spaceId: number]: boolean } = {};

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
showMembersPopup = false;
selectedMembersSpace: SpaceResponse | null = null;
allMembers: SpaceMemberResponse[] = [];
availableUsers: SpaceMemberResponse[] = [];
updatingSpaceMemberIds: number[] = [];
selectedCreateMemberIds: number[] = [];
loadingAllMembers = false;
memberSearchQuery = '';
memberSearchResults: SpaceMemberResponse[] = [];
searchingMembers = false;
private memberSearchRequestId = 0;
  expandedBoardId: number | null = null;
  loadingSprints = false;
  boardSprints: { [boardId: number]: SprintResponse[] } = {};
  newSprintName = '';
showSpaceMessage = false;
spaceMessage = '';
spaceMessageType: 'success' | 'error' = 'success';

  constructor(
    private spaceService: SpaceService,
    private http: HttpClient,
    private recentService: RecentService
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

      // Load members for every space
      this.spaces.forEach((space: SpaceResponse) => {
        this.loadSpaceMembers(space.id);
      });
    },

    error: (err: any) => {
      console.error('Error loading spaces:', err);
      this.loading = false;
    }
  });
}
openCreateSpace(): void {

  this.newSpaceName = '';
  this.newSpaceDescription = '';

  this.selectedCreateMemberIds = [];
  this.resetMemberSearch();

  this.openMenuId = null;
  this.openBoardMenuId = null;
  this.openSprintMenuId = null;

  this.loadAllMembers();

  this.showCreateForm = true;
}
loadAllMembers(): void {

  this.loadingAllMembers = true;

  // Use the service that contains getAllMembers()
  this.spaceService.getAllMembers().subscribe({

    next: (members: SpaceMemberResponse[]) => {

      this.allMembers = (members || []).map(member => {
        const memberWithId = member as SpaceMemberResponse & { id?: number };
        return {
          ...member,
            userId: Number(member.userId ?? memberWithId.id)
        };
      }).filter(member => Number.isFinite(member.userId));

      this.loadingAllMembers = false;

      console.log('All members:', this.allMembers);
    },

    error: (err: any) => {

      console.error(
        'Error loading all members:',
        err
      );

      this.allMembers = [];
      this.loadingAllMembers = false;
    }
  });
}
assignCreateSpaceMember(userId: number): void {
  if (!this.selectedCreateMemberIds.includes(userId)) {
    this.selectedCreateMemberIds = [...this.selectedCreateMemberIds, userId];
  }
}

removeCreateSpaceMember(userId: number): void {
  this.selectedCreateMemberIds = this.selectedCreateMemberIds.filter(
    selectedId => selectedId !== userId
  );
}
get availableCreateMembers(): SpaceMemberResponse[] {
  return this.getMemberSearchPool().filter(
    member => !this.selectedCreateMemberIds.includes(member.userId)
  );
}

get assignedCreateMembers(): SpaceMemberResponse[] {
  return this.allMembers.filter(
    member => this.selectedCreateMemberIds.includes(member.userId)
  );
}
get availableSpaceMembers(): SpaceMemberResponse[] {
  const assignedIds = new Set(
    this.getSpaceMemberList(this.selectedMembersSpace?.id ?? -1)
      .map(member => member.userId)
  );

  return this.getMemberSearchPool().filter(member => !assignedIds.has(member.userId));
}

searchMembers(query: string): void {
  this.memberSearchQuery = query;
  const trimmedQuery = query.trim();
  const requestId = ++this.memberSearchRequestId;

  if (!trimmedQuery) {
    this.memberSearchResults = [];
    this.searchingMembers = false;
    return;
  }

  this.memberSearchResults = [];
  this.searchingMembers = true;

  forkJoin({
    byName: this.spaceService.searchUsersByName(trimmedQuery).pipe(catchError(() => of([]))),
    byEmail: this.spaceService.searchUsersByEmail(trimmedQuery).pipe(catchError(() => of([])))
  }).subscribe(({ byName, byEmail }) => {
    if (requestId !== this.memberSearchRequestId) return;

    const members = this.normalizeMembers([...byName, ...byEmail]);
    this.memberSearchResults = Array.from(
      new Map(members.map(member => [member.userId, member])).values()
    );
    this.searchingMembers = false;
  });
}

private getMemberSearchPool(): SpaceMemberResponse[] {
  return this.memberSearchQuery.trim() ? this.memberSearchResults : this.allMembers;
}

private normalizeMembers(members: SpaceMemberResponse[]): SpaceMemberResponse[] {
  return (members || []).map(member => {
    const memberWithId = member as SpaceMemberResponse & { id?: number };
    return { ...member, userId: Number(member.userId ?? memberWithId.id) };
  }).filter(member => Number.isFinite(member.userId));
}

private resetMemberSearch(): void {
  this.memberSearchRequestId++;
  this.memberSearchQuery = '';
  this.memberSearchResults = [];
  this.searchingMembers = false;
}

get assignedSpaceMembers(): SpaceMemberResponse[] {
  return this.getSpaceMemberList(this.selectedMembersSpace?.id ?? -1);
}

addSpaceMember(member: SpaceMemberResponse): void {
  const space = this.selectedMembersSpace;
  if (!space || this.updatingSpaceMemberIds.includes(member.userId)) return;
  if (this.getSpaceMemberList(space.id).some(item => item.userId === member.userId)) return;

  this.updatingSpaceMemberIds = [...this.updatingSpaceMemberIds, member.userId];
  this.spaceService.addSpaceMember(space.id, {
    userId: member.userId,
    role: 'MEMBER'
  }).subscribe({
    next: (addedMember: SpaceMemberResponse) => {
      this.spaceMembers[space.id] = [
        ...this.getSpaceMemberList(space.id),
        { ...member, ...addedMember, userId: addedMember?.userId ?? member.userId }
      ];
      this.updateSpaceMemberCount(space.id);
      this.finishSpaceMemberUpdate(member.userId);
    },
    error: (err: any) => {
      console.error('Error adding space member:', err);
      this.finishSpaceMemberUpdate(member.userId);
      alert(err?.error?.message || 'Could not add member to space.');
    }
  });
}

removeSpaceMember(member: SpaceMemberResponse): void {
  const space = this.selectedMembersSpace;
  if (!space || this.updatingSpaceMemberIds.includes(member.userId)) return;

  this.updatingSpaceMemberIds = [...this.updatingSpaceMemberIds, member.userId];
  this.spaceService.removeSpaceMember(space.id, member.userId).subscribe({
    next: () => {
      this.spaceMembers[space.id] = this.getSpaceMemberList(space.id)
        .filter(item => item.userId !== member.userId);
      this.updateSpaceMemberCount(space.id);
      this.finishSpaceMemberUpdate(member.userId);
    },
    error: (err: any) => {
      console.error('Error removing space member:', err);
      this.finishSpaceMemberUpdate(member.userId);
      alert(err?.error?.message || 'Could not remove member from space.');
    }
  });
}

private finishSpaceMemberUpdate(userId: number): void {
  this.updatingSpaceMemberIds = this.updatingSpaceMemberIds
    .filter(id => id !== userId);
}

private updateSpaceMemberCount(spaceId: number): void {
  const count = this.getSpaceMemberList(spaceId).length;
  this.spaces = this.spaces.map(space =>
    space.id === spaceId ? { ...space, count } : space
  );
}
loadSpaceMembers(spaceId: number): void {

  this.loadingMembers[spaceId] = true;

  this.spaceService.getSpaceMembers(spaceId).subscribe({
    next: (members: SpaceMemberResponse[]) => {

      this.spaceMembers[spaceId] = (members || []).map(member => {
        const memberWithId = member as SpaceMemberResponse & { id?: number };
        return {
          ...member,
          userId: Number(member.userId ?? memberWithId.id)
        };
      }).filter(member => Number.isFinite(member.userId));

      this.loadingMembers[spaceId] = false;

      console.log(
        `Members for space ${spaceId}:`,
        this.spaceMembers[spaceId]
      );
    },

    error: (err: any) => {

      console.error(
        `Error loading members for space ${spaceId}:`,
        err
      );

      this.spaceMembers[spaceId] = [];
      this.loadingMembers[spaceId] = false;
    }
  });
}
getSpaceMemberList(spaceId: number): SpaceMemberResponse[] {
  return this.spaceMembers[spaceId] || [];
}
getMemberDisplayName(member: SpaceMemberResponse): string {

  const m = member as any;

  return (
    m.firstName?.trim() + ' ' + m.lastName?.trim()
  );
}
getMemberInitial(member: SpaceMemberResponse): string {

  const name = this.getMemberDisplayName(member);

  return name.charAt(0).toUpperCase();
}
getMemberAvatarColor(member: SpaceMemberResponse): string {

  const name = this.getMemberDisplayName(member);

  let hash = 0;

  for (let i = 0; i < name.length; i++) {
    hash =
      name.charCodeAt(i) +
      ((hash << 5) - hash);
  }

  return COLOR_PALETTE[
    Math.abs(hash) % COLOR_PALETTE.length
  ];
}

// submitCreateSpace(): void {
//   const name = this.newSpaceName.trim();
//   const description = this.newSpaceDescription.trim();

//   if (!name) {
//     alert('Please enter a space name.');
//     return;
//   }

//   // Create request according to SpaceService
//   const spaceData = {
//     updatedName: name,
//     updatedDescription: description,
//     icon: name.charAt(0).toUpperCase(),
//     color: this.getNextSpaceColor()
//   };

//   console.log('Creating space:', spaceData);

//   this.spaceService.createSpace(spaceData).subscribe({
//     next: (createdSpace: SpaceResponse) => {

//       console.log('Space created successfully:', createdSpace);

//       // Close create-space form
//       this.showCreateForm = false;

//       // Clear form
//       this.newSpaceName = '';
//       this.newSpaceDescription = '';

//       // Reload spaces from backend
//       this.loadSpaces();
//     },

//     error: (err: any) => {
//       console.error('Error creating space:', err);
//       alert('Failed to create space.');
//     }
//   });
// }
// Ensure this property exists to hold selected IDs from checkboxes
//selectedCreateMemberIds: number[] = [];

// Method called when checkboxes are toggled
onMemberCheckboxChange(userId: number, event: any): void {
  if (event.target.checked) {
    if (!this.selectedCreateMemberIds.includes(userId)) {
      this.selectedCreateMemberIds.push(userId);
    }
  } else {
    this.selectedCreateMemberIds = this.selectedCreateMemberIds.filter(id => id !== userId);
  }
}
submitCreateSpace(): void {
  const name = this.newSpaceName.trim();
  const description = this.newSpaceDescription.trim();

  if (!name) {
    alert('Please enter a space name.');
    return;
  }

  // Include memberIds in the payload sent to the backend
  const spaceData = {
    updatedName: name,
    updatedDescription: description,
    icon: name.charAt(0).toUpperCase(),
    color: this.getNextSpaceColor(),
    memberIds: this.selectedCreateMemberIds // <--- Add this line
  };

  console.log('Creating space with members:', spaceData);

  this.spaceService.createSpace(spaceData).subscribe({
    next: (createdSpace: SpaceResponse) => {
      console.log('Space created successfully:', createdSpace);

      // Close create-space form
      this.showCreateForm = false;

      // Clear form & selections
      this.newSpaceName = '';
      this.newSpaceDescription = '';
      this.selectedCreateMemberIds = [];

      // Reload spaces from backend
      this.loadSpaces();
    },

    error: (err: any) => {
      console.error('Error creating space:', err);
      alert('Failed to create space.');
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

  const spaceName = space.updatedName || space.name || 'this space';

  const confirmed = window.confirm(
    `Are you sure you want to delete "${spaceName}"?\n\n` +
    `This will delete all boards, sprints, and members inside the space.`
  );

  if (!confirmed) return;

  // Get all boards belonging to this space
  this.spaceService.getBoardsInSpace(space.id).subscribe({
    next: (boards: BoardResponse[]) => {

      const boardList = boards || [];

      // No boards → remove members → delete space
      if (boardList.length === 0) {
        this.removeAllSpaceMembersAndDeleteSpace(space);
        return;
      }

      // Delete boards one by one
      this.deleteBoardsWithSprints(
        space,
        boardList,
        0
      );
    },

    error: (err: any) => {
      console.error('Error loading boards for space deletion:', err);

      alert(
        err?.error?.message ||
        'Could not load boards for this space.'
      );
    }
  });
}
private deleteBoardsWithSprints(
  space: SpaceResponse,
  boards: BoardResponse[],
  index: number
): void {

  // All boards have been deleted
  if (index >= boards.length) {
    this.removeAllSpaceMembersAndDeleteSpace(space);
    return;
  }

  const board = boards[index];

  // Get all sprints belonging to this board
  this.spaceService.getSprintsByBoard(board.id).subscribe({
    next: (sprints: SprintResponse[]) => {

      const sprintList = sprints || [];

      // No sprints → delete board
      if (sprintList.length === 0) {
        this.deleteBoardThenContinue(
          space,
          boards,
          index,
          board.id
        );

        return;
      }

      // Delete all sprints first
      this.deleteSprintsForBoard(
        space,
        boards,
        index,
        board.id,
        sprintList,
        0
      );
    },

    error: (err: any) => {
      console.error(
        `Error loading sprints for board ${board.id}:`,
        err
      );

      alert(
        err?.error?.message ||
        `Could not load sprints for board "${board.name}".`
      );
    }
  });
}
private deleteSprintsForBoard(
  space: SpaceResponse,
  boards: BoardResponse[],
  boardIndex: number,
  boardId: number,
  sprints: SprintResponse[],
  sprintIndex: number
): void {

  // All sprints for this board are deleted
  if (sprintIndex >= sprints.length) {

    this.deleteBoardThenContinue(
      space,
      boards,
      boardIndex,
      boardId
    );

    return;
  }

  const sprint = sprints[sprintIndex];

  this.spaceService.deleteSprint(sprint.id).subscribe({
    next: () => {

      console.log(
        `Sprint ${sprint.id} deleted successfully`
      );

      // Delete next sprint
      this.deleteSprintsForBoard(
        space,
        boards,
        boardIndex,
        boardId,
        sprints,
        sprintIndex + 1
      );
    },

    error: (err: any) => {
      console.error(
        `Error deleting sprint ${sprint.id}:`,
        err
      );

      alert(
        err?.error?.message ||
        `Could not delete sprint "${sprint.name}".`
      );
    }
  });
}
private deleteBoardThenContinue(
  space: SpaceResponse,
  boards: BoardResponse[],
  boardIndex: number,
  boardId: number
): void {

  this.spaceService.deleteBoard(
    space.id,
    boardId
  ).subscribe({
    next: () => {

      console.log(
        `Board ${boardId} deleted successfully`
      );

      // Delete next board
      this.deleteBoardsWithSprints(
        space,
        boards,
        boardIndex + 1
      );
    },

    error: (err: any) => {
      console.error(
        `Error deleting board ${boardId}:`,
        err
      );

      alert(
        err?.error?.message ||
        `Could not delete board.`
      );
    }
  });
}
private removeAllSpaceMembersAndDeleteSpace(
  space: SpaceResponse
): void {

  this.spaceService.getSpaceMembers(space.id).subscribe({
    next: (members: SpaceMemberResponse[]) => {

      const memberList = members || [];

      // No members → delete space directly
      if (memberList.length === 0) {
        this.deleteSpaceFinally(space);
        return;
      }

      this.removeSpaceMembersSequentially(
        space,
        memberList,
        0
      );
    },

    error: (err: any) => {
      console.error(
        'Error loading space members:',
        err
      );

      alert(
        err?.error?.message ||
        'Could not load space members.'
      );
    }
  });
}
private removeSpaceMembersSequentially(
  space: SpaceResponse,
  members: SpaceMemberResponse[],
  index: number
): void {

  if (index >= members.length) {
    this.deleteSpaceFinally(space);
    return;
  }

  const member = members[index];

  this.spaceService
    .removeSpaceMember(
      space.id,
      member.userId
    )
    .subscribe({
      next: () => {

        console.log(
          `Member ${member.userId} removed from space`
        );

        this.removeSpaceMembersSequentially(
          space,
          members,
          index + 1
        );
      },

      error: (err: any) => {
        console.error(
          `Error removing member ${member.userId}:`,
          err
        );

        alert(
          err?.error?.message ||
          `Could not remove member.`
        );
      }
    });
}
private deleteSpaceFinally(
  space: SpaceResponse
): void {

  this.spaceService.deleteSpace(space.id).subscribe({
    next: () => {

      // Remove from UI
      this.spaces = this.spaces.filter(
        (item: SpaceResponse) =>
          item.id !== space.id
      );

      // Clear cached members
      delete this.spaceMembers[space.id];
      delete this.loadingMembers[space.id];

      // If currently opened, close it
      if (
        this.selectedSpace &&
        this.selectedSpace.id === space.id
      ) {
        this.closeDetail();
      }

      this.showSpaceMessageBox(
        'Space deleted successfully.',
        'success'
      );
    },

    error: (err: any) => {
      console.error(
        'Delete space error:',
        err
      );

      alert(
        err?.error?.message ||
        'Could not delete space.'
      );
    }
  });
}

  openSpace(space: SpaceResponse): void {
    this.selectedSpace = space;
    // add / refresh this space in the user's Recent list (non-critical)
    this.recentService.recordRecent({ itemType: 'SPACE', itemId: space.id }).subscribe({ error: () => {} });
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
        this.loadSpaces();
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
openMembersPopup(
  event: Event,
  space: SpaceResponse
): void {

  event.stopPropagation();

  this.resetMemberSearch();
  this.selectedMembersSpace = space;
  this.showMembersPopup = true;

  this.loadAllMembers();
  this.loadSpaceMembers(space.id);
}
closeMembersPopup(): void {
  this.showMembersPopup = false;
  this.selectedMembersSpace = null;
  this.resetMemberSearch();
}
getNextSpaceColor(): string {
  return COLOR_PALETTE[
    this.spaces.length % COLOR_PALETTE.length
  ];
}
}
