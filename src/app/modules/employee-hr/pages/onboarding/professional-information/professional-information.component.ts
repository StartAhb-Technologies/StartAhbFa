
import { Component, OnInit, OnDestroy } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormArray, FormGroup, ReactiveFormsModule, Validators, FormBuilder } from '@angular/forms';
import { Subscription, Observable } from 'rxjs';
import { ProfessionalInformationService} from 'src/app/core/services/Onboarding-Hr/professional-information.service';
import { BasicInformationService } from 'src/app/core/services/Onboarding-Hr/basic-information.service';
import { WorkExperienceRequest,WorkExperienceResponse,EmployeeEducationRequest,EmployeeEducationResponse } from 'src/app/models/HR_Models/professional-information.model';
import { AuthService } from 'src/app/core/services/authservice/auth.service';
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
    name: '',
    companyName: '',
    employeeId: '',
    signature: '',
    profilePhoto: ''
  };

  actualEmployeeId: string | null = null; 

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
    private basicInformationService: BasicInformationService,
    private authService : AuthService
  ) {
    this.actualEmployeeId = this.authService.getId()??null;
    this.employeeData.name = localStorage.getItem('loggedInUsername') ?? '';
    this.employeeData.employeeId = this.actualEmployeeId ?? '';
  }

  ngOnInit(): void {
    this.initializeForm();
    this.loadEmployeeHeader();
    this.loadProfessionalData();
  }

  loadEmployeeHeader(): void {
    const sub = this.basicInformationService.getMyEmployee().subscribe({
      next: (basic) => {
        const fullName = `${basic.firstName ?? ''} ${basic.lastName ?? ''}`.trim();
        if (fullName) {
          this.employeeData.name = fullName;
        }
        this.employeeData.companyName = basic.companyName ?? '';
        this.employeeData.employeeId = basic.employeeCode ?? this.employeeData.employeeId;
      },
      error: () => {}
    });
    this.subscriptions.add(sub);
  }

  initializeForm(): void {
    this.professionalForm = this.fb.group({
      isFresher: [false],
      workExperiences: this.fb.array([]),
      education: this.fb.group({
        college :['',Validators.required],
        degree: ['', Validators.required],
        field: ['', Validators.required],
        year: ['', Validators.required],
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

  loadPhotoFromBackend(): void {
  const sub = this.professionalService.getPhoto(Number(this.actualEmployeeId)).subscribe({
    next: (blob) => {
      const reader = new FileReader();
      reader.onload = (e) => {
        this.employeeData.profilePhoto = e.target?.result as string;
      };
      reader.readAsDataURL(blob);
    },
    error: (error) => {
      if (error.status === 404) {
        this.hasPhoto = false;
      }
    }
  });
  this.subscriptions.add(sub);
  }

  loadSignatureFromBackend(): void {
  const sub = this.professionalService.getSignature(Number(this.actualEmployeeId)).subscribe({
    next: (blob) => {
      const reader = new FileReader();
      reader.onload = (e) => {
        this.employeeData.signature = e.target?.result as string;
      };
      reader.readAsDataURL(blob);
    },
    error: (error) => {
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
    const expSub = this.professionalService.getAllWorkExperiences(Number(this.actualEmployeeId)).subscribe({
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
        this.isLoading = false;
      }
    });
    this.subscriptions.add(expSub);

    // Load education
    const eduSub = this.professionalService.getEmployeeEducation(Number(this.actualEmployeeId)).subscribe({
      next: (education) => {
        this.existingEducation = education;
        if (education) {
          this.populateEducation(education);
        }
      },
    });
    this.subscriptions.add(eduSub);
    const cardSub = this.professionalService.getEmployeeCard(Number(this.actualEmployeeId)).subscribe({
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
      college:education.college,
      degree: education.degree,
      field: education.field,
      year: education.year,
      status: education.status || 'COMPLETED'
    });
  }
  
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
        employeeId: Number(this.actualEmployeeId),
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
          completed++;
          if (completed === total) {
            this.isSaving = false;
            this.isEditing = false;
            this.professionalForm.disable({ emitEvent: false });
            this.loadProfessionalData();
          }
        },
        error: (error) => {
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
      employeeId: Number(this.actualEmployeeId),
      college: educationData.college,
      degree: educationData.degree,
      field: educationData.field,
      year: educationData.year,
      status: educationData.status
    };

    let request$: Observable<EmployeeEducationResponse>;
    
    if (this.existingEducation) {
      request$ = this.professionalService.updateEmployeeEducation(
        Number(this.actualEmployeeId), 
        request
      );
    } else {
      request$ = this.professionalService.createEmployeeEducation(request);
    }

    const sub = request$.subscribe({
      next: (response) => {
        this.existingEducation = response;
        this.isSaving = false;
        this.isEditing = false;
        this.professionalForm.disable({ emitEvent: false });
        this.loadProfessionalData();
      },
      error: () => {
        this.isSaving = false;
        alert('⚠️ Failed to save education');
      }
    });
    this.subscriptions.add(sub);
  }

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
            this.workExperiences.removeAt(index);
            this.isDeleting = false;
            this.loadProfessionalData();
          },
          error: () => {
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

  toggleEditSave(): void {
    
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
    
    const sub = this.professionalService.uploadPhoto(Number(this.actualEmployeeId), file).subscribe({
      next: (response) => {
        this.hasPhoto = response.photo || false;
        this.loadPhotoFromBackend(); // ✅ Load from backend instead of local
        this.isSaving = false;
      },
      error: (error) => {
        this.isSaving = false;
        alert('⚠️ Failed to upload photo');
      }
    });
    this.subscriptions.add(sub);
  }
  input.value = '';
  }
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
    
    const sub = this.professionalService.uploadSignature(Number(this.actualEmployeeId), file).subscribe({
      next: (response) => {
        this.hasSignature = response.signature || false;
        this.loadSignatureFromBackend(); // ✅ Load from backend instead of local
        this.isSaving = false;
      },
      error: (error) => {
        this.isSaving = false;
        alert('⚠️ Failed to upload signature');
      }
    });
    this.subscriptions.add(sub);
  }
  input.value = '';
  }
  removeProfilePhoto(): void {
  if (!confirm('Are you sure you want to remove your profile photo?')) return;
  
  this.isDeleting = true;
  
  const sub = this.professionalService.deleteEmployeeCardPhoto(Number(this.actualEmployeeId)).subscribe({
    next: (response) => {
      this.hasPhoto = false;
      this.employeeData.profilePhoto = '';
      this.isDeleting = false;
    },
    error: (error) => {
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
  
  const sub = this.professionalService.deleteEmployeeCardSignature(Number(this.actualEmployeeId)).subscribe({
    next: (response) => {
      this.hasSignature = false;
      this.employeeData.signature = '';
      this.isDeleting = false;
    },
    error: (error) => {
      this.isDeleting = false;
      alert('⚠️ Failed to remove signature');
    }
  });
  this.subscriptions.add(sub);
  }
  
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