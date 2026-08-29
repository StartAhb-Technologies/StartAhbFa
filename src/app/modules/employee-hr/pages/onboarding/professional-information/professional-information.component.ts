// professional-information.component.ts (Fixed)

import { Component, OnInit, OnDestroy } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormArray, FormGroup, ReactiveFormsModule, Validators, FormBuilder } from '@angular/forms';
import { Subscription, Observable } from 'rxjs';
import { 
  ProfessionalInformationService, 
  WorkExperienceRequest,
  WorkExperienceResponse,
  EmployeeEducationRequest,
  EmployeeEducationResponse,
  EmployeeCardRequest
} from 'src/app/core/services/professional-information.service';

@Component({
  selector: 'app-professional-information',
  standalone: true,
  imports: [
    CommonModule,
    ReactiveFormsModule
  ],
  templateUrl: './professional-information.component.html',
  styleUrls: ['./professional-information.component.scss']
})
export class ProfessionalInformationComponent implements OnInit, OnDestroy {
  
  professionalForm!: FormGroup;
  private subscriptions: Subscription = new Subscription();
  
  employeeData = {
    name: 'Petla Sai Tharun',
    companyName: 'Purview Consultation Service',
    employeeId: 'PLT018',
    signature: '',
    profilePhoto: ''
  };

  actualEmployeeId: number = 1; 

  isHoveringProfile: boolean = false;
  isHoveringSignature: boolean = false;
  
  isLoading: boolean = false;
  isSaving: boolean = false;
  isDeleting: boolean = false;
  isEditing: boolean = false;
  
  hasPhoto : boolean = false;
  hasSignature : boolean = false;
  existingWorkExperiences: WorkExperienceResponse[] = [];
  existingEducation: EmployeeEducationResponse | null = null;

  constructor(
    private fb: FormBuilder,
    private professionalService: ProfessionalInformationService,
  ) {}

  ngOnInit(): void {
    this.initializeForm();
    this.loadProfessionalData();
  }

  initializeForm(): void {
    this.professionalForm = this.fb.group({
      isFresher: [false],
      workExperiences: this.fb.array([]),
      education: this.fb.group({
        degree: ['B.Tech', Validators.required],
        field: ['Computer Science', Validators.required],
        year: [2026, Validators.required],
        status: ['COMPLETED', Validators.required]
      })
    });

    // Subscribe to isFresher changes
    const isFresherSub = this.professionalForm.get('isFresher')?.valueChanges.subscribe(isFresher => {
      if (!this.isLoading) {
        this.handleFresherToggle(isFresher);
      }
    });
    
    if (isFresherSub) {
      this.subscriptions.add(isFresherSub);
    }
  }

  createWorkExperienceFormGroup(): FormGroup {
    return this.fb.group({
      id: [null],
      previousCompany: ['', Validators.required],
      previousDesignation: ['', Validators.required],
      fromDate: [''],
      toDate: [''],
      noOfMonths: [{value: '', disabled: true}],
      jobDescription: ['']
    });
  }

  get workExperiences(): FormArray {
    return this.professionalForm.get('workExperiences') as FormArray;
  }

  // ============================================
  // HANDLE FRESHER TOGGLE - FIXED
  // ============================================
  
  handleFresherToggle(isFresher: boolean): void {
    if (this.isLoading) return;

    if (isFresher) {
      // Delete all existing work experiences from backend
      if (this.existingWorkExperiences.length > 0) {
        this.deleteAllWorkExperiences();
      }
      
      // Clear the form array and add one disabled experience
      this.clearWorkExperiences();
      const newGroup = this.createWorkExperienceFormGroup();
      newGroup.disable(); // Disable all fields
      this.workExperiences.push(newGroup);
      
      // Disable the entire form except isFresher
      this.professionalForm.disable({ emitEvent: false });
      this.professionalForm.get('isFresher')?.enable({ emitEvent: false });
      this.isEditing = false;
      
    } else {
      // Not a fresher - enable editing
      this.clearWorkExperiences();
      
      // Add one enabled experience entry
      const newGroup = this.createWorkExperienceFormGroup();
      this.setupMonthCalculation(newGroup);
      this.workExperiences.push(newGroup);
      
      // Enable the form for editing
      this.professionalForm.enable({ emitEvent: false });
      this.isEditing = true;
      
      // Disable noOfMonths field (it's auto-calculated)
      this.workExperiences.controls.forEach(control => {
        control.get('noOfMonths')?.disable({ emitEvent: false });
      });
    }
  }

