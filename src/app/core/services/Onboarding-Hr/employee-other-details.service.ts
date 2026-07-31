import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';
//import { EMPLOYEE_HR_ME_BASE_URL } from '../config/employee-hr-api.config';
import {
  EmployeeOtherDetailsRequest,
  EmployeeOtherDetailsResponse
} from 'src/app/models/HR_Models/employee-other-details.model';
import { EmployeeAssetsResponse } from 'src/app/models/HR_Models/EmployeeAssetsResponse.model';
import { environment } from 'src/environments/environment';

@Injectable({
  providedIn: 'root',
})
export class EmployeeOtherDetailsService {

  private readonly baseUrl = environment.employeeOtherDetailsUrl;

  constructor(private readonly http: HttpClient) {}

  getEmployeeOtherDetails(): Observable<EmployeeAssetsResponse> {
    return this.http.get<EmployeeAssetsResponse>(this.baseUrl);
  }

  updateEmployeeOtherDetails(
  request: EmployeeOtherDetailsRequest
): Observable<EmployeeOtherDetailsResponse> {

  return this.http.put<EmployeeOtherDetailsResponse>(
    this.baseUrl,
    request
  );
git
}

  saveEmployeeOtherDetails(
    request: EmployeeOtherDetailsRequest
  ): Observable<EmployeeOtherDetailsResponse> {
    return this.http.post<EmployeeOtherDetailsResponse>(
      this.baseUrl,
      request
    );
  }
}