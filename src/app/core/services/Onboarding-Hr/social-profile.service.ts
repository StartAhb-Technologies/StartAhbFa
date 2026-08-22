import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { BehaviorSubject, Observable } from 'rxjs';
import { environment } from 'src/environments/environment';
import { SocialProfileRequest, SocialProfileResponse } from '../../../models/HR_Models/social-profile.model';

@Injectable({
  providedIn: 'root'
})
export class SocialProfileService {

// Base URL from environment
  private readonly baseUrl = environment.socialProfileUrl;

  // 1. Create a private BehaviorSubject to hold the designation state
  private designationSubject = new BehaviorSubject<string | null>(null);
  
  // 2. Expose it as an Observable for components to subscribe to
  public designation$ = this.designationSubject.asObservable();

  /**
   * 3. Method to update the designation value in the stream
   */
  updateDesignation(designation: string): void {
    this.designationSubject.next(designation);
  }

  constructor(private readonly http: HttpClient) {}

  /**
   * Save Social Profile
   */
  saveProfile(request: SocialProfileRequest): Observable<SocialProfileResponse> {
    return this.http.post<SocialProfileResponse>(
      this.baseUrl,
      request
    );
  }

  /**
   * Get Social Profile by Employee ID (Existing API)
   */
  getProfile(employeeId: number): Observable<SocialProfileResponse> {
    return this.http.get<SocialProfileResponse>(
      `${this.baseUrl}/${employeeId}`
    );
  }

  /**
   * Get Logged-in User's Social Profile
   */
  getMyProfile(): Observable<SocialProfileResponse> {
    return this.http.get<SocialProfileResponse>(
      `${this.baseUrl}/me`
    );
  }

  /**
   * Update Social Profile
   */
  updateProfile(
    employeeId: number,
    request: SocialProfileRequest
  ): Observable<SocialProfileResponse> {
    return this.http.put<SocialProfileResponse>(
      `${this.baseUrl}/${employeeId}`,
      request
    );
  }
}