  deleteAllWorkExperiences(): void {
    this.existingWorkExperiences.forEach(exp => {
      if (exp.id) {
        const sub = this.professionalService.deleteWorkExperience(exp.id).subscribe({
          next: () => console.log('✅ Experience deleted:', exp.id),
          error: (error) => console.error('❌ Error deleting:', error)
        });
        this.subscriptions.add(sub);
      }
    });
    this.existingWorkExperiences = [];
  }

  clearWorkExperiences(): void {
    while (this.workExperiences.length > 0) {
      this.workExperiences.removeAt(0);
    }
  }

  // ============================================
  // LOAD DATA FROM BACKEND - FIXED
  // ============================================

  loadPhotoFromBackend(): void {
  const sub = this.professionalService.getPhoto(this.actualEmployeeId).subscribe({
    next: (blob) => {
      const reader = new FileReader();
      reader.onload = (e) => {
        this.employeeData.profilePhoto = e.target?.result as string;
      };
      reader.readAsDataURL(blob);
    },
    error: (error) => {
      console.error('Error loading photo:', error);
      if (error.status === 404) {
        this.hasPhoto = false;
      }
    }
  });
  this.subscriptions.add(sub);
}

loadSignatureFromBackend(): void {
  const sub = this.professionalService.getSignature(this.actualEmployeeId).subscribe({
    next: (blob) => {
      const reader = new FileReader();
      reader.onload = (e) => {
        this.employeeData.signature = e.target?.result as string;
      };
      reader.readAsDataURL(blob);
    },
    error: (error) => {
      console.error('Error loading signature:', error);
      if (error.status === 404) {
        this.hasSignature = false;
      }
    }
  });
  this.subscriptions.add(sub);
}

  loadProfessionalData(): void {
    this.isLoading = true;
    
    // Load work experiences
    const expSub = this.professionalService.getAllWorkExperiences(this.actualEmployeeId).subscribe({
      next: (experiences) => {
        this.existingWorkExperiences = experiences;
        
        // Clear existing form array
        this.clearWorkExperiences();
        
        if (experiences && experiences.length > 0) {
          // Has experience - not a fresher
          this.professionalForm.get('isFresher')?.setValue(false, { emitEvent: false });
          this.populateWorkExperiences(experiences);
          this.professionalForm.disable({ emitEvent: false });
          this.isEditing = false;
        } else {
          // No experience - fresher
          this.professionalForm.get('isFresher')?.setValue(true, { emitEvent: false });
          const newGroup = this.createWorkExperienceFormGroup();
          newGroup.disable();
          this.workExperiences.push(newGroup);
          this.professionalForm.disable({ emitEvent: false });
          this.professionalForm.get('isFresher')?.enable({ emitEvent: false });
          this.isEditing = false;
        }
        this.isLoading = false;
      },
      error: (error) => {
        console.error('Error loading work experiences:', error);
        this.isLoading = false;
      }
    });
    this.subscriptions.add(expSub);

    // Load education
    const eduSub = this.professionalService.getEmployeeEducation(this.actualEmployeeId).subscribe({
      next: (education) => {
        this.existingEducation = education;
        if (education) {
          this.populateEducation(education);
        }
      },
      error: (error) => {
        console.error('Error loading education:', error);
      }
    });
    this.subscriptions.add(eduSub);
    const cardSub = this.professionalService.getEmployeeCard(this.actualEmployeeId).subscribe({
      next: (card) => {
        this.hasPhoto = card.photo || false;
        this.hasSignature = card.signature || false;
        
        if (this.hasPhoto) {
          this.loadPhotoFromBackend();
        }
        if (this.hasSignature) {
          this.loadSignatureFromBackend();
        }
      },
      error: (error) => {
        console.error('Error loading employee card:', error);
        if (error.status === 404) {
          this.hasPhoto = false;
          this.hasSignature = false;
        }
      }
    });
    this.subscriptions.add(cardSub);
  }

  populateWorkExperiences(experiences: WorkExperienceResponse[]): void {
    experiences.forEach(exp => {
      const expGroup = this.createWorkExperienceFormGroup();
      const months = this.calculateMonths(exp.fromDate, exp.toDate);
      expGroup.patchValue({
        id: exp.id,
        previousCompany: exp.previousCompany,
        previousDesignation: exp.previousDesignation,
        fromDate: exp.fromDate,
        toDate: exp.toDate,
        noOfMonths: months,
        jobDescription: exp.jobDescription
      });
      this.setupMonthCalculation(expGroup);
      this.workExperiences.push(expGroup);
    });
  }

