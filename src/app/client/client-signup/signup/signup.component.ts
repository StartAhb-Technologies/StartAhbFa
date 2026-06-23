import { Component, OnInit } from '@angular/core';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { MatSnackBar } from '@angular/material/snack-bar';
import { Router } from '@angular/router';
import { ReactiveFormsModule } from '@angular/forms';
import { CommonModule } from '@angular/common';
import { ClientService } from 'src/app/core/services/client/clientservice.service';

@Component({
  selector: 'app-signup',
  templateUrl: './signup.component.html',
  styleUrls: ['./signup.component.scss'],
  standalone: true,
  imports: [ReactiveFormsModule, CommonModule]
})
export class SignupComponent implements OnInit {

  clientForm!: FormGroup;

  certificateFile!: File;
  logoFile!: File;
  errorMessage: string | null = null;
  certificateFileName: string = '';
  logoFileName: string = '';

  domains: string[] = ['IT', 'Finance', 'Healthcare', 'Education'];
  countries: string[] = ['USA', 'India', 'UK', 'Canada'];

  showSuccessCard: boolean = false;
  generatedCompanyId: string = '';

  constructor(
    private fb: FormBuilder,
    private snackBar: MatSnackBar,
    private router: Router,
    private clientService: ClientService
  ) {}

  ngOnInit(): void {
    this.clientForm = this.fb.group({
      companyName: ['', Validators.required],
      email: ['', [Validators.required, Validators.email]],
      countryCode: ['+1'],
      mobile: ['', [Validators.required, Validators.pattern('^[0-9]+$')]],
      password: ['', [Validators.required, Validators.minLength(6)]],
      domain: ['', Validators.required],
      address: ['', Validators.required],
      country: ['', Validators.required],
      state: ['', Validators.required],
      postalCode: ['', Validators.required]
    });
  }

  onFileSelect(event: any, type: string) {
    const file = event.target.files[0];
    if (!file) return;

    if (file.type !== 'application/pdf') {
      this.snackBar.open('Only PDF allowed', 'Close', { duration: 3000 });
      return;
    }

    if (file.size > 10 * 1024 * 1024) {
      this.snackBar.open('File must be below 10MB', 'Close', { duration: 3000 });
      return;
    }

    if (type === 'certificate') {
      this.certificateFile = file;
      this.certificateFileName = file.name;
    }

    if (type === 'logo') {
      this.logoFile = file;
      this.logoFileName = file.name;
    }
  }

  onSave() {
    this.errorMessage = null;
    if (this.clientForm.invalid || !this.certificateFile || !this.logoFile) {
      this.clientForm.markAllAsTouched();
      this.snackBar.open('All fields and files are required', 'Close', {
        duration: 3000
      });
      return;
    }

    const formData = new FormData();

    formData.append('companyName', this.clientForm.value.companyName);
    formData.append('email', this.clientForm.value.email);

    const fullMobile =
      this.clientForm.value.countryCode + this.clientForm.value.mobile;

    formData.append('mobileNumber', fullMobile);
    formData.append('password', this.clientForm.value.password);
    formData.append('domain', this.clientForm.value.domain);
    formData.append('address', this.clientForm.value.address);
    formData.append('country', this.clientForm.value.country);
    formData.append('state', this.clientForm.value.state);
    formData.append('postalCode', this.clientForm.value.postalCode);
    formData.append('certificateFile', this.certificateFile);
    formData.append('logoFile', this.logoFile);

    this.clientService.registerClient(formData).subscribe({
      
      next: (res: any) => {
        if (res.success) {
          const extractedIdMatch = res.message.match(/\d+/);
          this.generatedCompanyId = extractedIdMatch ? extractedIdMatch[0] : 'N/A';
          this.showSuccessCard = true;
        } else {
          this.snackBar.open(res.message, 'Close', { duration: 3000 });
        }

      },
      error: (err) => {
        this.errorMessage = err.error?.message || 'Login failed. Please try again.';
        setTimeout(() => { this.errorMessage = null;}, 4000);
      }
    });
  }

  CloseCard() {
    this.showSuccessCard = false;
    this.router.navigate(['/client/login']);
  }

   closePopup() {
    this.errorMessage = null;
  }

  onCancel() {
    this.clientForm.reset();
    this.certificateFileName = '';
    this.logoFileName = '';
  }
}