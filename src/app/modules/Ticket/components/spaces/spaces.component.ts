// import {
//   Component,
//   HostListener
// } from '@angular/core';

// import {
//   CommonModule
// } from '@angular/common';

// import {
//   FormsModule
// } from '@angular/forms';


// /* ================================================= */
// /* MEMBER MODEL                                       */
// /* ================================================= */

// interface SpaceMember {

//   id: number;

//   name: string;

// }


// /* ================================================= */
// /* SPACE MODEL                                        */
// /* ================================================= */

// interface Space {

//   id: number;

//   title: string;

//   initial: string;

//   iconColor: string;

//   projectsCount: number;

//   membersCount: number;

//   description: string;

//   members: SpaceMember[];

//   extraMembers: number;

// }


// /* ================================================= */
// /* COMPONENT                                          */
// /* ================================================= */

// @Component({

//   selector: 'app-spaces',

//   standalone: true,

//   imports: [
//     CommonModule,
//     FormsModule
//   ],

//   templateUrl: './spaces.component.html',

//   styleUrl: './spaces.component.scss'

// })
// export class SpacesComponent {


//   /* ================================================= */
//   /* SPACE DATA                                        */
//   /* ================================================= */

//   spaces: Space[] = [

//     {
//       id: 1,

//       title: 'Engineering',

//       initial: 'E',

//       iconColor: '#0052CC',

//       projectsCount: 4,

//       membersCount: 12,

//       description:
//         'Backend, frontend, mobile, and infrastructure teams',

//       members: [

//         {
//           id: 1,
//           name: 'Alice Johnson'
//         },

//         {
//           id: 2,
//           name: 'Sarah Cooper'
//         },

//         {
//           id: 3,
//           name: 'Mike Wilson'
//         },

//         {
//           id: 4,
//           name: 'John Lee'
//         }

//       ],

//       extraMembers: 8
//     },


//     {
//       id: 2,

//       title: 'Product',

//       initial: 'P',

//       iconColor: '#6554C0',

//       projectsCount: 2,

//       membersCount: 5,

//       description:
//         'Product management, roadmap, and strategy',

//       members: [

//         {
//           id: 1,
//           name: 'Alice Johnson'
//         },

//         {
//           id: 2,
//           name: 'Sarah Cooper'
//         },

//         {
//           id: 3,
//           name: 'Mike Wilson'
//         },

//         {
//           id: 4,
//           name: 'John Lee'
//         }

//       ],

//       extraMembers: 1
//     },


//     {
//       id: 3,

//       title: 'Design',

//       initial: 'D',

//       iconColor: '#00875A',

//       projectsCount: 1,

//       membersCount: 3,

//       description:
//         'UX/UI design system and brand assets',

//       members: [

//         {
//           id: 1,
//           name: 'Alice Johnson'
//         },

//         {
//           id: 2,
//           name: 'Sarah Cooper'
//         },

//         {
//           id: 3,
//           name: 'Mike Wilson'
//         }

//       ],

//       extraMembers: 0
//     },


//     {
//       id: 4,

//       title: 'Marketing',

//       initial: 'M',

//       iconColor: '#FF991F',

//       projectsCount: 2,

//       membersCount: 6,

//       description:
//         'Growth, content, and demand generation',

//       members: [

//         {
//           id: 1,
//           name: 'Alice Johnson'
//         },

//         {
//           id: 2,
//           name: 'Sarah Cooper'
//         },

//         {
//           id: 3,
//           name: 'Mike Wilson'
//         },

//         {
//           id: 4,
//           name: 'John Lee'
//         }

//       ],

//       extraMembers: 2
//     },


//     {
//       id: 5,

//       title: 'Operations',

//       initial: 'O',

//       iconColor: '#DE350B',

//       projectsCount: 1,

//       membersCount: 4,

//       description:
//         'IT, security, and business operations',

//       members: [

//         {
//           id: 1,
//           name: 'Alice Johnson'
//         },

//         {
//           id: 2,
//           name: 'Sarah Cooper'
//         },

