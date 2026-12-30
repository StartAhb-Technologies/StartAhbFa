import { HttpClient, HttpHeaders } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { Observable, catchError } from 'rxjs';
import { environment } from 'src/environments/environment';
import { AuthService } from '../authservice/auth.service';

@Injectable({
  providedIn: 'root'
})
export class EditProfileService {

  private baseUrl = environment.baseUrl;

  constructor(
    private http: HttpClient,
    private authService: AuthService
  ) {}

  private getHeaders(): HttpHeaders {
    const token = this.authService.getAccessToken();

    return new HttpHeaders({
      Authorization: `Bearer ${token}`
    });
  }

  // GET PROFILE
  getUserProfile(): Observable<any> {
    return this.http.get(
      `${this.baseUrl}/user-profile`,
      { headers: this.getHeaders() }
    ).pipe(
      catchError(() => this.http.get(`${this.baseUrl}/api/v1/users/profile`, { headers: this.getHeaders() }))
    );
  }

  // UPDATE PROFILE
  updateUserProfile(user: any): Observable<any> {
    return this.http.put(
      `${this.baseUrl}/user-profile`,
      user,
      { headers: this.getHeaders() }

    ).pipe(
      catchError(() => this.http.post(`${this.baseUrl}/api/v1/users/update-profile`, user, { headers: this.getHeaders() }))
    );
  }

}
