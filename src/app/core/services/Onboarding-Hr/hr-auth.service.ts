import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';

@Injectable({
  providedIn: 'root'
})
export class HrAuthService {

  private http = inject(HttpClient);

  private apiUrl = 'http://localhost:8888/api/hr';

  sendOtp(email: string) {
    return this.http.post<any>(
      `${this.apiUrl}/send-otp`,
      { email }
    );
  }

  verifyOtp(email: string, otp: string) {
    return this.http.post<any>(
      `${this.apiUrl}/verify-otp`,
      {
        email,
        otp
      }
    );
  }
}