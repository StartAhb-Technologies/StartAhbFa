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



import {
  Component,
  HostListener,
  OnInit
} from '@angular/core';

import {
  CommonModule
} from '@angular/common';

import {
  FormsModule
} from '@angular/forms';

import { SpaceService } from '../../../../core/services/Ticket/space.service';

import {
  SpaceResponse,
  CreateSpaceRequest,
  SpaceMember
} from 'src/app/models/Space.model';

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

  /* ================================================= */
  /* SPACE DATA                                        */
  /* ================================================= */

  spaces: SpaceResponse[] = [];

  loading = false;

  /* ================================================= */
  /* CONTEXT MENU                                      */
  /* ================================================= */

  openMenuId: number | null = null;

  /* ================================================= */
  /* CREATE MODAL                                      */
  /* ================================================= */

  showCreateModal = false;

  /* ================================================= */
  /* ERROR MESSAGE                                     */
  /* ================================================= */

  errorMessage = '';

  /* ================================================= */
  /* NEW SPACE FORM                                    */
  /* ================================================= */

  newSpace: CreateSpaceRequest = {
    name: '',
    description: '',
    icon: '',
    color: '#0052CC'
  };

  /* ================================================= */
  /* CONSTRUCTOR                                       */
  /* ================================================= */

  constructor(
    private spaceService: SpaceService
  ) {}

  /* ================================================= */
  /* ON INIT                                           */
  /* ================================================= */

  ngOnInit(): void {
    this.loadSpaces();
  }

  /* ================================================= */
  /* LOAD SPACES                                       */
  /* ================================================= */

  loadSpaces(): void {

    this.loading = true;
    this.errorMessage = '';

    this.spaceService.getAllSpaces().subscribe({

      next: (data: SpaceResponse[]) => {

        this.spaces = data || [];

        this.loading = false;
      },

      error: (error) => {

        console.error(
          'Failed to load spaces:',
          error
        );

        this.spaces = [];

        this.loading = false;

        this.errorMessage =
          'Unable to load spaces from server.';
      }

    });
  }

  /* ================================================= */
  /* OPEN CREATE MODAL                                 */
  /* ================================================= */

  openCreateSpace(): void {

    this.openMenuId = null;

    this.errorMessage = '';

    this.newSpace = {
      name: '',
      description: '',
      icon: '',
      color: '#0052CC'
    };

    this.showCreateModal = true;
  }

  /* ================================================= */
  /* CLOSE CREATE MODAL                                */
  /* ================================================= */

  closeCreateSpace(): void {

    this.showCreateModal = false;

    this.errorMessage = '';

    this.newSpace = {
      name: '',
      description: '',
      icon: '',
      color: '#0052CC'
    };
  }

  /* ================================================= */
  /* CREATE SPACE                                      */
  /* ================================================= */

  createSpace(): void {

    const name =
      (this.newSpace.name || '').trim();

    const description =
      (this.newSpace.description || '').trim();

    /* ----------------------------------------------- */
    /* VALIDATION                                      */
    /* ----------------------------------------------- */

    if (!name) {

      this.errorMessage =
        'Please enter a space name.';

      return;
    }

    /* ----------------------------------------------- */
    /* AUTO GENERATE ICON                              */
    /* ----------------------------------------------- */

    const icon =
      this.newSpace.icon &&
      this.newSpace.icon.trim()
        ? this.newSpace.icon
            .trim()
            .charAt(0)
            .toUpperCase()
        : name
            .charAt(0)
            .toUpperCase();

    /* ----------------------------------------------- */
    /* CREATE REQUEST                                  */
    /* ----------------------------------------------- */

    const request: CreateSpaceRequest = {

      name: name,

      description: description,

      icon: icon,

      color:
        this.newSpace.color || '#0052CC'
    };

    /* ----------------------------------------------- */
    /* CALL BACKEND                                    */
    /* ----------------------------------------------- */

    this.loading = true;

    this.errorMessage = '';

    this.spaceService
      .createSpace(request)
      .subscribe({

        next: (createdSpace: SpaceResponse) => {

          /*
           * Add only the object returned
           * by backend.
           */

          this.spaces = [
            ...this.spaces,
            createdSpace
          ];

          this.loading = false;

          this.closeCreateSpace();
        },

        error: (error) => {

          console.error(
            'Failed to create space:',
            error
          );

          this.loading = false;

          this.errorMessage =
            'Failed to create space. Please try again.';
        }

      });
  }

  /* ================================================= */
  /* TOGGLE CONTEXT MENU                               */
  /* ================================================= */

  toggleContextMenu(
    event: MouseEvent,
    spaceId: number
  ): void {

    event.stopPropagation();

    if (this.openMenuId === spaceId) {

      this.openMenuId = null;

      return;
    }

    this.openMenuId = spaceId;
  }

  /* ================================================= */
  /* EDIT SPACE                                        */
  /* ================================================= */

  editSpace(
    event: MouseEvent,
    space: SpaceResponse
  ): void {

    event.stopPropagation();

    this.openMenuId = null;

    const newName =
      window.prompt(
        'Enter new space name:',
        space.name
      );

    if (newName === null) {
      return;
    }

    const trimmedName =
      newName.trim();

    if (!trimmedName) {
      return;
    }

    /*
     * UI update only.
     *
     * There is no update API in the current
     * SpaceService.
     *
     * So this does NOT save to database.
     */

    space.name = trimmedName;

    space.icon =
      trimmedName
        .charAt(0)
        .toUpperCase();
  }

  /* ================================================= */
  /* MANAGE MEMBERS                                    */
  /* ================================================= */

  manageMembers(
    event: MouseEvent,
    space: SpaceResponse
  ): void {

    event.stopPropagation();

    this.openMenuId = null;

    window.alert(
      `Manage members for ${space.name}\n\n` +
      `Current members: ${space.memberCount || 0}`
    );
  }

  /* ================================================= */
  /* DELETE / ARCHIVE SPACE                            */
  /* ================================================= */

  archiveSpace(
    event: MouseEvent,
    space: SpaceResponse
  ): void {

    event.stopPropagation();

    this.openMenuId = null;

    if (space.id == null) {
      return;
    }

    const confirmed =
      window.confirm(
        `Are you sure you want to delete "${space.name}"?`
      );

    if (!confirmed) {
      return;
    }

    this.loading = true;

    this.errorMessage = '';

    this.spaceService
      .deleteSpace(space.id)
      .subscribe({

        next: () => {

          /*
           * Remove from UI only after
           * backend delete succeeds.
           */

          this.spaces =
            this.spaces.filter(
              item => item.id !== space.id
            );

          this.loading = false;
        },

        error: (error) => {

          console.error(
            'Failed to delete space:',
            error
          );

          this.loading = false;

          this.errorMessage =
            'Failed to delete space. Please try again.';
        }

      });
  }

  /* ================================================= */
  /* OPEN SPACE                                        */
  /* ================================================= */

  openSpace(
    space: SpaceResponse
  ): void {

    if (this.openMenuId !== null) {

      this.openMenuId = null;

      return;
    }

    console.log(
      'Opening space:',
      space.id,
      space.name
    );

    /*
     * Add Router navigation later if required.
     *
     * Example:
     *
     * this.router.navigate([
     *   '/ticket/space',
     *   space.id
     * ]);
     */
  }

  /* ================================================= */
  /* GET INITIALS                                      */
  /* ================================================= */

  getInitials(
    name: string
  ): string {

    if (!name) {
      return '';
    }

    const parts =
      name
        .trim()
        .split(/\s+/);

    if (parts.length === 1) {

      return parts[0]
        .substring(0, 2)
        .toUpperCase();
    }

    return (
      parts[0].charAt(0) +
      parts[parts.length - 1].charAt(0)
    ).toUpperCase();
  }

  /* ================================================= */
  /* AVATAR COLOR                                      */
  /* ================================================= */

  getAvatarColor(
    member: SpaceMember
  ): string {

    return member.color || '#0052CC';
  }

  /* ================================================= */
  /* VISIBLE MEMBERS                                   */
  /* ================================================= */

  visibleMembers(
    space: SpaceResponse
  ): SpaceMember[] {

    if (
      !space.members ||
      !Array.isArray(space.members)
    ) {
      return [];
    }

    return space.members.slice(0, 4);
  }

  /* ================================================= */
  /* EXTRA MEMBERS COUNT                               */
  /* ================================================= */

  overflowCount(
    space: SpaceResponse
  ): number {

    const total =
      space.memberCount || 0;

    const visible =
      this.visibleMembers(space).length;

    return total > visible
      ? total - visible
      : 0;
  }

  /* ================================================= */
  /* CLOSE CONTEXT MENU                                */
  /* ================================================= */

  @HostListener(
    'document:click',
    ['$event']
  )
  closeContextMenu(
    event: MouseEvent
  ): void {

    const target =
      event.target as HTMLElement;

    if (
      !target.closest('.context-menu') &&
      !target.closest('.btn-more')
    ) {

      this.openMenuId = null;
    }
  }
}