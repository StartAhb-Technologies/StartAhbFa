import {
  AfterViewInit,
  Component,
  ElementRef,
  EventEmitter,
  HostListener,
  OnInit,
  Output,
  ViewChild
} from '@angular/core';

import {
  FormBuilder,
  FormGroup,
  Validators,
  ReactiveFormsModule,
  FormsModule
} from '@angular/forms';

import { CommonModule } from '@angular/common';

import { TicketService } from 'src/app/core/services/Ticket/ticket.service';
import { ActivatedRoute } from '@angular/router';
import Quill from 'quill';

import { QuillStorageService } from 'src/app/core/services/Ticket/quill-storage.service';
import { UserService } from 'src/app/core/services/userservice/user.service';
import { AuthService } from 'src/app/core/services/authservice/auth.service';

import { forkJoin } from 'rxjs';

import { SpaceService } from 'src/app/core/services/Ticket/space.service';

import { BoardResponse } from 'src/app/models/Board.model';
import {
  SprintResponse,
  SpaceMemberResponse
} from 'src/app/models/Space.model';


@Component({
  selector: 'app-raise-ticket',

  standalone: true,

  imports: [
    CommonModule,
    ReactiveFormsModule,
    FormsModule
  ],

  templateUrl: './raise-ticket.component.html',

  styleUrls: ['./raise-ticket.component.scss']
})
export class RaiseTicketComponent implements OnInit, AfterViewInit {


  // ============================================================
  // MODAL
  // ============================================================

  @Output()
  modalClosed = new EventEmitter<void>();


  // ============================================================
  // USERS
  // ============================================================

  usersList: any[] = [];

  filteredUsers: any[] = [];

  // Members belonging to the Space of the selected Board
  spaceMembers: SpaceMemberResponse[] = [];

  usersMap: any = {};

  currentUserId: number = 0;

  searchText: string = '';

  showDropdown: boolean = false;


  // ============================================================
  // FORM
  // ============================================================

  ticketForm!: FormGroup;


  // ============================================================
  // QUILL EDITOR
  // ============================================================

  @ViewChild('editorContainer')
  editorContainer!: ElementRef;

  private quill!: Quill;


  // ============================================================
  // ISSUE TYPE
  // ============================================================

  issueTypes: string[] = [
    'Story',
    'Task',
    'Bug',
    'Epic',
    'Sub-task'
  ];

  selectedIssueType: string = 'Task';


  // ============================================================
  // BOARD
  // ============================================================

  boards: BoardResponse[] = [];

  selectedBoardId: number | null = null;

  loadingBoards: boolean = false;


  // ============================================================
  // REPORTER
  // ============================================================

  selectedReporter: number | null = null;


  // ============================================================
  // PRIORITY
  // ============================================================

  priorities: string[] = [
    'Critical',
    'High',
    'Medium',
    'Low'
  ];

  selectedPriority: string = 'Medium';


  // ============================================================
  // SPRINT
  // ============================================================

  sprints: SprintResponse[] = [];

  selectedSprintId: number | null = null;

  loadingSprints: boolean = false;


  // ============================================================
  // STORY POINTS
  // ============================================================

  storyPoints: number | null = null;


  // ============================================================
  // ATTACHMENTS
  // ============================================================

  selectedFiles: File[] = [];

  isDragging: boolean = false;


  // ============================================================
  // CONSTRUCTOR
  // ============================================================

  constructor(
    private fb: FormBuilder,
    private ticketService: TicketService,
    private route: ActivatedRoute,
    private quillStorage: QuillStorageService,
    private userService: UserService,
    private authService: AuthService,
    private spaceService: SpaceService
  ) {}


  // ============================================================
  // AFTER VIEW INIT
  // ============================================================

  ngAfterViewInit(): void {

    this.quill = new Quill(
      this.editorContainer.nativeElement,
      {
        theme: 'snow'
      }
    );

  }


  // ============================================================
  // INITIALIZATION
  // ============================================================

