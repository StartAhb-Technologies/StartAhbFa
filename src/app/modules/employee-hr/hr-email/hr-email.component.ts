import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';

import { MatSnackBar } from '@angular/material/snack-bar';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatButtonModule } from '@angular/material/button';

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

  constructor(
    private router: Router,
    private snackBar: MatSnackBar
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

    // Save email
    localStorage.setItem('hrPortalEmail', this.email);

    // Navigate to HR Portal
    this.router.navigate(['/my-hr-space']);
  }
}