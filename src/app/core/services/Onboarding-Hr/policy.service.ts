import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { map } from 'rxjs/operators';
import { environment } from 'src/environments/environment';
import { PolicyDocument } from '../../../models/HR_Models/policy-document.model';

interface ApiResponse<T> {
  message: string;
  data: T;
  status: number;
}

@Injectable({
  providedIn: 'root',
})
export class PolicyService {
  private readonly policyBaseUrl =
    `${environment.baseUrl}/api/v1/permissions/policies`;

  constructor(private readonly http: HttpClient) {}

  getAllPolicies(): Observable<PolicyDocument[]> {
    return this.http
      .get<ApiResponse<PolicyDocument[]>>(this.policyBaseUrl)
      .pipe(map((res) => res.data));
  }
  viewPolicy(id: string): Observable<Blob> {
  return this.http.get(`${this.policyBaseUrl}/${id}/view`, { responseType: 'blob' });
}

downloadPolicy(id: string): Observable<Blob> {
  return this.http.get(`${this.policyBaseUrl}/${id}/download`, { responseType: 'blob' });
}
}