  setupMonthCalculation(expGroup: FormGroup): void {
    const fromDateControl = expGroup.get('fromDate');
    const toDateControl = expGroup.get('toDate');
    const monthsControl = expGroup.get('noOfMonths');

    const updateMonths = () => {
      const fromDate = fromDateControl?.value;
      const toDate = toDateControl?.value;
      
      if (fromDate) {
        const months = this.calculateMonths(fromDate, toDate);
        monthsControl?.setValue(months > 0 ? months : 0);
      } else {
        monthsControl?.setValue('');
      }
    };

    // Clean up old subscriptions if any
    const sub1 = fromDateControl?.valueChanges.subscribe(() => updateMonths());
    const sub2 = toDateControl?.valueChanges.subscribe(() => updateMonths());
    
    if (sub1) this.subscriptions.add(sub1);
    if (sub2) this.subscriptions.add(sub2);
  }

  populateEducation(education: EmployeeEducationResponse): void {
    this.professionalForm.get('education')?.patchValue({
      degree: education.degree,
      field: education.field,
      year: education.year,
      status: education.status || 'COMPLETED'
    });
  }

  // ============================================
  // SAVE METHODS
  // ============================================
  
  saveProfessionalInformation(): void {
    const isFresher = this.professionalForm.get('isFresher')?.value;
    
    if (isFresher) {
      // Only save education for fresher
      const educationGroup = this.professionalForm.get('education');
      if (educationGroup?.invalid) {
        this.markFormGroupTouched(this.professionalForm);
        alert('⚠️ Please fill all required education fields');
        return;
      }
      this.isSaving = true;
      this.saveEducation(this.professionalForm.value.education);
      return;
    }

    if (this.professionalForm.invalid) {
      this.markFormGroupTouched(this.professionalForm);
      alert('⚠️ Please fill all required fields');
      return;
    }

    this.isSaving = true;
    const formValue = this.professionalForm.value;

    // Save work experiences
    this.saveWorkExperiences(formValue.workExperiences);
    
    // Save education
    this.saveEducation(formValue.education);
  }

  saveWorkExperiences(experiences: any[]): void {
    const isFresher = this.professionalForm.get('isFresher')?.value || false;
    
    if (isFresher || !experiences || experiences.length === 0) {
      this.isSaving = false;
      this.isEditing = false;
      this.professionalForm.disable({ emitEvent: false });
      return;
    }

    let completed = 0;
    const total = experiences.length;
    
    experiences.forEach((exp, index) => {
      const expGroup = this.workExperiences.at(index);
      const monthsValue = expGroup.get('noOfMonths')?.value;
      
      const request: WorkExperienceRequest = {
        employeeId: this.actualEmployeeId,
        fresher: false,
        previousCompany: exp.previousCompany,
        previousDesignation: exp.previousDesignation,
        fromDate: exp.fromDate,
        toDate: exp.toDate || undefined,
        noOfMonths: monthsValue || 0,
        jobDescription: exp.jobDescription || undefined,
      };

      let request$: Observable<WorkExperienceResponse>;
      
      if (exp.id) {
        request$ = this.professionalService.updateWorkExperience(exp.id, request);
      } else {
        request$ = this.professionalService.createWorkExperience(request);
      }

      const sub = request$.subscribe({
        next: (response) => {
          console.log(`✅ Work experience ${index + 1} saved:`, response);
          completed++;
          if (completed === total) {
            this.isSaving = false;
            this.isEditing = false;
            this.professionalForm.disable({ emitEvent: false });
            this.loadProfessionalData();
          }
        },
        error: (error) => {
          console.error(`❌ Error saving work experience ${index + 1}:`, error);
          completed++;
          if (completed === total) {
            this.isSaving = false;
            this.isEditing = false;
          }
        }
      });
      this.subscriptions.add(sub);
    });
  }

