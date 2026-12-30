import { Component, OnInit, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { Router } from '@angular/router';
import { AuthService } from 'src/app/core/services/authservice/auth.service';
import { EmployeeDirectoryService } from './employee-directory.service';

type PortalRole = 'EMPLOYEE' | 'HR' | 'MANAGER';

interface ManagerOption {
  id: number;
  name: string;
  title?: string;
  reportCount?: number;
}

interface DepartmentOption {
  id: number;
  name: string;
}


interface RecentAssignment {
  fullName: string;
  managerName: string;
  role: PortalRole;
}

@Component({
  selector: 'app-register-employee',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule],
  templateUrl: './register-employee.component.html',
  styleUrl: './register-employee.component.scss'
})
export class RegisterEmployeeComponent implements OnInit {
  private fb = inject(FormBuilder);
  private router = inject(Router);
  private authService = inject(AuthService);
  private employeeDirectoryService = inject(EmployeeDirectoryService);

  roleOptions: { value: PortalRole; label: string; description: string }[] = [
    { value: 'EMPLOYEE', label: 'Employee', description: 'Logs time & attendance' },
    { value: 'HR', label: 'HR', description: 'Onboarding, leaves & payroll' },
    { value: 'MANAGER', label: 'Manager', description: 'Approves team timesheets' }
  ];

  managers: ManagerOption[] = [];

  // departments: string[] = ['Engineering', 'HR', 'Product', 'Sales', 'Operations', 'Finance'];
  departments: DepartmentOption[] = [];

  workLocations: string[] = [
    'Hybrid — Hyderabad',
    'Remote',
    'On-site — Hyderabad',
    'On-site — Bangalore'
  ];

  roleCounts = {
    total: 0,
    employee: 0,
    hr: 0,
    manager: 0
  };

  recentAssignments: RecentAssignment[] = [];

  submitting = false;
  submitted = false;
  successMessage = '';
  errorMessage = '';
  copiedField: 'username' | 'password' | 'all' | null = null;
  credentialsModal: {
    fullName: string;
    empCode: string;
    role: string;
    username: string;
    tempPassword: string;
  } | null = null;

  registerForm: FormGroup = this.fb.group({
    empCode: ['', Validators.required],
    firstName: ['', Validators.required],
    lastName: ['', Validators.required],
    email: ['', [Validators.required, Validators.email]],
    phone: [''],
    joiningDate: [new Date().toISOString().split('T')[0]],
    status: ['ACTIVE'],
    role: ['', Validators.required],
    managerId: ['', Validators.required],

    // department: ['', Validators.required],
    departmentId: ['', Validators.required],

    designation: [''],
    annualCtc: [null],
    panNumber: [''],
    workLocation: ['Hybrid — Hyderabad']
  });

  ngOnInit(): void {
    this.loadManagers();
    this.loadDepartments();
    this.loadSummary();
  }

  loadManagers(): void {
    const token = this.authService.getAccessToken();
    this.employeeDirectoryService.getManagers(token).subscribe({
      next: (res: any) => {
        const list = res?.data ?? res ?? [];
        this.managers = (Array.isArray(list) ? list : []).map((m: any) => ({
          id: m.id,
          name:
            m.fullName ||
            `${m.firstName ?? ''} ${m.lastName ?? ''}`.trim() ||
            m.name ||
            m.username ||
            m.email,
          title: m.designation || m.title || '',
          reportCount: m.reportCount
        }));
      },
      error: (err: any) => {
        console.warn('Managers API not ready yet:', err?.status || err?.message);
        this.managers = [];
      }
    });
  }

  loadDepartments(): void {
    const token = this.authService.getAccessToken();
    this.employeeDirectoryService.getDepartments(token).subscribe({
      next: (res: any) => {
        const list = res?.data ?? res ?? [];
        this.departments = (Array.isArray(list) ? list : []).map((d: any) => ({
          id: Number(d.id),
          name: d.name
        }));
      },
      error: (err: any) => {
        console.warn('Failed to load departments:', err?.status || err?.message);
        this.departments = [];
      }
    });
  }

  loadSummary(): void {
    const token = this.authService.getAccessToken();
    this.employeeDirectoryService.getSummary(token).subscribe({
      next: (res: any) => {
        const data = res?.data ?? res;
        if (data?.roleCounts) {
          this.roleCounts = {
            total: Number(data.roleCounts.total ?? 0),
            employee: Number(data.roleCounts.employee ?? 0),
            hr: Number(data.roleCounts.hr ?? 0),
            manager: Number(data.roleCounts.manager ?? 0)
          };
        }
        if (Array.isArray(data?.recentAssignments)) {
          this.recentAssignments = data.recentAssignments;
        }
      },
      error: () => {
        // Backend summary endpoint not implemented yet; keep zero/empty state
      }
    });
  }

  selectRole(role: PortalRole): void {
    const roleControl = this.registerForm.get('role');
    roleControl?.setValue(role);
    roleControl?.markAsDirty();
    roleControl?.markAsTouched();
    this.errorMessage = '';
  }

