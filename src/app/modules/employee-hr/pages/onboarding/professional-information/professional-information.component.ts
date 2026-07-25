import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormArray, FormGroup, ReactiveFormsModule, Validators, FormBuilder } from '@angular/forms';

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
export class ProfessionalInformationComponent implements OnInit {
  
  professionalForm!: FormGroup;
  
  employeeData = {
    name: 'Petla Sai Tharun',
    companyName:'Purview Consultation Service',
    employeeId: 'PLT018',
    designation: 'Software Engineer',
    signature: '',
    profilePhoto: ''
  };

  isHoveringProfile: boolean = false;
  isHoveringSignature: boolean = false;


  constructor(private fb: FormBuilder) {}

  ngOnInit(): void {
    this.initializeForm();
    this.professionalForm.enable();
  }

  initializeForm(): void {
    this.professionalForm = this.fb.group({
      isFresher: [false],
      workExperiences: this.fb.array([
        this.createWorkExperienceFormGroup()
      ]),
      education: this.fb.group({
        degree: ['B.Tech'],
        field: ['Computer Science'],
        year: [2026],
        status: ['completed']
      })
    });

    this.professionalForm.get('isFresher')?.valueChanges.subscribe(isFresher => {
      this.toggleWorkExperienceFields(isFresher);
    });
  }

  createWorkExperienceFormGroup(): FormGroup {
    return this.fb.group({
      company: ['', Validators.required],
      designation: ['', Validators.required],
      fromDate: [''],
      toDate: [''],
      numberOfMonths: [''],
      jobDescription: ['']
    });
  }

  get workExperiences(): FormArray {
    return this.professionalForm.get('workExperiences') as FormArray;
  }

  addWorkExperience(): void {
    if (!this.professionalForm.get('isFresher')?.value) {
      this.workExperiences.push(this.createWorkExperienceFormGroup());
    }
  }

  removeWorkExperience(index: number): void {
    if (this.workExperiences.length > 1) {
      this.workExperiences.removeAt(index);
    }
  }

  toggleWorkExperienceFields(isFresher: boolean): void {
    if (isFresher) {
      while (this.workExperiences.length > 0) {
        this.workExperiences.removeAt(0);
      }
      this.workExperiences.push(this.createWorkExperienceFormGroup());
      this.workExperiences.controls.forEach(control => {
        control.disable();
      });
    } else {
      this.workExperiences.controls.forEach(control => {
        control.enable();
      });
      if (this.workExperiences.length === 0) {
        this.addWorkExperience();
      }
    }
  }
  onEdit(): void {
    // Form is always editable, so this just acts as a placeholder
    // You can add any functionality here if needed
    console.log('✏️ Edit button clicked');
    // For example: scroll to top, focus on first field, etc.
  }
  // ============================================
  // PROFILE PHOTO METHODS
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

  onProfilePhotoUpload(event: Event): void {
    const input = event.target as HTMLInputElement;
    if (input.files && input.files.length > 0) {
      const file = input.files[0];
      console.log('📸 Profile photo selected:', file.name);
      
      if (!file.type.startsWith('image/')) {
        alert('⚠️ Please select an image file.');
        return;
      }
      
      if (file.size > 5 * 1024 * 1024) {
        alert('⚠️ File size should be less than 5MB.');
        return;
      }
      
      const reader = new FileReader();
      reader.onload = (e) => {
        this.employeeData.profilePhoto = e.target?.result as string;
        console.log('✅ Profile photo uploaded successfully');
      };
      reader.readAsDataURL(file);
    }
    input.value = '';
  }

  removeProfilePhoto(): void {
    this.employeeData.profilePhoto = '';
    const fileInput = document.getElementById('profilePhotoInput') as HTMLInputElement;
    if (fileInput) {
      fileInput.value = '';
    }
    console.log('🗑️ Profile photo removed');
  }

  toggleSignature(): void {
    // ✅ Ternary: If signature exists, remove it; otherwise, trigger upload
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

  onSignatureUpload(event: Event): void {
    const input = event.target as HTMLInputElement;
    if (input.files && input.files.length > 0) {
      const file = input.files[0];
      console.log('📝 Signature selected:', file.name);
      
      if (!file.type.startsWith('image/')) {
        alert('⚠️ Please select an image file.');
        return;
      }
      
      if (file.size > 2 * 1024 * 1024) {
        alert('⚠️ File size should be less than 2MB.');
        return;
      }
      
      const reader = new FileReader();
      reader.onload = (e) => {
        this.employeeData.signature = e.target?.result as string;
        console.log('✅ Signature uploaded successfully');
      };
      reader.readAsDataURL(file);
    }
    input.value = '';
  }

  removeSignature(): void {
    this.employeeData.signature = '';
    const fileInput = document.getElementById('signatureInput') as HTMLInputElement;
    if (fileInput) {
      fileInput.value = '';
    }
    console.log('🗑️ Signature removed');
  }
  
  setHover(state: boolean): void {
    this.isHoveringProfile = state;
  }

  setSignatureHover(state: boolean): void {
    this.isHoveringSignature = state;
  }
}