  saveEducation(educationData: any): void {
    if (!educationData.status) {
      alert('⚠️ Please select education status');
      this.isSaving = false;
      return;
    }

    const request: EmployeeEducationRequest = {
      employeeId: this.actualEmployeeId,
      degree: educationData.degree,
      field: educationData.field,
      year: educationData.year,
      status: educationData.status
    };

    let request$: Observable<EmployeeEducationResponse>;
    
    if (this.existingEducation) {
      request$ = this.professionalService.updateEmployeeEducation(
        this.actualEmployeeId, 
        request
      );
    } else {
      request$ = this.professionalService.createEmployeeEducation(request);
    }

    const sub = request$.subscribe({
      next: (response) => {
        console.log('✅ Education saved:', response);
        this.existingEducation = response;
        this.isSaving = false;
        this.isEditing = false;
        this.professionalForm.disable({ emitEvent: false });
        this.loadProfessionalData();
      },
      error: (error) => {
        console.error('❌ Error saving education:', error);
        this.isSaving = false;
        alert('⚠️ Failed to save education');
      }
    });
    this.subscriptions.add(sub);
  }

  // ============================================
  // WORK EXPERIENCE CRUD
  // ============================================
  
  addWorkExperience(): void {
    const isFresher = this.professionalForm.get('isFresher')?.value;
    if (!isFresher && this.isEditing) {
      const newGroup = this.createWorkExperienceFormGroup();
      this.setupMonthCalculation(newGroup);
      newGroup.get('noOfMonths')?.disable();
      this.workExperiences.push(newGroup);
    }
  }

  removeWorkExperience(index: number): void {
    if (this.workExperiences.length > 1) {
      const expGroup = this.workExperiences.at(index);
      const expId = expGroup.get('id')?.value;
      
      if (expId) {
        this.isDeleting = true;
        const sub = this.professionalService.deleteWorkExperience(expId).subscribe({
          next: () => {
            console.log('✅ Work experience deleted');
            this.workExperiences.removeAt(index);
            this.isDeleting = false;
            this.loadProfessionalData();
          },
          error: (error) => {
            console.error('❌ Error deleting work experience:', error);
            this.isDeleting = false;
            alert('⚠️ Failed to delete work experience');
          }
        });
        this.subscriptions.add(sub);
      } else {
        this.workExperiences.removeAt(index);
      }
    }
  }

  // ============================================
  // TOGGLE EDIT/SAVE - FIXED
  // ============================================
  
  toggleEditSave(): void {
    const isFresher = this.professionalForm.get('isFresher')?.value;
    
    if (this.professionalForm.disabled && !this.isEditing) {
      // Currently in view mode - switch to edit mode
      this.enableEditing();
      return;
    }
    
    if (this.isEditing) {
      // Currently in edit mode - save changes
      this.saveProfessionalInformation();
    } else {
      // Enable editing
      this.enableEditing();
    }
  }

  enableEditing(): void {
    this.isEditing = true;
    this.professionalForm.enable({ emitEvent: false });
    
    const isFresher = this.professionalForm.get('isFresher')?.value;
    
    if (isFresher) {
      // Fresher: disable all work experience fields
      this.workExperiences.controls.forEach(control => {
        control.disable({ emitEvent: false });
      });
    } else {
      // Not fresher: enable work experience fields, but keep noOfMonths disabled
      this.workExperiences.controls.forEach(control => {
        control.enable({ emitEvent: false });
        control.get('noOfMonths')?.disable({ emitEvent: false });
      });
    }
    
    // Always keep isFresher enabled
    this.professionalForm.get('isFresher')?.enable({ emitEvent: false });
  }

  // ============================================
  // PHOTO AND SIGNATURE UPLOAD
  // ============================================
  
