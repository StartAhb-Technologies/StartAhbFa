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
  // PROJECT
  // ============================================================

  selectedProject: string = 'TechWave Platform';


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

  selectedSprint: string = 'Sprint 12';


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
    private authService: AuthService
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
      ]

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


    this.filteredUsers =
      this.usersList.filter((user: any) => {

        const fullName =
          `${user.firstName || ''} ${user.lastName || ''}`
            .toLowerCase();

        return fullName.includes(text);

      });


    if (!text) {

      this.filteredUsers = [
        ...this.usersList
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

      assignedTo: Number(user.id)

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

    } else {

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

        backendPriority = 'URGENT';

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
  //
  // This function is used by:
  //
  // 1. X button
  // 2. Cancel button
  // 3. Backdrop click
  // 4. Successful ticket creation
  //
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

      description: description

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

            } catch (error) {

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
            this.currentUserId

          });


          // ----------------------------------------------------
          // Reset UI values
          // ----------------------------------------------------

          this.selectedIssueType =
            'Task';


          this.selectedPriority =
            'Low';


          this.selectedProject =
            'TechWave Platform';


          this.selectedSprint =
            'Sprint 12';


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
