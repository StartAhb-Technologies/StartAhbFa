import { AfterViewInit, Component, ElementRef, OnInit, ViewChild } from '@angular/core';
import { FormBuilder, FormGroup, Validators, ReactiveFormsModule } from '@angular/forms';
import { CommonModule } from '@angular/common';
import { TicketService } from 'src/app/core/services/Ticket/ticket.service';
import { ActivatedRoute } from '@angular/router';
import Quill from 'quill';
import { QuillStorageService } from 'src/app/core/services/Ticket/quill-storage.service';

@Component({
  selector: 'app-raise-ticket',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule],
  templateUrl: './raise-ticket.component.html',
  styleUrls: ['./raise-ticket.component.scss']
})
export class RaiseTicketComponent implements OnInit, AfterViewInit {

  ticketForm!: FormGroup;

  @ViewChild('editorContainer')
  editorContainer!: ElementRef;

  private quill!: Quill;

  constructor(
    private fb: FormBuilder,
    private ticketService: TicketService,
    private route: ActivatedRoute,
    private quillStorage: QuillStorageService
  ) {}

  ngAfterViewInit(): void {
    this.quill = new Quill(this.editorContainer.nativeElement, {
      theme: 'snow'
    });
  }

  ngOnInit(): void {
    this.ticketForm = this.fb.group({
      title: ['', [Validators.required, Validators.minLength(3)]],
      priority: ['LOW', Validators.required],
      status: ['TO_DO', Validators.required],
      type: ['TICKET', Validators.required],
      parentId: [null],
      dueDate: [null, Validators.required]
    });

    this.route.queryParams.subscribe(params => {
      const allowedStatuses = ['TO_DO', 'IN_PROGRESS', 'IN_REVIEW', 'COMPLETE'];
      let status = params['status'];
      if (!allowedStatuses.includes(status)) {
        status = 'TO_DO';
      }
      this.ticketForm.patchValue({ status });
    });
  }

  isFieldInvalid(field: string): boolean {
    const control = this.ticketForm.get(field);
    return !!(control && control.invalid && control.touched);
  }

  onSubmit(): void {
    if (this.ticketForm.invalid) {
      this.ticketForm.markAllAsTouched();
      return;
    }

    const { description, ...request } = this.ticketForm.value;

    this.ticketService.createTask(request).subscribe({
      next: async (response) => {
        const ticketId = response.id;
        const delta = this.quill.getContents();
        await this.quillStorage.save(ticketId, delta);
        console.log('Ticket Created:', response);
        alert('🎉 Ticket created successfully!');
        this.ticketForm.reset({
          priority: 'LOW',
          status: 'TO_DO',
          type: 'TICKET',
          parentId: null
        });
        this.quill.setContents([]);
      },
      error: (err) => {
        console.error('Error creating ticket:', err);
        alert('⚠️ Failed to create ticket.');
      }
    });
  }
}