  // Replace onProfilePhotoUpload with this
onProfilePhotoUpload(event: Event): void {
  const input = event.target as HTMLInputElement;
  if (input.files && input.files.length > 0) {
    const file = input.files[0];
    
    if (!file.type.startsWith('image/')) {
      alert('⚠️ Please select an image file.');
      return;
    }
    
    if (file.size > 5 * 1024 * 1024) {
      alert('⚠️ File size should be less than 5MB.');
      return;
    }
    
    this.isSaving = true;
    
    const sub = this.professionalService.uploadPhoto(this.actualEmployeeId, file).subscribe({
      next: (response) => {
        console.log('✅ Photo uploaded successfully:', response);
        this.hasPhoto = response.photo || false;
        this.loadPhotoFromBackend(); // ✅ Load from backend instead of local
        this.isSaving = false;
      },
      error: (error) => {
        console.error('❌ Error uploading photo:', error);
        this.isSaving = false;
        alert('⚠️ Failed to upload photo');
      }
    });
    this.subscriptions.add(sub);
  }
  input.value = '';
}

// Replace onSignatureUpload with this
onSignatureUpload(event: Event): void {
  const input = event.target as HTMLInputElement;
  if (input.files && input.files.length > 0) {
    const file = input.files[0];
    
    if (!file.type.startsWith('image/')) {
      alert('⚠️ Please select an image file.');
      return;
    }
    
    if (file.size > 2 * 1024 * 1024) {
      alert('⚠️ File size should be less than 2MB.');
      return;
    }
    
    this.isSaving = true;
    
    const sub = this.professionalService.uploadSignature(this.actualEmployeeId, file).subscribe({
      next: (response) => {
        console.log('✅ Signature uploaded successfully:', response);
        this.hasSignature = response.signature || false;
        this.loadSignatureFromBackend(); // ✅ Load from backend instead of local
        this.isSaving = false;
      },
      error: (error) => {
        console.error('❌ Error uploading signature:', error);
        this.isSaving = false;
        alert('⚠️ Failed to upload signature');
      }
    });
    this.subscriptions.add(sub);
  }
  input.value = '';
}
// Replace removeProfilePhoto with this
removeProfilePhoto(): void {
  if (!confirm('Are you sure you want to remove your profile photo?')) return;
  
  this.isDeleting = true;
  
  const sub = this.professionalService.deleteEmployeeCardPhoto(this.actualEmployeeId).subscribe({
    next: (response) => {
      console.log('✅ Photo removed:', response);
      this.hasPhoto = false;
      this.employeeData.profilePhoto = '';
      this.isDeleting = false;
    },
    error: (error) => {
      console.error('❌ Error removing photo:', error);
      this.isDeleting = false;
      alert('⚠️ Failed to remove photo');
    }
  });
  this.subscriptions.add(sub);
}

// Replace removeSignature with this
removeSignature(): void {
  if (!confirm('Are you sure you want to remove your signature?')) return;
  
  this.isDeleting = true;
  
  const sub = this.professionalService.deleteEmployeeCardSignature(this.actualEmployeeId).subscribe({
    next: (response) => {
      console.log('✅ Signature removed:', response);
      this.hasSignature = false;
      this.employeeData.signature = '';
      this.isDeleting = false;
    },
    error: (error) => {
      console.error('❌ Error removing signature:', error);
      this.isDeleting = false;
      alert('⚠️ Failed to remove signature');
    }
  });
  this.subscriptions.add(sub);
}

  // ============================================
  // HELPER METHODS
  // ============================================
  
  toggleProfilePhoto(): void {
    this.employeeData.profilePhoto 
      ? this.removeProfilePhoto() 
      : this.triggerProfileUpload();
  }

  triggerProfileUpload(): void {
    const fileInput = document.getElementById('profilePhotoInput') as HTMLInputElement;
    if (fileInput) {
      fileInput.click();
    }
  }

  toggleSignature(): void {
    this.employeeData.signature 
      ? this.removeSignature() 
      : this.triggerSignatureUpload();
  }

  triggerSignatureUpload(): void {
    const fileInput = document.getElementById('signatureInput') as HTMLInputElement;
    if (fileInput) {
      fileInput.click();
    }
  }

  setHover(state: boolean): void {
    this.isHoveringProfile = state;
  }

  setSignatureHover(state: boolean): void {
    this.isHoveringSignature = state;
  }

  onEdit(): void {
    console.log('✏️ Refresh button clicked');
    this.loadProfessionalData();
  }

  calculateMonths(startDate: string, endDate?: string): number {
    if (!startDate) return 0;
    const start = new Date(startDate);
    const end = endDate ? new Date(endDate) : new Date();
    const months = (end.getFullYear() - start.getFullYear()) * 12 + 
                   (end.getMonth() - start.getMonth());
    return Math.max(0, months);
  }

  markFormGroupTouched(formGroup: FormGroup): void {
    Object.values(formGroup.controls).forEach(control => {
      control.markAsTouched();
      if (control instanceof FormGroup) {
        this.markFormGroupTouched(control);
      }
      if (control instanceof FormArray) {
        control.controls.forEach(controlGroup => {
          if (controlGroup instanceof FormGroup) {
            this.markFormGroupTouched(controlGroup);
          }
        });
      }
    });
  }

  ngOnDestroy(): void {
    this.subscriptions.unsubscribe();
  }
}