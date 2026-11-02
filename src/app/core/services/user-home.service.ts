import { inject, Injectable } from '@angular/core';
import { environment } from 'src/environments/environment';
import { AuthService } from './authservice/auth.service';
import { HttpClient,HttpHeaders } from '@angular/common/http';
import { UserDataService } from './user-data.service';
import { catchError, Observable, tap, throwError } from 'rxjs';
import { UserHomeResponse } from 'src/app/models/HR_Models/user-home-model';
@Injectable({
  providedIn: 'root'
})
export class UserHomeService {

private apiUrl = `${environment.baseUrl}/api/userHome`;

  constructor(
    private http: HttpClient,
    private authService: AuthService,  
    private userDataService: UserDataService // It has all the information which is fetched from JWT Token 
  ) {}

  getEmployeeHomeData(): Observable<UserHomeResponse> {
    const token = this.authService.getAccessToken();  
    if (!token) {
      return throwError(() => new Error('No access token available')); 
    }
    let employeeId: number;
    try {
      const tokenPayload = JSON.parse(atob(token.split('.')[1]));
      
      employeeId = tokenPayload.userId;

      if (!employeeId) {
        return throwError(() => new Error('Employee ID not found in token payload')); 
      }
    } catch (error) {
      return throwError(() => new Error('Failed to decode the access token')); 
    }
    
    const headers = new HttpHeaders({ Authorization: `Bearer ${token}` });
    // const url = `${this.apiUrl}/${employeeId}`;
    const url = `${this.apiUrl}/get`;
  
    return this.http.get<UserHomeResponse>(url, { headers }).pipe(
      tap((res: UserHomeResponse) => this.userDataService.setUserData(res)),
      catchError((err) => throwError(() => err))
    );

  }

  // As of now we don't need the below methods,if it required in the future we can uncomment the below methods. 

  // createEmployeeHome(data: UserHomeResponse): Observable<UserHomeResponse> {
  //   return this.http.post<UserHomeResponse>(`${this.apiUrl}/add`, data);
  // }

  // updateEmployeeHome(id: number, data: UserHomeResponse): Observable<UserHomeResponse> {
  //   return this.http.put<UserHomeResponse>(`${this.apiUrl}/update/${id}`, data);
  // }

  // deleteUserHome(id: number): Observable<void> {
  //   return this.http.delete<void>(`${this.apiUrl}/delete/${id}`);
  // }
}