  isInvalid(controlName: string): boolean {
    const control = this.registerForm.get(controlName);
    return !!(control && control.invalid && (control.touched || control.dirty || this.submitted));
  }

  onSubmit(): void {
    this.submitted = true;
    this.successMessage = '';
    this.errorMessage = '';
    this.credentialsModal = null;
    this.copiedField = null;
    this.registerForm.markAllAsTouched();

    const role = this.registerForm.get('role')?.value as PortalRole | '';
    const managerId = this.registerForm.get('managerId')?.value;

    if (!role || !managerId) {
      this.errorMessage = 'Please select both a Portal Role and a Reporting Manager before submitting.';
      return;
    }

    if (this.registerForm.invalid) {
      this.errorMessage = 'Please fill in all required fields correctly.';
      return;
    }

    this.submitting = true;
    const token = this.authService.getAccessToken();
    const formVal = this.registerForm.value;

    const payload = {
      empCode: formVal.empCode?.trim(),
      firstName: formVal.firstName?.trim(),
      lastName: formVal.lastName?.trim(),
      fullName: `${formVal.firstName?.trim()} ${formVal.lastName?.trim()}`.trim(),
      email: formVal.email?.trim(),
      phone: formVal.phone?.trim() || null,
      joiningDate: formVal.joiningDate || null,
      status: formVal.status,
      role,
      managerId: Number(managerId),
      departmentId: Number(formVal.departmentId),
      designation: formVal.designation?.trim() || null,
      annualCtc: formVal.annualCtc ? Number(formVal.annualCtc) : null,
      panNumber: formVal.panNumber?.trim() || null,
      workLocation: formVal.workLocation
    };

    this.employeeDirectoryService.registerEmployee(payload, token).subscribe({
      next: (res: any) => {
        const data = res?.data ?? res;

        if (res?.success === false) {
          this.submitting = false;
          this.errorMessage = res?.message || 'Registration failed.';
          return;
        }

        const selectedManager = this.managers.find((m) => String(m.id) === String(managerId));
        const managerName = data?.managerName || selectedManager?.name || 'Assigned Manager';

        this.recentAssignments.unshift({
          fullName: payload.fullName,
          managerName,
          role
        });

        if (data?.roleCounts) {
          this.roleCounts = {
            total: Number(data.roleCounts.total ?? this.roleCounts.total + 1),
            employee: Number(data.roleCounts.employee ?? this.roleCounts.employee),
            hr: Number(data.roleCounts.hr ?? this.roleCounts.hr),
            manager: Number(data.roleCounts.manager ?? this.roleCounts.manager)
          };
        } else {
          this.roleCounts.total += 1;
          if (role === 'EMPLOYEE') this.roleCounts.employee += 1;
          if (role === 'HR') this.roleCounts.hr += 1;
          if (role === 'MANAGER') this.roleCounts.manager += 1;
        }

        this.submitting = false;
        this.submitted = false;
        this.resetFormFields();
        this.successMessage = res?.message || `${payload.fullName} registered successfully!`;
        this.credentialsModal = {
          fullName: data?.fullName || payload.fullName,
          empCode: data?.empCode || payload.empCode || '',
          role: this.formatRoleLabel(role),
          username: data?.username || '',
          tempPassword: data?.tempPassword || ''
        };
      },
      error: (err: any) => {
        this.submitting = false;
        this.errorMessage =
          err?.error?.message || 'Unable to register employee. Please verify backend service is running.';
      }
    });
  }

  resetForm(): void {
    this.submitted = false;
    this.successMessage = '';
    this.errorMessage = '';
    this.credentialsModal = null;
    this.copiedField = null;
    this.resetFormFields();
  }

  copyCredential(value: string, field: 'username' | 'password' | 'all'): void {
    if (!value || !navigator?.clipboard?.writeText) return;
    navigator.clipboard.writeText(value).then(() => {
      this.copiedField = field;
      setTimeout(() => {
        if (this.copiedField === field) {
          this.copiedField = null;
        }
      }, 2000);
    });
  }

  copyAllCredentials(): void {
    if (!this.credentialsModal) return;
    const text = `Username: ${this.credentialsModal.username}\nTemporary Password: ${this.credentialsModal.tempPassword}`;
    this.copyCredential(text, 'all');
  }

  closeCredentialsModal(): void {
    this.credentialsModal = null;
    this.copiedField = null;
  }

  private resetFormFields(): void {
    this.registerForm.reset({
      empCode: '',
      firstName: '',
      lastName: '',
      email: '',
      phone: '',
      joiningDate: new Date().toISOString().split('T')[0],
      status: 'ACTIVE',
      role: '',
      managerId: '',
      departmentId: '',
      designation: '',
      annualCtc: null,
      panNumber: '',
      workLocation: 'Hybrid — Hyderabad'
    });
  }

  viewAllEmployees(): void {
    this.router.navigate(['/layout/employee-directory/directory']);
  }

  formatRoleLabel(role: PortalRole): string {
    if (role === 'HR') return 'HR';
    if (role === 'MANAGER') return 'Manager';
    return 'Employee';
  }
}
