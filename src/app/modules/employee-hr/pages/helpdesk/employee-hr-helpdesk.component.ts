import { CommonModule } from '@angular/common';
import { Component, OnDestroy, OnInit } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { BehaviorSubject, Subject } from 'rxjs';
import { takeUntil } from 'rxjs/operators';

import {
  PaginatedResponse,
  Ticket,
  TicketDetails,
  TicketStatus
} from '../../../../models/HR_Models/helpdesk-ticket.model';

import { TicketDetailComponent } from './components/ticket-detail/ticket-detail.component';
import { HelpdeskService } from '../../../../core/services/Onboarding-Hr/helpdesk.service';
import { SnackbarService } from 'src/app/shared/snackbar.service';

const MAX_ATTACHMENT_BYTES = 5 * 1024 * 1024;
const ALLOWED_ATTACHMENT_TYPES = [
  'application/pdf',
  'image/png',
  'image/jpeg'
];

@Component({
  selector: 'app-employee-hr-helpdesk',
  standalone: true,
  imports: [
    CommonModule,
    ReactiveFormsModule,
    TicketDetailComponent
  ],
  templateUrl: './employee-hr-helpdesk.component.html',
  styleUrl: './employee-hr-helpdesk.component.scss',
})
export class EmployeeHrHelpdeskComponent implements OnInit, OnDestroy {

  private destroy$ = new Subject<void>();

  ticketsPageSubject =
    new BehaviorSubject<PaginatedResponse<Ticket>>({
      content: [],
      totalElements: 0,
      totalPages: 1,
      number: 0
    });

  ticketsPage$ = this.ticketsPageSubject.asObservable();

  stats:any={
    active:0,
    resolved:0,
    closed:0
  };

  isLoadingTickets=false;
  isSubmittingTicket=false;
  isSubmittingReply=false;
  isLoadingTicketDetails=false;

  loadErrorMessage='';
  submitErrorMessage='';
  ticketDetailErrorMessage='';

  currentPage=0;
  pageSize=10;

  isRaiseRequestPanelOpen=false;

  selectedAttachmentFile:File|null=null;

  selectedTicketDetails:TicketDetails|null=null;

  readonly raiseRequestForm=this.formBuilder.group({

    category:['',Validators.required],

    subject:['',
      [
        Validators.required,
        Validators.minLength(5),
        Validators.maxLength(120)
      ]
    ],

    description:['',
      [
        Validators.required,
        Validators.minLength(10),
        Validators.maxLength(2000)
      ]
    ],

    priority:['MEDIUM',Validators.required],

    attachment:[null]

  });

  ticketCategories=[
    'Payroll',
    'Leave and Attendance',
    'IT Support',
    'HR General',
    'Policy Clarification'
  ];

  constructor(

    private formBuilder:FormBuilder,

    private helpdeskService:HelpdeskService,

    private snackbarService:SnackbarService

  ){}

  ngOnInit():void{

    this.loadTickets();

    this.loadStats();

  }

  ngOnDestroy():void{

    this.destroy$.next();

    this.destroy$.complete();

  }

  loadStats(){

    this.helpdeskService
      .getStats()
      .pipe(takeUntil(this.destroy$))
      .subscribe({

        next:(res)=>{

          this.stats=res;

        },

        error:()=>{

          console.log("Unable to load stats");

        }

      });

  }

  loadTickets(){

    this.isLoadingTickets=true;

    this.helpdeskService
      .getMyTickets()
      .pipe(takeUntil(this.destroy$))
      .subscribe({

        next:(tickets)=>{

         this.ticketsPageSubject.next({

    content: tickets.sort((a, b) =>
  new Date(b.createdAt).getTime() -
  new Date(a.createdAt).getTime()
),

    totalElements: tickets.length,

    totalPages: 1,

    number: 0

});

if (tickets.length > 0) {

    this.onTicketRowClick(tickets[0].ticketId);

}

          this.isLoadingTickets=false;

        },

        error:()=>{

          this.isLoadingTickets=false;

          this.loadErrorMessage="Unable to load tickets";

        }

      });

  }

