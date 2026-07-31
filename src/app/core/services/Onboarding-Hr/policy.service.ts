import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { environment } from 'src/environments/environment';
import { PolicyDocument } from '../../../models/HR_Models/policy-document.model';

@Injectable({
  providedIn: 'root',
})
export class PolicyService {
private readonly policyBaseUrl =
  `${environment.baseUrl}/api/v1/permissions/policies`;

  constructor(private readonly http: HttpClient) {}

  getAllPolicies(): Observable<PolicyDocument[]> {
    return this.http.get<PolicyDocument[]>(this.policyBaseUrl);
  }
}
