import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';

import { MatSnackBar } from '@angular/material/snack-bar';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatButtonModule } from '@angular/material/button';

import { HrAuthService } from 'src/app/core/services/Onboarding-Hr/hr-auth.service';

@Component({
  selector: 'app-hr-email',
  standalone: true,
  imports: [
    CommonModule,
    FormsModule,
    MatFormFieldModule,
    MatInputModule,
    MatButtonModule
  ],
  templateUrl: './hr-email.component.html',
  styleUrls: ['./hr-email.component.scss']
})
export class HrEmailComponent {

  email: string = '';
  otp: string = '';
  showOtpField: boolean = false;

  constructor(
    private router: Router,
    private snackBar: MatSnackBar,
    private hrAuthService: HrAuthService
  ) {}

  saveEmail(): void {

    if (!this.email) {
      this.snackBar.open(
        'Please enter your email',
        'Close',
        {
          duration: 3000
        }
      );
      return;
    }

    const emailRegex =
      /^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/;

    if (!emailRegex.test(this.email)) {
      this.snackBar.open(
        'Please enter a valid email',
        'Close',
        {
          duration: 3000
        }
      );
      return;
    }

    this.hrAuthService.sendOtp(this.email).subscribe({

  next: (response) => {

    localStorage.setItem('hrPortalEmail', this.email);

    this.showOtpField = true;

    this.snackBar.open(
      response.message || 'OTP sent successfully',
      'Close',
      {
        duration: 3000
      }
    );

  },

  error: (error) => {

    this.snackBar.open(
      error.error?.message || 'Failed to send OTP',
      'Close',
      {
        duration: 3000
      }
    );

  }

 });
}

verifyOtp(): void {

  if (!this.otp) {

    this.snackBar.open(
      'Please enter OTP',
      'Close',
      {
        duration: 3000
      }
    );

    return;
  }

  this.hrAuthService.verifyOtp(this.email, this.otp).subscribe({

    next: (response) => {

  if (response.success) {

    this.snackBar.open(
      response.message || 'OTP Verified Successfully',
      'Close',
      {
        duration: 3000
      }
    );

    this.router.navigate(['/my-hr-space/home']);

  } else {

    this.snackBar.open(
      response.message || 'Invalid or Expired OTP',
      'Close',
      {
        duration: 3000
      }
    );

  }

},

    error: (error) => {

      this.snackBar.open(
        error.error?.message || 'Invalid or Expired OTP',
        'Close',
        {
          duration: 3000
        }
      );

    }

  });

}
}