  openRaiseRequestPanel(){

    this.isRaiseRequestPanelOpen=true;

  }

  closeRaiseRequestPanel(){

    this.isRaiseRequestPanelOpen=false;

    this.selectedAttachmentFile=null;

    this.raiseRequestForm.reset({

      category:'',

      subject:'',

      description:'',

      priority:'MEDIUM',

      attachment:null

    });

  }

  onTicketRowClick(ticketId: string) {

  this.isLoadingTicketDetails = true;

  this.ticketDetailErrorMessage = '';

  this.helpdeskService
    .getTicket(ticketId)
    .pipe(takeUntil(this.destroy$))
    .subscribe({

      next: (res) => {

        this.selectedTicketDetails = res;

        this.isLoadingTicketDetails = false;

      },

      error: () => {

        this.ticketDetailErrorMessage =

          "Unable to load ticket details.";

        this.isLoadingTicketDetails = false;

      }

    });

}

  onAttachmentSelected(event:any){

    const file=event.target.files[0];

    if(!file){
      return;
    }

    if(file.size>MAX_ATTACHMENT_BYTES){

      this.snackbarService.show("Maximum file size is 5 MB");

      return;

    }

    if(!ALLOWED_ATTACHMENT_TYPES.includes(file.type)){

      this.snackbarService.show("Only PDF, PNG and JPG files allowed");

      return;

    }

    this.selectedAttachmentFile=file;

  }submitRaiseRequest() {

  if (this.raiseRequestForm.invalid) {

    this.raiseRequestForm.markAllAsTouched();

    return;

  }

  this.isSubmittingTicket = true;

  this.submitErrorMessage = '';

  const formValue = this.raiseRequestForm.getRawValue();

  const formData = new FormData();

  formData.append('category', formValue.category ?? '');

  formData.append('subject', formValue.subject ?? '');

  formData.append('description', formValue.description ?? '');

  formData.append('priority', formValue.priority ?? 'MEDIUM');

  if (this.selectedAttachmentFile) {

    formData.append(
      'file',
      this.selectedAttachmentFile,
      this.selectedAttachmentFile.name
    );

  }

  this.helpdeskService.createTicket(formData)
  .pipe(takeUntil(this.destroy$))
  .subscribe({

    next: (ticket) => {

      this.snackbarService.show("Ticket created successfully.");

      this.closeRaiseRequestPanel();

      this.loadStats();

      this.loadTickets();

      // Open the newly created ticket
      if (ticket.ticketId) {
        this.onTicketRowClick(ticket.ticketId);
      }

      this.isSubmittingTicket = false;

    },

    error: () => {

      this.submitErrorMessage = "Unable to submit request.";

      this.isSubmittingTicket = false;

    }

  });
}

submitTicketReply(event:any){

  this.snackbarService.show(
    "Reply API will be added in Phase 2."
  );

}

getAttachmentErrorMessage():string{

  return '';

}

getFieldErrorMessage(field:string):string{

  const control=this.raiseRequestForm.get(field);

  if(!control || !control.touched){

    return '';

  }

  if(control.hasError('required')){

    return 'This field is required';

  }

  if(control.hasError('minlength')){

    return 'Minimum length not met';

  }

  if(control.hasError('maxlength')){

    return 'Maximum length exceeded';

  }

  return '';

}

retryLoadTickets(){

  this.loadTickets();

}

onPageChange(page:number){

  // Pagination will be added later

}

getTicketStatusClass(status:TicketStatus){

  switch(status){

    case TicketStatus.OPEN:
      return 'badge-open';

    case TicketStatus.IN_PROGRESS:
      return 'badge-in-progress';

    case TicketStatus.RESOLVED:
      return 'badge-resolved';

    case TicketStatus.CLOSED:
      return 'badge-closed';

    case TicketStatus.WAITING_ON_EMPLOYEE:
      return 'badge-waiting';

    default:
      return '';

  }

}
}