  ngOnInit(): void {

    // ----------------------------------------------------------
    // Get logged-in user
    // ----------------------------------------------------------

    const userId = this.authService.getUserId();

    this.currentUserId = Number(userId);

    this.selectedReporter = this.currentUserId;


    // ----------------------------------------------------------
    // Create Reactive Form
    // ----------------------------------------------------------

    this.ticketForm = this.fb.group({

      title: [
        '',
        [
          Validators.required,
          Validators.minLength(3)
        ]
      ],

      priority: [
        'LOW',
        Validators.required
      ],

      status: [
        'TO_DO',
        Validators.required
      ],

      type: [
        'TICKET',
        Validators.required
      ],

      parentId: [
        null
      ],

      dueDate: [
        null,
        Validators.required
      ],

      assignedTo: [
        this.currentUserId,
        Validators.required
      ],

      // Added because Version exists in the form
      version: ['']

    });


    // ----------------------------------------------------------
    // Read query parameters
    // ----------------------------------------------------------

    this.route.queryParams.subscribe(params => {

      // --------------------------------------------------------
      // PERSONAL ticket
      // --------------------------------------------------------

      if (params['type'] === 'PERSONAL') {

        this.ticketForm.patchValue({
          type: 'PERSONAL'
        });

      }


      // --------------------------------------------------------
      // Status
      // --------------------------------------------------------

      const allowedStatuses = [
        'TO_DO',
        'IN_PROGRESS',
        'IN_REVIEW',
        'COMPLETE'
      ];

      let status = params['status'];

      if (!allowedStatuses.includes(status)) {

        status = 'TO_DO';

      }

      this.ticketForm.patchValue({
        status: status
      });

    });


    // ----------------------------------------------------------
    // Load users
    // ----------------------------------------------------------

    this.loadUsers();


    // ----------------------------------------------------------
    // Load boards
    // ----------------------------------------------------------

    this.loadBoards();

  }


  // ============================================================
  // LOAD USERS
  // ============================================================

  loadUsers(): void {

    this.userService.getAllUsers().subscribe({

      next: (res: any) => {

        this.usersList = Array.isArray(res)
          ? res
          : (res?.data || []);


        // ------------------------------------------------------
        // Filtered users
        // ------------------------------------------------------

        this.filteredUsers = [
          ...this.usersList
        ];


        // ------------------------------------------------------
        // Create user map
        // ------------------------------------------------------

        this.usersMap = {};

        this.usersList.forEach((user: any) => {

          this.usersMap[user.id] =
            `${user.firstName || ''} ${user.lastName || ''}`.trim();

        });


        // ------------------------------------------------------
        // Set current user as reporter
        // ------------------------------------------------------

        const currentUser = this.usersList.find(
          (user: any) =>
            Number(user.id) === this.currentUserId
        );


        if (currentUser) {

          this.selectedReporter = currentUser.id;

        }

      },

      error: (err) => {

        console.error(
          'Error loading users:',
          err
        );

      }

    });

  }


  // ============================================================
  // LOAD BOARDS FROM ALL EXISTING SPACES
  // ============================================================

  loadBoards(): void {

    this.loadingBoards = true;

    this.spaceService.getAllSpaces().subscribe({

      next: (spaces: any[]) => {

        if (!spaces || spaces.length === 0) {

          this.boards = [];

          this.loadingBoards = false;

          return;
        }


        // ------------------------------------------------------
        // Get boards from every existing space
        // ------------------------------------------------------

        const boardRequests = spaces.map(
          (space: any) =>
            this.spaceService.getBoardsInSpace(space.id)
        );


        forkJoin(boardRequests).subscribe({

          next: (boardResponses: any[]) => {

            const allBoards: BoardResponse[] = [];


            // --------------------------------------------------
            // Flatten board responses
            // --------------------------------------------------

            boardResponses.forEach(
              (response: any) => {

                if (Array.isArray(response)) {

                  allBoards.push(...response);

                }
                else if (response?.data) {

                  allBoards.push(...response.data);

                }

              }
            );


            // --------------------------------------------------
            // Remove duplicate boards
            // --------------------------------------------------

            const uniqueBoards = Array.from(
              new Map(
                allBoards.map(
                  board => [board.id, board]
                )
              ).values()
            );


            this.boards = uniqueBoards;

            this.loadingBoards = false;

          },

          error: (error) => {

            console.error(
              'Error loading boards:',
              error
            );

            this.boards = [];

            this.loadingBoards = false;

          }

        });

      },

      error: (error) => {

        console.error(
          'Error loading spaces:',
          error
        );

        this.boards = [];

        this.loadingBoards = false;

      }

    });

  }


