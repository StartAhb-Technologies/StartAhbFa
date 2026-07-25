import { Injectable } from '@angular/core';
import {
  HttpClient,
  HttpHeaders,
  HttpErrorResponse
} from '@angular/common/http';

import {
  Observable,
  throwError
} from 'rxjs';

import {
  catchError
} from 'rxjs/operators';

import { AuthService } from 'src/app/core/services/authservice/auth.service';
import { environment } from 'src/environments/environment';

export interface EmployeeBasicInformation {

  id?: number;

  profileImage: string;

  signature: string;

  prefix: string;

  firstName: string;

  middleName: string;

  lastName: string;

  employeeCode: string;

  dateOfBirth: string;

  gender: string;

  bloodGroup: string;

  nationality: string;

  workEmail: string;

  mobileNumber: string;

  skillType: string;

  biometricId: string;

  clientCode?: string;

  companyName?: string;

}

@Injectable({
  providedIn: 'root'
})
export class BasicInformationService {

  private readonly apiUrl = environment.basicInformationUrl;
  constructor(
    private http: HttpClient,
    private authService: AuthService
  ) {}

  // ======================================================
  // AUTH HEADER
  // ======================================================

  private getHeaders(): HttpHeaders {

    const token = this.authService.getAccessToken();

    console.log("========== TOKEN ==========");
    console.log(token);

    return new HttpHeaders({

      Authorization: `Bearer ${token}`,

      'Content-Type': 'application/json'

    });

  }

  // ======================================================
  // CREATE
  // ======================================================

  saveEmployee(
    employee: EmployeeBasicInformation
  ): Observable<EmployeeBasicInformation> {

    console.log("========== SAVE EMPLOYEE ==========");
    console.log(employee);

    return this.http.post<EmployeeBasicInformation>(
      this.apiUrl,
      employee,
      {
        headers: this.getHeaders()
      }
    ).pipe(
      catchError(this.handleError)
    );

  }

  // ======================================================
  // GET BY EMPLOYEE CODE
  // ======================================================

  getEmployee(
    employeeCode: string
  ): Observable<EmployeeBasicInformation> {

    return this.http.get<EmployeeBasicInformation>(
      `${this.apiUrl}/${employeeCode}`,
      {
        headers: this.getHeaders()
      }
    ).pipe(
      catchError(this.handleError)
    );

  }

  getMyEmployee(): Observable<EmployeeBasicInformation> {

  return this.http.get<EmployeeBasicInformation>(
    `${this.apiUrl}/me`,
    {
      headers: this.getHeaders()
    }
  ).pipe(
    catchError(this.handleError)
  );

}

  // ======================================================
  // GET ALL
  // ======================================================

  getEmployees(): Observable<EmployeeBasicInformation[]> {

    return this.http.get<EmployeeBasicInformation[]>(
      this.apiUrl,
      {
        headers: this.getHeaders()
      }
    ).pipe(
      catchError(this.handleError)
    );

  }

  // ======================================================
  // UPDATE
  // ======================================================

  updateEmployee(
    employeeCode: string,
    employee: EmployeeBasicInformation
  ): Observable<EmployeeBasicInformation> {

    return this.http.put<EmployeeBasicInformation>(
      `${this.apiUrl}/${employeeCode}`,
      employee,
      {
        headers: this.getHeaders()
      }
    ).pipe(
      catchError(this.handleError)
    );

  }

  // ======================================================
  // DELETE
  // ======================================================

  deleteEmployee(
    employeeCode: string
  ): Observable<any> {

    return this.http.delete(
      `${this.apiUrl}/${employeeCode}`,
      {
        headers: this.getHeaders()
      }
    ).pipe(
      catchError(this.handleError)
    );

  }

  // ======================================================
  // ERROR HANDLING
  // ======================================================

  private handleError(error: HttpErrorResponse): Observable<never> {

    console.log("=======================================");
    console.log(" BASIC INFORMATION API ERROR ");
    console.log("=======================================");

    console.log("Status Code :", error.status);
    console.log("Status Text :", error.statusText);
    console.log("URL         :", error.url);
    console.log("Message     :", error.message);
    console.log("Error Body  :", error.error);
    console.log("Headers     :", error.headers);

    console.log("Complete Error Object:");
    console.log(error);

    let errorMessage = 'Something went wrong.';

    if (error.error) {

      if (typeof error.error === 'string') {

        errorMessage = error.error;

      } else if (error.error.message) {

        errorMessage = error.error.message;

      } else {

        errorMessage = JSON.stringify(error.error);

      }

    }

    return throwError(() => new Error(errorMessage));

  }

}