//         {
//           id: 3,
//           name: 'Mike Wilson'
//         },

//         {
//           id: 4,
//           name: 'John Lee'
//         }

//       ],

//       extraMembers: 0
//     }

//   ];


//   /* ================================================= */
//   /* CONTEXT MENU                                      */
//   /* ================================================= */

//   openMenuId: number | null = null;


//   /* ================================================= */
//   /* CREATE MODAL                                      */
//   /* ================================================= */

//   showCreateModal = false;


//   /* ================================================= */
//   /* ERROR                                             */
//   /* ================================================= */

//   errorMessage = '';


//   /* ================================================= */
//   /* NEW SPACE                                         */
//   /* ================================================= */

//   newSpace = {

//     title: '',

//     description: '',

//     iconColor: '#0052CC'

//   };


//   /* ================================================= */
//   /* OPEN CREATE SPACE                                 */
//   /* ================================================= */

//   openCreateSpace(): void {

//     this.openMenuId = null;

//     this.errorMessage = '';

//     this.newSpace = {

//       title: '',

//       description: '',

//       iconColor: '#0052CC'

//     };

//     this.showCreateModal = true;

//   }


//   /* ================================================= */
//   /* CLOSE CREATE SPACE                                */
//   /* ================================================= */

//   closeCreateSpace(): void {

//     this.showCreateModal = false;

//   }


//   /* ================================================= */
//   /* CREATE SPACE                                      */
//   /* ================================================= */

//   createSpace(): void {

//     const title =
//       this.newSpace.title.trim();


//     if (!title) {

//       this.errorMessage =
//         'Please enter a space name.';

//       return;
//     }


//     /*
//      * Generate the first letter
//      * automatically from the name.
//      */

//     const initial =
//       title.charAt(0).toUpperCase();


//     /*
//      * Generate new ID.
//      */

//     const newId =
//       this.spaces.length > 0
//         ? Math.max(
//             ...this.spaces.map(
//               space => space.id
//             )
//           ) + 1
//         : 1;


//     const space: Space = {

//       id: newId,

//       title: title,

//       initial: initial,

//       iconColor:
//         this.newSpace.iconColor,

//       projectsCount: 0,

//       membersCount: 0,

//       description:
//         this.newSpace.description.trim(),

//       members: [],

//       extraMembers: 0

//     };


//     /*
//      * Add new space to array.
//      */

//     this.spaces.push(space);


//     /*
//      * Close modal.
//      */

//     this.showCreateModal = false;


//     /*
//      * Clear error.
//      */

//     this.errorMessage = '';

//   }


//   /* ================================================= */
//   /* THREE DOT MENU                                    */
//   /* ================================================= */

//   toggleContextMenu(
//     event: MouseEvent,
//     spaceId: number
//   ): void {

//     /*
//      * Prevent the click from
//      * opening the space itself.
//      */

//     event.stopPropagation();


//     /*
//      * If same menu is already open,
//      * close it.
//      */

//     if (this.openMenuId === spaceId) {

//       this.openMenuId = null;

//       return;

//     }


//     /*
//      * Open selected space menu.
//      */

//     this.openMenuId = spaceId;

//   }


//   /* ================================================= */
//   /* EDIT SPACE                                        */
//   /* ================================================= */

//   editSpace(
//     event: MouseEvent,
//     space: Space
//   ): void {

//     event.stopPropagation();

//     this.openMenuId = null;


//     /*
//      * Simple UI implementation.
//      *
//      * Later this can be replaced
//      * with an Edit Space modal.
//      */

//     const newName =
//       window.prompt(
//         'Enter new space name:',
//         space.title
//       );


//     if (!newName) {
//       return;
//     }


//     const trimmedName =
//       newName.trim();


//     if (!trimmedName) {
//       return;
//     }


//     space.title = trimmedName;

//     space.initial =
//       trimmedName
//         .charAt(0)
//         .toUpperCase();

//   }


//   /* ================================================= */
//   /* MANAGE MEMBERS                                    */
//   /* ================================================= */

