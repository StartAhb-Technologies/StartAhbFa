import { CommonModule } from '@angular/common';
import { Component, OnInit } from '@angular/core';
import { FormBuilder, FormGroup, ReactiveFormsModule} from '@angular/forms';
import { UserHomeService } from 'src/app/core/services/user-home.service';
import { UserHomeResponse } from 'src/app/models/HR_Models/user-home-model';


@Component({
  selector: 'app-employee-hr-home',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule],
  templateUrl: './employee-hr-home.component.html',
  styleUrl: './employee-hr-home.component.scss',
})

export class EmployeeHrHomeComponent implements OnInit {
 
  userForm!: FormGroup;
  isLoading = true;
  errorMessage = '';

  firstName = '';
  lastName = '';

  constructor(
    private fb: FormBuilder,
    private userHomeService: UserHomeService
  ) {}

  ngOnInit(): void {
    this.initForm();
    this.loadEmployeeData();
  }

  private initForm(): void {
    this.userForm = this.fb.group({
      employeeId: [{ value: '', disabled: true }],
      department: [{ value: '', disabled: true }],
      designation: [{ value: '', disabled: true }],
      joiningDate: [{ value: '', disabled: true }],
      email: [{ value: '', disabled: true }],
      phoneNumber: [{ value: '', disabled: true }],
      status: [{ value: '', disabled: true }]
    });
  }

  private loadEmployeeData(): void {
    this.isLoading = true;
    this.errorMessage = '';

    this.userHomeService.getEmployeeHomeData().subscribe({
      next: (response: UserHomeResponse | null) => {
        console.log(response);
        if (response) {
          this.firstName = response.firstName ?? '';
          this.lastName = response.lastName ?? '';

          this.userForm.patchValue({
            employeeId: response.employeeId ?? '',
            department: response.department ?? '',
            designation: response.designation ?? '',
            joiningDate: response.joiningDate ?? '',
            email: response.email ?? '',
            phoneNumber: response.phoneNumber ?? '',
            status: response.status ?? ''
          });
        }

        this.isLoading = false;
      },
      error: (err) => {
        this.errorMessage = err.message || 'Failed to load employee data.';
        this.isLoading = false;
        console.error('Component Error:', err);
      }
    });
  }
}