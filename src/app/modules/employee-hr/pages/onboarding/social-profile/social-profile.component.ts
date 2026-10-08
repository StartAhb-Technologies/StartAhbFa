import { Component, OnInit , OnDestroy} from '@angular/core';
import { BehaviorSubject, Observable } from 'rxjs';
import { CommonModule } from '@angular/common';
import { SocialProfileService } from 'src/app/core/services/Onboarding-Hr/social-profile.service';
import { SocialProfileResponse } from 'src/app/models/HR_Models/social-profile.model';

@Component({
  selector: 'app-social-profile',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './social-profile.component.html',
  styleUrls: ['./social-profile.component.scss']
})
export class SocialProfileComponent implements OnInit {

  employee!: SocialProfileResponse;

  loading: boolean = true;

  constructor(
    private socialProfileService: SocialProfileService
  ) {}

  ngOnInit(): void {
    this.loadProfile();
  }

loadProfile(): void {

  console.log('Calling Social Profile API...');

  this.socialProfileService.getMyProfile().subscribe({
    next: (response) => {
      console.log('SUCCESS:', response);

      this.employee = response;
      this.loading = false;
    },
    error: (err) => {
      console.error('ERROR:', err);
      this.loading = false;
    }
  });

}

  getAvatarLetters(): string {

    if (!this.employee || !this.employee.employeeName) {
      return '';
    }

    return this.employee.employeeName
      .split(' ')
      .map(name => name.charAt(0))
      .join('')
      .substring(0, 2)
      .toUpperCase();

  }

  getHobbies(): string[] {

    if (!this.employee?.hobbies) {
      return [];
    }

    return this.employee.hobbies
      .split(',')
      .map(hobby => hobby.trim())
      .filter(hobby => hobby.length > 0);

  }

}