//   manageMembers(
//     event: MouseEvent,
//     space: Space
//   ): void {

//     event.stopPropagation();

//     this.openMenuId = null;


//     /*
//      * Temporary implementation.
//      *
//      * This can later navigate to:
//      *
//      * /ticket/space/{spaceId}/members
//      */

//     window.alert(
//       `Manage members for ${space.title}\n\n` +
//       `Current members: ${space.membersCount}`
//     );

//   }


//   /* ================================================= */
//   /* ARCHIVE SPACE                                     */
//   /* ================================================= */

//   archiveSpace(
//     event: MouseEvent,
//     space: Space
//   ): void {

//     event.stopPropagation();

//     this.openMenuId = null;


//     const confirmed =
//       window.confirm(
//         `Are you sure you want to archive "${space.title}"?`
//       );


//     if (!confirmed) {
//       return;
//     }


//     /*
//      * Remove from active list.
//      *
//      * With backend this should instead
//      * call PATCH /api/spaces/{id}/archive.
//      */

//     this.spaces =
//       this.spaces.filter(
//         item => item.id !== space.id
//       );

//   }


//   /* ================================================= */
//   /* OPEN SPACE                                        */
//   /* ================================================= */

//   openSpace(space: Space): void {

//     /*
//      * Don't open when context menu
//      * is currently being used.
//      */

//     if (this.openMenuId !== null) {
//       return;
//     }


//     console.log(
//       'Opening space:',
//       space.id,
//       space.title
//     );


//     /*
//      * Later use Angular Router:
//      *
//      * this.router.navigate([
//      *   '/ticket/space',
//      *   space.id
//      * ]);
//      */

//   }


//   /* ================================================= */
//   /* INITIALS                                          */
//   /* ================================================= */

//   getInitials(name: string): string {

//     if (!name) {
//       return '';
//     }


//     const parts =
//       name.trim().split(/\s+/);


//     if (parts.length === 1) {

//       return parts[0]
//         .substring(0, 2)
//         .toUpperCase();

//     }


//     return (
//       parts[0].charAt(0) +
//       parts[parts.length - 1].charAt(0)
//     ).toUpperCase();

//   }


//   /* ================================================= */
//   /* AVATAR COLOR                                      */
//   /* ================================================= */

//   getAvatarColor(name: string): string {

//     let hash = 0;


//     for (
//       let i = 0;
//       i < name.length;
//       i++
//     ) {

//       hash =
//         name.charCodeAt(i) +
//         ((hash << 5) - hash);

//     }


//     const colors = [

//       '#0052CC',

//       '#6554C0',

//       '#00875A',

//       '#FF991F',

//       '#DE350B',

//       '#00A3BF',

//       '#403294',

//       '#36B37E'

//     ];


//     return colors[
//       Math.abs(hash) % colors.length
//     ];

//   }


//   /* ================================================= */
//   /* CLOSE MENU WHEN CLICKING OUTSIDE                  */
//   /* ================================================= */

//   @HostListener(
//     'document:click',
//     ['$event']
//   )
//   closeContextMenu(
//     event: MouseEvent
//   ): void {

//     const target =
//       event.target as HTMLElement;


//     if (
//       !target.closest('.context-menu') &&
//       !target.closest('.btn-more')
//     ) {

//       this.openMenuId = null;

//     }

//   }

// }



// import { Component, OnInit } from '@angular/core';
// import { CommonModule } from '@angular/common';
// import { FormsModule } from '@angular/forms';

// import { SpaceService } from 'src/app/core/services/Ticket/space.service';
// import { TicketService, UserListItem } from 'src/app/core/services/Ticket/ticket.service';
// import { SpaceResponse, SpaceMemberResponse } from 'src/app/models/Space.model';
// import { BoardResponse } from 'src/app/models/Board.model';

// const COLOR_PALETTE = ['#2563eb', '#7c3aed', '#15803d', '#ea580c', '#dc2626', '#0891b2', '#c026d3'];