  // ============================================================
  // BOARD CHANGE
  // ============================================================

  onBoardChange(): void {

    console.log(
      'Selected Board ID:',
      this.selectedBoardId
    );


    // ----------------------------------------------------------
    // Clear previous Board-dependent data
    // ----------------------------------------------------------

    this.selectedSprintId = null;

    this.sprints = [];

    this.spaceMembers = [];

    this.filteredUsers = [];

    this.searchText = '';

    this.showDropdown = false;


    // ----------------------------------------------------------
    // No board selected
    // ----------------------------------------------------------

    if (!this.selectedBoardId) {

      return;

    }


    // ----------------------------------------------------------
    // Find selected board
    // ----------------------------------------------------------

    const selectedBoard = this.boards.find(
      board =>
        Number(board.id) === Number(this.selectedBoardId)
    );


    if (!selectedBoard) {

      console.error(
        'Selected board not found:',
        this.selectedBoardId
      );

      return;

    }


    // ----------------------------------------------------------
    // Get Space ID from selected Board
    // ----------------------------------------------------------

    const spaceId = Number(
      (selectedBoard as any).spaceId
    );


    if (!spaceId) {

      console.error(
        'Space ID not found in selected board:',
        selectedBoard
      );

      return;

    }


    console.log(
      'Selected Space ID:',
      spaceId
    );


    // ----------------------------------------------------------
    // Load members of selected Space
    // ----------------------------------------------------------

    this.spaceService
      .getSpaceMembers(spaceId)
      .subscribe({

        next: (members: SpaceMemberResponse[]) => {

          this.spaceMembers = (members || [])
            .map(
              (member: SpaceMemberResponse) => {

                const memberWithId =
                  member as SpaceMemberResponse & {
                    id?: number
                  };

                return {
                  ...member,

                  userId: Number(
                    member.userId ??
                    memberWithId.id
                  )
                };

              }
            )
            .filter(
              member =>
                Number.isFinite(member.userId)
            );


          // Only selected Space members
          // will appear in Assignee dropdown.
          this.filteredUsers = [
            ...this.spaceMembers
          ];


          console.log(
            'Members of selected Space:',
            this.spaceMembers
          );

        },

        error: (error) => {

          console.error(
            'Error loading Space members:',
            error
          );

          this.spaceMembers = [];

          this.filteredUsers = [];

        }

      });


    // ----------------------------------------------------------
    // Load sprints for selected Board
    // ----------------------------------------------------------

    this.loadingSprints = true;

    this.spaceService
      .getSprintsByBoard(this.selectedBoardId)
      .subscribe({

        next: (response: any) => {

          if (Array.isArray(response)) {

            this.sprints = response;

          }
          else if (response?.data) {

            this.sprints = response.data;

          }
          else {

            this.sprints = [];

          }


          console.log(
            'Sprints for selected board:',
            this.sprints
          );


          this.loadingSprints = false;

        },

        error: (error) => {

          console.error(
            'Error loading sprints:',
            error
          );

          this.sprints = [];

          this.loadingSprints = false;

        }

      });

  }


  // ============================================================
  // FIELD VALIDATION
  // ============================================================

  isFieldInvalid(field: string): boolean {

    const control = this.ticketForm.get(field);

    return !!(
      control &&
      control.invalid &&
      control.touched
    );

  }


