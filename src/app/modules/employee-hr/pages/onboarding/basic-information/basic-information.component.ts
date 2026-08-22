import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';

import {
  BasicInformationService,
  EmployeeBasicInformation
} from '../../../../../core/services/Onboarding-Hr/basic-information.service';

import { AuthService } from 'src/app/core/services/authservice/auth.service';

@Component({
  selector: 'app-basic-information',
  standalone: true,
  imports: [
    CommonModule,
    FormsModule
  ],
  templateUrl: './basic-information.component.html',
  styleUrls: ['./basic-information.component.scss']
})
export class BasicInformationComponent implements OnInit {

  // =====================================================
  // UI STATE
  // =====================================================

  isLoading = false;
  isSaving = false;
  isEditMode = false;
  isSignatureEditMode = false;

  successMessage = '';
  errorMessage = '';

  readonly defaultProfileImage =
    'assets/default-avatar.svg';

  // =====================================================
  // DROPDOWNS
  // =====================================================

  readonly prefixes = [
    'Mr.',
    'Mrs.',
    'Ms.',
    'Dr.'
  ];

  readonly genders = [
    'Male',
    'Female',
    'Other'
  ];

  readonly bloodGroups = [
    'A+',
    'A-',
    'B+',
    'B-',
    'AB+',
    'AB-',
    'O+',
    'O-'
  ];

  readonly nationalities = [
    'Indian'
  ];

  readonly skillTypes = [
    'Skilled',
    'Semi Skilled',
    'Unskilled'
  ];

  readonly isdCodes = [
    '+91'
  ];

  // =====================================================
  // EMPLOYEE MODEL
  // =====================================================

  employee: EmployeeBasicInformation = {

    profileImage: this.defaultProfileImage,

    signature: '',

    prefix: '',

    firstName: '',

    middleName: '',

    lastName: '',

    employeeCode: '',

    dateOfBirth: '',

    gender: '',

    bloodGroup: '',

    nationality: '',

    workEmail: '',

    mobileNumber: '',

    skillType: '',

    biometricId: ''

  };

  private originalEmployee: EmployeeBasicInformation = {

    ...this.employee

  };

  private originalSignature = '';

 constructor(

  private basicInformationService: BasicInformationService,

  private authService: AuthService

) {}

  // =====================================================
  // INIT
  // =====================================================