// @Component({
//   selector: 'app-spaces',
//   standalone: true,
//   imports: [CommonModule, FormsModule],
//   templateUrl: './spaces.component.html',
//   styleUrl: './spaces.component.scss'
// })
// export class SpacesComponent implements OnInit {

//   spaces: SpaceResponse[] = [];
//   loading = false;

  // ---- create space form ----
  // showCreateForm = false;
  // newSpaceName = '';
  // newSpaceDescription = '';

  // ---- detail panel (opened by clicking a space card) ----
  // selectedSpace: SpaceResponse | null = null;
  // detailTab: 'boards' | 'members' = 'boards';

  // spaceBoards: BoardResponse[] = [];
  // loadingBoards = false;

  // spaceMembers: SpaceMemberResponse[] = [];
  // loadingMembers = false;

  // allUsers: UserListItem[] = [];
  // showAddMemberDropdown = false;

  // constructor(
  //   private spaceService: SpaceService,
  //   private ticketService: TicketService
  // ) {}

  // ngOnInit(): void {
  //   this.loadSpaces();
  //   this.ticketService.getAllUsers().subscribe({
  //     next: (users) => (this.allUsers = users || []),
  //     error: () => (this.allUsers = [])
  //   });
  // }

  // loadSpaces(): void {
  //   this.loading = true;
  //   this.spaceService.getAllSpaces().subscribe({
  //     next: (spaces) => {
  //       this.spaces = spaces || [];
  //       this.loading = false;
  //     },
  //     error: () => (this.loading = false)
  //   });
  // }

  // ===================== CREATE SPACE =====================

  // submitCreateSpace(): void {
  //   if (!this.newSpaceName.trim()) return;

  //   this.spaceService.createSpace({
  //     name: this.newSpaceName.trim(),
  //     description: this.newSpaceDescription.trim() || undefined,
  //     icon: this.newSpaceName.trim()[0].toUpperCase(),
  //     color: COLOR_PALETTE[this.spaces.length % COLOR_PALETTE.length]
  //   }).subscribe({
  //     next: (created) => {
  //       this.spaces = [...this.spaces, created];
  //       this.cancelCreateSpace();
  //     },
  //     error: (err) => alert(err?.error?.message || 'Could not create space')
  //   });
  // }

  // cancelCreateSpace(): void {
  //   this.showCreateForm = false;
  //   this.newSpaceName = '';
  //   this.newSpaceDescription = '';
  // }

  // ===================== SPACE DETAIL PANEL =====================

  // openSpace(space: SpaceResponse): void {
  //   this.selectedSpace = space;
  //   this.detailTab = 'boards';
  //   this.showAddMemberDropdown = false;
  //   this.loadSpaceBoards(space.id);
  //   this.loadSpaceMembers(space.id);
  // }

  // closeDetail(): void {
  //   this.selectedSpace = null;
  //   this.spaceBoards = [];
  //   this.spaceMembers = [];
  // }

  // private loadSpaceBoards(spaceId: number): void {
  //   this.loadingBoards = true;
  //   this.spaceService.getBoardsInSpace(spaceId).subscribe({
  //     next: (boards) => {
  //       this.spaceBoards = boards || [];
  //       this.loadingBoards = false;
  //     },
  //     error: () => (this.loadingBoards = false)
  //   });
  // }

  // private loadSpaceMembers(spaceId: number): void {
  //   this.loadingMembers = true;
  //   this.spaceService.getMembers(spaceId).subscribe({
  //     next: (members) => {
  //       this.spaceMembers = members || [];
  //       this.loadingMembers = false;
  //     },
  //     error: () => (this.loadingMembers = false)
  //   });
  // }

  // ===================== MEMBER MANAGEMENT (NEW) =====================

  /** Users not already in this space — the only ones offered in the "add member" list. */
  // get addableUsers(): UserListItem[] {
  //   const memberIds = new Set(this.spaceMembers.map(m => m.userId));
  //   return this.allUsers.filter(u => !memberIds.has(u.id));
  // }

  // addMember(userId: number): void {
  //   if (!this.selectedSpace) return;

  //   this.spaceService.addMember(this.selectedSpace.id, userId).subscribe({
  //     next: (member) => {
  //       this.spaceMembers = [...this.spaceMembers, member];
  //       this.showAddMemberDropdown = false;
        // keep the card's memberCount in sync without a full reload
  //       this.bumpMemberCount(this.selectedSpace!.id, 1);
  //     },
  //     error: (err) => alert(err?.error?.message || 'Could not add member')
  //   });
  // }

