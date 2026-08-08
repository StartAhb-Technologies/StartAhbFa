import { CommonModule } from '@angular/common';
import { Component, inject, OnInit } from '@angular/core';
import { FormArray, FormBuilder, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { FamilyInfoService } from 'src/app/core/services/Onboarding-Hr/family-info.service';

@Component({
  selector: 'app-family-info',
  standalone: true,
  imports: [ReactiveFormsModule, CommonModule],
  templateUrl: './family-info.component.html',
  styleUrl: './family-info.component.scss'
})
export class FamilyInfoComponent implements OnInit{

private fb = inject(FormBuilder);
  private familyService = inject(FamilyInfoService);

  profileForm!: FormGroup;
  isSubmitting = false;

  userId: string | null = null;

  ngOnInit(): void {
    this.initForm();
    this.userId = this.familyService.userId;
  }

  initForm(): void {
    this.profileForm = this.fb.group({
      fatherName: ['', Validators.required],
      fatherDob: [''],
      motherName: [''],
      motherDob: [''],
      maritalStatus: ['Single'],
      dependents: this.fb.array([])
    });
  }

  get dependents(): FormArray {
    return this.profileForm.get('dependents') as FormArray;
  }

  createDependent(): FormGroup {
    return this.fb.group({
      dependentName: ['', Validators.required],
      dependentRelation: ['', Validators.required],
      dependentDob: ['', Validators.required],
      dependentGender: ['', Validators.required],
      dependentRemarks: ['']
    });
  }

  addChild(): void {
    this.dependents.push(this.createDependent());
  }

  removeDependent(index: number): void {
    this.dependents.removeAt(index);
  }

  onSubmit(): void {
    console.log('Is form valid?', this.profileForm.valid);
    console.log('Form values:', this.profileForm.value);
    if (this.profileForm.invalid) {
      this.profileForm.markAllAsTouched();
      return;
    }

    this.isSubmitting = true;
    const rawFormData = this.profileForm.value;

    // 3. Use the dynamic userId instead of the hardcoded 1122
    const data = {
      ...rawFormData,
      userId: this.userId ? Number(this.userId) : null 
    };

    this.familyService.saveFamilyInfo(data).subscribe({
      next: (response) => {
        console.log('Data saved successfully:', response);
        this.isSubmitting = false;
        // Optional: this.profileForm.reset();
      },
      error: (error) => {
        console.error('Error saving data:', error);
        this.isSubmitting = false;
      }
    });
  }
}