 ngOnInit(): void {
 
  this.loadEmployee();

}
  // =====================================================
  // LOAD EMPLOYEE
  // =====================================================

loadEmployee(): void {

  this.isLoading = true;

  this.basicInformationService
    .getMyEmployee()
    .subscribe({

      next: (response) => {

        this.employee = {

          ...response,

          profileImage:
            response.profileImage || this.defaultProfileImage,

          signature:
          
            response.signature || ''

        };

        this.originalEmployee = {
          ...this.employee
        };

        this.originalSignature =
          this.employee.signature;

        this.isLoading = false;

      },

      error: (error) => {

        console.error(error);

        this.isLoading = false;

        this.errorMessage =
          'Employee profile not found.';

      }

    });

}
 // =====================================================
// EDIT PROFILE
// =====================================================

editProfile(): void {

  this.isEditMode = true;

  this.successMessage = '';

  this.errorMessage = '';

}

// =====================================================
// SAVE PROFILE
// =====================================================

saveProfile(): void {

  this.successMessage = '';

  this.errorMessage = '';

  this.isSaving = true;


  // ---------------------------------------------
  // CREATE NEW EMPLOYEE
  // ---------------------------------------------

  if (!this.originalEmployee.employeeCode) {

    
    this.basicInformationService
      .saveEmployee(this.employee)
      .subscribe({

        next: (response) => {

          this.employee = {

            ...response,

            profileImage:
              response.profileImage ||
              this.defaultProfileImage,

            signature:
              response.signature || ''

          };

          this.originalEmployee = {

            ...this.employee

          };

          this.originalSignature =
            this.employee.signature || '';

          this.isSaving = false;

          this.isEditMode = false;

          this.successMessage =
            'Employee created successfully.';

        },

        error: (error) => {

          console.error(error);

          this.isSaving = false;

          this.errorMessage =
            'Failed to create employee.';

        }

      });

    return;

  }



  // ---------------------------------------------
  // UPDATE EXISTING EMPLOYEE
  // ---------------------------------------------

  this.basicInformationService
    .updateEmployee(

      this.employee.employeeCode,

      this.employee

    )
    .subscribe({

      next: (response) => {

        this.employee = {

          ...response,

          profileImage:
            response.profileImage ||
            this.defaultProfileImage,

          signature:
            response.signature || ''

        };

        this.originalEmployee = {

          ...this.employee

        };

        this.originalSignature =
          this.employee.signature;

        this.isSaving = false;

        this.isEditMode = false;

        this.isSignatureEditMode = false;

        this.successMessage =
          'Profile updated successfully.';

      },

      error: (error) => {

        console.error(error);

        this.isSaving = false;

        this.errorMessage =
          error.message ||
          'Unable to update profile.';

      }

    });

}
// =====================================================
// CANCEL
// =====================================================

cancelEdit(): void {

  this.employee = {

    ...this.originalEmployee

  };

  this.employee.signature =
    this.originalSignature;

  this.isEditMode = false;

  this.isSignatureEditMode = false;

  this.successMessage = '';

  this.errorMessage = '';

}
// =====================================================
// RESET MESSAGES
// =====================================================

private resetMessages(): void {

  this.successMessage = '';

  this.errorMessage = '';

}
// =====================================================
// SUCCESS
// =====================================================

private showSuccess(
  message: string
): void {

  this.successMessage = message;

  this.errorMessage = '';

}
// =====================================================
// ERROR
// =====================================================

private showError(
  message: string
): void {

  this.errorMessage = message;

  this.successMessage = '';

}
// =====================================================
// PROFILE IMAGE
// =====================================================

onImageSelected(event: Event): void {

  const input = event.target as HTMLInputElement;

  if (!input.files || input.files.length === 0) {

    return;

  }

  const file = input.files[0];

  const reader = new FileReader();

  reader.onload = () => {

    this.employee.profileImage =
      reader.result as string;

  };

  reader.readAsDataURL(file);

}
// =====================================================
// DELETE PROFILE IMAGE
// =====================================================
deleteProfileImage(): void {

  this.employee.profileImage =
    this.defaultProfileImage;

}
// =====================================================
// SIGNATURE
// =====================================================

editSignature(): void {

  this.originalSignature =
    this.employee.signature;

  this.isSignatureEditMode = true;

}


onSignatureSelected(event: Event): void {

  const input =
    event.target as HTMLInputElement;

  if (!input.files || input.files.length === 0) {

    return;

  }

  const file = input.files[0];

  const reader = new FileReader();

  reader.onload = () => {

    this.employee.signature =
      reader.result as string;

  };

  reader.readAsDataURL(file);

}


deleteSignature(): void {

  this.employee.signature = '';

}


saveSignatureEdit(): void {

  this.originalSignature =
    this.employee.signature;

  this.isSignatureEditMode = false;

}


cancelSignatureEdit(): void {

  this.employee.signature =
    this.originalSignature;

  this.isSignatureEditMode = false;

}
// =====================================================
// RESET FORM
// =====================================================

resetForm(): void {

  this.employee = {

    profileImage: this.defaultProfileImage,

    signature: '',

    prefix: '',

    firstName: '',

    middleName: '',

    lastName: '',

    employeeCode: '',

    dateOfBirth: '',

    gender: '',

    bloodGroup: '',

    nationality: '',

    workEmail: '',

    mobileNumber: '',

    skillType: '',

    biometricId: ''

  };

}
}