//   removeMember(userId: number): void {
//     if (!this.selectedSpace) return;
//     if (!confirm('Remove this member from the space?')) return;

//     this.spaceService.removeMember(this.selectedSpace.id, userId).subscribe({
//       next: () => {
//         this.spaceMembers = this.spaceMembers.filter(m => m.userId !== userId);
//         this.bumpMemberCount(this.selectedSpace!.id, -1);
//       },
//       error: (err) => alert(err?.error?.message || 'Could not remove member')
//     });
//   }

//   private bumpMemberCount(spaceId: number, delta: number): void {
//     this.spaces = this.spaces.map(s =>
//       s.id === spaceId ? { ...s, memberCount: s.memberCount + delta } : s
//     );
//     if (this.selectedSpace?.id === spaceId) {
//       this.selectedSpace = { ...this.selectedSpace, memberCount: this.selectedSpace.memberCount + delta };
//     }
//   }

//   memberDisplayName(member: SpaceMemberResponse): string {
//     if (member.firstName || member.lastName) {
//       return `${member.firstName || ''} ${member.lastName || ''}`.trim();
//     }
//     return member.email || `User #${member.userId}`;
//   }

//   memberInitials(member: SpaceMemberResponse): string {
//     const name = this.memberDisplayName(member);
//     return name.split(' ').map(p => p[0]).join('').slice(0, 2).toUpperCase() || '?';
//   }
// }

import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';

import { SpaceService } from 'src/app/core/services/Ticket/space.service';
import { RecentService } from 'src/app/core/services/Ticket/recent.service';
import { TicketService, UserListItem } from 'src/app/core/services/Ticket/ticket.service';
import { SpaceResponse, SpaceMemberResponse } from 'src/app/models/Space.model';
import { BoardResponse } from 'src/app/models/Board.model';

const COLOR_PALETTE = ['#2563eb', '#7c3aed', '#15803d', '#ea580c', '#dc2626', '#0891b2', '#c026d3'];

@Component({
  selector: 'app-spaces',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './spaces.component.html',
  styleUrl: './spaces.component.scss'
})
export class SpacesComponent implements OnInit {

  spaces: SpaceResponse[] = [];
  loading = false;

  // ---- create space form ----
  showCreateForm = false;
  newSpaceName = '';
  newSpaceDescription = '';

  // ---- detail panel (opened by clicking a space card) ----
  selectedSpace: SpaceResponse | null = null;
  detailTab: 'boards' | 'members' = 'boards';

  spaceBoards: BoardResponse[] = [];
  loadingBoards = false;

  spaceMembers: SpaceMemberResponse[] = [];
  loadingMembers = false;

  allUsers: UserListItem[] = [];
  showAddMemberDropdown = false;

  constructor(
    private spaceService: SpaceService,
    private ticketService: TicketService,
    private recentService: RecentService
  ) {}

  ngOnInit(): void {
    this.loadSpaces();
    this.ticketService.getAllUsers().subscribe({
      next: (users) => (this.allUsers = users || []),
      error: () => (this.allUsers = [])
    });
  }

  loadSpaces(): void {
    this.loading = true;
    this.spaceService.getAllSpaces().subscribe({
      next: (spaces) => {
        this.spaces = spaces || [];
        this.loading = false;
      },
      error: () => (this.loading = false)
    });
  }

  // ===================== CREATE SPACE =====================

