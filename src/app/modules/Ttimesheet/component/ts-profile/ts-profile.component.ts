import { Component, OnInit } from '@angular/core';
import { FormControl, FormGroup, ReactiveFormsModule } from '@angular/forms';
import { CommonModule } from '@angular/common';
import { EditProfileService } from 'src/app/core/services/editProfileService/edit-profile-service';
import { UserDataService } from 'src/app/core/services/user-data.service';
import { MatIconModule } from '@angular/material/icon';

@Component({
  selector: 'app-ts-profile',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, MatIconModule],
  templateUrl: './ts-profile.component.html',
  styleUrl: './ts-profile.component.scss'
})
export class EditProfileComponent implements OnInit {

  successMessage: string = '';
  errorMessage: string = '';
  showSuccessToast: boolean = false;
  showErrorToast: boolean = false;
  profileForm!: FormGroup;
  previewUrl: string | ArrayBuffer | null = null;
  isEditing: boolean = false;

  // Track original image and data for comparison & cancel reset
  originalProfileImage: string | ArrayBuffer | null = null;
  originalProfileData: any = null;
  imageChanged: boolean = false;

  public get userInitials(): string {
    const fn = this.profileForm?.get('firstName')?.value || '';
    const ln = this.profileForm?.get('lastName')?.value || '';
    const f = fn ? fn.charAt(0).toUpperCase() : '';
    const l = ln ? ln.charAt(0).toUpperCase() : '';
    return (f + l) || '';
  }

  public get userFullName(): string {
    const fn = this.profileForm?.get('firstName')?.value || '';
    const ln = this.profileForm?.get('lastName')?.value || '';
    return `${fn} ${ln}`.trim() || '';
  }

  public get displayEmployeeId(): string {
    return this.profileForm?.get('employeeId')?.value || '';
  }

  constructor(
    private editProfileService: EditProfileService,
    private userDataService: UserDataService
  ) { }

  ngOnInit() {
    this.profileForm = new FormGroup({
      firstName: new FormControl(''),
      lastName: new FormControl(''),
      username: new FormControl(''),
      email: new FormControl(''),
      mobileNo: new FormControl(''),
      employeeId: new FormControl(''),
      department: new FormControl(''),
      role: new FormControl(''),
      employeeType: new FormControl(''),
      dateOfJoining: new FormControl(''),
      reportingManager: new FormControl(''),
      workLocation: new FormControl(''),
      profileImage: new FormControl(''),
      bio: new FormControl(''),
      location: new FormControl(''),
      createdAt: new FormControl(''),
    });

    this.loadProfileData();
  }

  loadProfileData() {
    this.editProfileService.getUserProfile().subscribe({
      next: (res: any) => {
        const data = res?.data || res;
        if (data) {
          this.previewUrl = data.profileImage?.startsWith('data:image')
            ? data.profileImage
            : (data.profileImage ? 'data:image/png;base64,' + data.profileImage : null);

          this.originalProfileImage = this.previewUrl;

          const roleStr = Array.isArray(data.roles) && data.roles.length > 0
            ? data.roles[0].replace('ROLE_', '')
            : (data.role || '');

          this.profileForm.patchValue({
            firstName: data.firstName || '',
            lastName: data.lastName || '',
            username: data.username || '',
            email: data.email || '',
            mobileNo: data.mobileNo || '',
            employeeId: String(data.id || data.employeeId || ''),
            department: data.department || '',
            role: roleStr,
            employeeType: data.employeeType || '',
            dateOfJoining: data.dateOfJoining || '',
            reportingManager: data.reportingManager || '',
            workLocation: data.location || data.workLocation || '',
            bio: data.bio || '',
            location: data.location || '',
            createdAt: data.createdAt || ''
          });

          this.originalProfileData = this.profileForm.getRawValue();
        }
      },
      error: (err) => {
        console.warn('Backend profile fetch note:', err);
      }
    });
  }

  public enableEdit(): void {
    this.isEditing = true;
  }

  public onCancel(): void {
    if (this.originalProfileData) {
      this.profileForm.patchValue(this.originalProfileData);
      this.profileForm.markAsPristine();
    }
    this.isEditing = false;
  }

  onFileChange(event: any) {
    const file = event.target.files[0];
    if (file) {
      const reader = new FileReader();
      reader.onload = () => {
        this.previewUrl = reader.result;
        this.profileForm.patchValue({ profileImage: reader.result });
        this.imageChanged = this.previewUrl !== this.originalProfileImage;
      };
      reader.readAsDataURL(file);
    }
  }

  get hasChanges(): boolean {
    return this.profileForm.dirty || this.imageChanged;
  }

  onSubmit() {
    if (this.profileForm.invalid) {
      this.errorMessage = 'Please fill in all required fields correctly.';
      this.showErrorToast = true;
      this.autoHideToast('error');
      return;
    }

    const user = this.profileForm.value;

    this.editProfileService.updateUserProfile(user).subscribe({
      next: (response: any) => {
        this.successMessage = 'Profile updated successfully!';
        this.showSuccessToast = true;
        this.autoHideToast('success');

        this.profileForm.markAsPristine();
        this.originalProfileImage = this.previewUrl;
        this.originalProfileData = this.profileForm.getRawValue();
        this.imageChanged = false;
        this.isEditing = false;
      },
      error: (error: any) => {
        this.errorMessage = 'Failed to update profile. Please try again.';
        this.showErrorToast = true;
        this.autoHideToast('error');
      }
    });
  }

  autoHideToast(type: 'success' | 'error') {
    setTimeout(() => {
      if (type === 'success') {
        this.showSuccessToast = false;
        this.successMessage = '';
      } else {
        this.showErrorToast = false;
        this.errorMessage = '';
      }
    }, 3000);
  }

}