  // ============================================================
  // SEARCH USERS
  // ============================================================

  searchUsers(): void {

    const text = this.searchText
      .toLowerCase()
      .trim();


    // Search ONLY inside members of selected Space.
    this.filteredUsers =
      this.spaceMembers.filter(
        (member: any) => {

          const fullName =
            `${member.firstName || ''} ${member.lastName || ''}`
              .toLowerCase();

          const email =
            `${member.email || ''}`
              .toLowerCase();

          return (
            fullName.includes(text) ||
            email.includes(text)
          );

        }
      );


    if (!text) {

      this.filteredUsers = [
        ...this.spaceMembers
      ];

    }

  }


  // ============================================================
  // SELECT ASSIGNEE
  // ============================================================

  selectUser(user: any): void {

    console.log(
      'Selected user:',
      user
    );


    this.ticketForm.patchValue({

      assignedTo:
        Number(
          user.userId ?? user.id
        )

    });


    this.searchText =
      `${user.firstName || ''} ${user.lastName || ''}`.trim();


    this.showDropdown = false;

  }


  // ============================================================
  // SELECT ISSUE TYPE
  // ============================================================

  selectIssueType(type: string): void {

    this.selectedIssueType = type;


    console.log(
      'Selected Issue Type:',
      type
    );


    // ----------------------------------------------------------
    // UI -> Backend mapping
    // ----------------------------------------------------------

    if (type === 'Sub-task') {

      this.ticketForm.patchValue({

        type: 'SUBTASK'

      });

    }
    else {

      this.ticketForm.patchValue({

        type: 'TICKET'

      });

    }

  }


  // ============================================================
  // SELECT PRIORITY
  // ============================================================

  selectPriority(priority: string): void {

    this.selectedPriority = priority;


    // ----------------------------------------------------------
    // UI -> Backend mapping
    //
    // Critical -> URGENT
    // High     -> HIGH
    // Medium   -> MEDIUM
    // Low      -> LOW
    // ----------------------------------------------------------

    let backendPriority = 'LOW';


    switch (priority) {

      case 'Critical':
      backendPriority = 'CRITICAL';
      break;


      case 'High':

        backendPriority = 'HIGH';

        break;


      case 'Medium':

        backendPriority = 'MEDIUM';

        break;


      case 'Low':

        backendPriority = 'LOW';

        break;

    }


    this.ticketForm.patchValue({

      priority: backendPriority

    });

  }


  // ============================================================
  // DRAG OVER
  // ============================================================

  onDragOver(event: DragEvent): void {

    event.preventDefault();

    event.stopPropagation();

    this.isDragging = true;

  }


  // ============================================================
  // DRAG LEAVE
  // ============================================================

  onDragLeave(event: DragEvent): void {

    event.preventDefault();

    event.stopPropagation();

    this.isDragging = false;

  }


  // ============================================================
  // DROP FILE
  // ============================================================

  onDrop(event: DragEvent): void {

    event.preventDefault();

    event.stopPropagation();

    this.isDragging = false;


    if (
      event.dataTransfer &&
      event.dataTransfer.files
    ) {

      this.addFiles(
        event.dataTransfer.files
      );

    }

  }


  // ============================================================
  // FILE SELECT
  // ============================================================

  onFileSelected(event: Event): void {

    const input =
      event.target as HTMLInputElement;


    if (input.files) {

      this.addFiles(
        input.files
      );

    }

  }


  // ============================================================
  // ADD FILES
  // ============================================================

  private addFiles(files: FileList): void {

    for (
      let i = 0;
      i < files.length;
      i++
    ) {

      const file = files.item(i);


      if (file) {

        this.selectedFiles.push(file);

      }

    }

  }


  // ============================================================
  // REMOVE FILE
  // ============================================================

  removeFile(index: number): void {

    this.selectedFiles.splice(
      index,
      1
    );

  }


  // ============================================================
  // CLOSE MODAL
  // ============================================================