  submitCreateSpace(): void {
    if (!this.newSpaceName.trim()) return;

    this.spaceService.createSpace({
      name: this.newSpaceName.trim(),
      description: this.newSpaceDescription.trim() || undefined,
      icon: this.newSpaceName.trim()[0].toUpperCase(),
      color: COLOR_PALETTE[this.spaces.length % COLOR_PALETTE.length]
    }).subscribe({
      next: (created) => {
        this.spaces = [...this.spaces, created];
        this.cancelCreateSpace();
      },
      error: (err) => alert(err?.error?.message || 'Could not create space')
    });
  }

  cancelCreateSpace(): void {
    this.showCreateForm = false;
    this.newSpaceName = '';
    this.newSpaceDescription = '';
  }

  // ===================== SPACE DETAIL PANEL =====================

  openSpace(space: SpaceResponse): void {
    this.selectedSpace = space;
    // add / refresh this space in the user's Recent list (non-critical)
    this.recentService.recordRecent({ itemType: 'SPACE', itemId: space.id }).subscribe({ error: () => {} });
    this.detailTab = 'boards';
    this.showAddMemberDropdown = false;
    this.loadSpaceBoards(space.id);
    this.loadSpaceMembers(space.id);
  }

  closeDetail(): void {
    this.selectedSpace = null;
    this.spaceBoards = [];
    this.spaceMembers = [];
  }

  private loadSpaceBoards(spaceId: number): void {
    this.loadingBoards = true;
    this.spaceService.getBoardsInSpace(spaceId).subscribe({
      next: (boards) => {
        this.spaceBoards = boards || [];
        this.loadingBoards = false;
      },
      error: () => (this.loadingBoards = false)
    });
  }

  private loadSpaceMembers(spaceId: number): void {
    this.loadingMembers = true;
    this.spaceService.getMembers(spaceId).subscribe({
      next: (members) => {
        this.spaceMembers = members || [];
        this.loadingMembers = false;
      },
      error: () => (this.loadingMembers = false)
    });
  }

  // ===================== MEMBER MANAGEMENT (NEW) =====================

  /** Users not already in this space — the only ones offered in the "add member" list. */
  get addableUsers(): UserListItem[] {
    const memberIds = new Set(this.spaceMembers.map(m => m.userId));
    return this.allUsers.filter(u => !memberIds.has(u.id));
  }

  addMember(userId: number): void {
    if (!this.selectedSpace) return;

    this.spaceService.addMember(this.selectedSpace.id, userId).subscribe({
      next: (member) => {
        this.spaceMembers = [...this.spaceMembers, member];
        this.showAddMemberDropdown = false;
        // keep the card's memberCount in sync without a full reload
        this.bumpMemberCount(this.selectedSpace!.id, 1);
      },
      error: (err) => alert(err?.error?.message || 'Could not add member')
    });
  }

  removeMember(userId: number): void {
    if (!this.selectedSpace) return;
    if (!confirm('Remove this member from the space?')) return;

    this.spaceService.removeMember(this.selectedSpace.id, userId).subscribe({
      next: () => {
        this.spaceMembers = this.spaceMembers.filter(m => m.userId !== userId);
        this.bumpMemberCount(this.selectedSpace!.id, -1);
      },
      error: (err) => alert(err?.error?.message || 'Could not remove member')
    });
  }

  private bumpMemberCount(spaceId: number, delta: number): void {
    this.spaces = this.spaces.map(s =>
      s.id === spaceId ? { ...s, memberCount: s.memberCount + delta } : s
    );
    if (this.selectedSpace?.id === spaceId) {
      this.selectedSpace = { ...this.selectedSpace, memberCount: this.selectedSpace.memberCount + delta };
    }
  }

  memberDisplayName(member: SpaceMemberResponse): string {
    if (member.firstName || member.lastName) {
      return `${member.firstName || ''} ${member.lastName || ''}`.trim();
    }
    return member.email || `User #${member.userId}`;
  }

  memberInitials(member: SpaceMemberResponse): string {
    const name = this.memberDisplayName(member);
    return name.split(' ').map(p => p[0]).join('').slice(0, 2).toUpperCase() || '?';
  }
}
