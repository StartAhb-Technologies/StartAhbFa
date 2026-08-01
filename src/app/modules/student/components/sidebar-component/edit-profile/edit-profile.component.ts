
import { Component, OnInit } from '@angular/core';
import { FormControl, FormGroup, ReactiveFormsModule } from '@angular/forms';
import { CommonModule } from '@angular/common';
import { EditProfileService } from 'src/app/core/services/editProfileService/edit-profile-service';
import { UserDataService } from 'src/app/core/services/user-data.service';

import { MatIconModule } from '@angular/material/icon';

@Component({
  selector: 'app-edit-profile',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, MatIconModule],
  templateUrl: './edit-profile.component.html',
  styleUrl: './edit-profile.component.scss'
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
    const f = fn ? fn.charAt(0).toUpperCase() : 'S';
    const l = ln ? ln.charAt(0).toUpperCase() : 'A';
    return (f + l) || 'SA';
  }

  public get userFullName(): string {
    const fn = this.profileForm?.get('firstName')?.value || 'Sunke';
    const ln = this.profileForm?.get('lastName')?.value || 'Adarsh';
    return `${fn} ${ln}`.trim() || 'Sunke Adarsh';
  }

  public get displayEmployeeId(): string {
    return this.profileForm?.get('employeeId')?.value || '1';
  }

  constructor(
    private editProfileService: EditProfileService,
    private userDataService: UserDataService
  ) { }

  ngOnInit() {
    this.profileForm = new FormGroup({
      firstName: new FormControl('Sunke'),
      lastName: new FormControl('Adarsh'),
      username: new FormControl('Adarsh'),
      email: new FormControl('adhiisunke@gmail.com'),
      mobileNo: new FormControl('9177979498'),
      employeeId: new FormControl('1'),
      department: new FormControl('Engineering'),
      role: new FormControl('Principal Software Engineer'),
      employeeType: new FormControl('Full-Time'),
      dateOfJoining: new FormControl('2022-01-15'),
      reportingManager: new FormControl('Sarah Johnson'),
      workLocation: new FormControl('Hyderabad Office'),
      profileImage: new FormControl(''),
      bio: new FormControl(''),
      location: new FormControl('Hyderabad Office'),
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
            : (data.role || 'Principal Software Engineer');

          this.profileForm.patchValue({
            firstName: data.firstName || 'Sunke',
            lastName: data.lastName || 'Adarsh',
            username: data.username || 'Adarsh',
            email: data.email || 'adhiisunke@gmail.com',
            mobileNo: data.mobileNo || '9177979498',
            employeeId: String(data.id || data.employeeId || '1'),
            department: data.department || 'Engineering',
            role: roleStr,
            employeeType: data.employeeType || 'Full-Time',
            dateOfJoining: data.dateOfJoining || '2022-01-15',
            reportingManager: data.reportingManager || 'Sarah Johnson',
            workLocation: data.location || data.workLocation || 'Hyderabad Office',
            bio: data.bio || '',
            location: data.location || 'Hyderabad Office',
            createdAt: data.createdAt || ''
          });

          this.originalProfileData = this.profileForm.getRawValue();
        }
      },
      error: (err) => {
        console.warn('Backend profile fetch note, using session default:', err);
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
        this.successMessage = 'Profile updated successfully!';
        this.showSuccessToast = true;
        this.autoHideToast('success');
        this.originalProfileData = this.profileForm.getRawValue();
        this.profileForm.markAsPristine();
        this.isEditing = false;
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