  closeModal(): void {

    console.log(
      'Closing Create Issue modal'
    );


    this.showDropdown = false;


    this.modalClosed.emit();

  }


  // ============================================================
  // CLOSE USER DROPDOWN
  // ============================================================

  @HostListener(
    'document:click',
    ['$event']
  )

  handleClickOutside(event: MouseEvent): void {

    this.showDropdown = false;

  }


  // ============================================================
  // SUBMIT
  // ============================================================

  onSubmit(): void {

    console.log(
      'Create Issue button clicked'
    );


    // ----------------------------------------------------------
    // Validate form
    // ----------------------------------------------------------

    if (this.ticketForm.invalid) {

      console.log(
        'Form is invalid:',
        this.ticketForm.value
      );


      this.ticketForm.markAllAsTouched();

      return;

    }


    // ----------------------------------------------------------
    // Get form values
    // ----------------------------------------------------------

    const formValue =
      this.ticketForm.value;


    // ----------------------------------------------------------
    // Get description from Quill
    // ----------------------------------------------------------

    const description =
      this.quill
        ? this.quill.getText().trim()
        : '';


    // ----------------------------------------------------------
    // Build backend request
    // ----------------------------------------------------------

    const request = {

      ...formValue,

      assignedTo:
        formValue.assignedTo
          ? Number(formValue.assignedTo)
          : null,

      description: description,

      // --------------------------------------------------------
      // Board and Sprint
      // --------------------------------------------------------

      boardId:
        this.selectedBoardId,

      sprintId:
        this.selectedSprintId,

      // Story Points is standalone ngModel
      storyPoints:
        this.storyPoints

    };


    console.log(
      'FINAL REQUEST:',
      request
    );


    // ----------------------------------------------------------
    // Call backend
    // ----------------------------------------------------------

    this.ticketService
      .createTask(request)
      .subscribe({

        next: async (response) => {

          console.log(
            'Ticket Created:',
            response
          );


          // ----------------------------------------------------
          // Save Quill Delta
          // ----------------------------------------------------

          if (
            this.quill &&
            response?.id
          ) {

            const ticketId =
              response.id;


            const delta =
              this.quill.getContents();


            try {

              await this.quillStorage.save(
                ticketId,
                delta
              );

            }
            catch (error) {

              console.error(
                'Error saving Quill content:',
                error
              );

            }

          }


          // ----------------------------------------------------
          // Success message
          // ----------------------------------------------------

          alert(
            'Task created successfully!'
          );


          // ----------------------------------------------------
          // Reset form
          // ----------------------------------------------------

          this.ticketForm.reset({

            priority: 'LOW',

            status: 'TO_DO',

            parentId: null,

            type: 'TICKET',

            dueDate: null,

            assignedTo:
              this.currentUserId,

            version: ''

          });


          // ----------------------------------------------------
          // Reset UI values
          // ----------------------------------------------------

          this.selectedIssueType =
            'Task';


          this.selectedPriority =
            'Low';


          // ----------------------------------------------------
          // Reset Board
          // ----------------------------------------------------

          this.selectedBoardId =
            null;


          // ----------------------------------------------------
          // Reset Sprint
          // ----------------------------------------------------

          this.selectedSprintId =
            null;

          this.sprints =
            [];


          // ----------------------------------------------------
          // Reset Space Members
          // ----------------------------------------------------

          this.spaceMembers =
            [];

          this.filteredUsers =
            [];


          this.selectedReporter =
            this.currentUserId;


          this.storyPoints =
            null;


          this.selectedFiles =
            [];


          this.searchText =
            '';


          this.showDropdown =
            false;


          // ----------------------------------------------------
          // Clear Quill
          // ----------------------------------------------------

          if (this.quill) {

            this.quill.setContents([]);

          }


          // ----------------------------------------------------
          // CLOSE MODAL
          // ----------------------------------------------------

          this.closeModal();

        },


        error: (err) => {

          console.error(
            'Error creating ticket:',
            err
          );


          alert(
            'Failed to create task.'
          );

        }

      });

  }

}