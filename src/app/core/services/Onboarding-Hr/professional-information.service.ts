// professional-information.service.ts
import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { environment } from 'src/environments/environment';
import { WorkExperienceRequest,EmployeeCardRequest,EmployeeCardResponse,EmployeeEducationRequest,EmployeeEducationResponse,WorkExperienceResponse,TotalExperienceResponse} from 'src/app/models/HR_Models/professional-information.model';

@Injectable({
  providedIn: 'root'
})
export class ProfessionalInformationService {
  
  private readonly ApiUrl = environment.professionalInformationUrl;

  constructor(private http: HttpClient) {}
  createWorkExperience(request: WorkExperienceRequest): Observable<WorkExperienceResponse> {
    return this.http.post<WorkExperienceResponse>(
      `${this.ApiUrl}/work-experience`, 
      request
    );
  }
  updateWorkExperience(id: number, request: WorkExperienceRequest): Observable<WorkExperienceResponse> {
     
    return this.http.put<WorkExperienceResponse>(
      `${this.ApiUrl}/work-experience/${id}`, 
      request
    );
  }
  getAllWorkExperiences(employeeId: number): Observable<WorkExperienceResponse[]> {
    return this.http.get<WorkExperienceResponse[]>(
      `${this.ApiUrl}/work-experience/all/${employeeId}`
    );
  }
  getWorkExperienceById(id: number): Observable<WorkExperienceResponse> {
    return this.http.get<WorkExperienceResponse>(
      `${this.ApiUrl}/work-experience/${id}`
    );
  }
  deleteWorkExperience(id: number): Observable<void> {
    return this.http.delete<void>(
      `${this.ApiUrl}/work-experience/${id}`
    );
  }
  addEmployeeCard(request: EmployeeCardRequest): Observable<EmployeeCardResponse> {
    const formData = new FormData();
    formData.append('employeeId', request.employeeId.toString());
    
    if (request.photo) {
      formData.append('photo', request.photo);
    }
    if (request.signature) {
      formData.append('signature', request.signature);
    }
    
    return this.http.post<EmployeeCardResponse>(
      `${this.ApiUrl}/employeeCard`, 
      formData
    );
  }
  uploadPhoto(employeeId: number, photo: File): Observable<EmployeeCardResponse> {
    const formData = new FormData();
    formData.append('employeeId', employeeId.toString());
    formData.append('photoDocument', photo);
    
    return this.http.post<EmployeeCardResponse>(
      `${this.ApiUrl}/employeeCard/photo`, 
      formData
    );
  }
  uploadSignature(employeeId: number, signature: File): Observable<EmployeeCardResponse> {
    const formData = new FormData();
    formData.append('employeeId', employeeId.toString());
    formData.append('signatureDocument', signature);
    
    return this.http.post<EmployeeCardResponse>(
      `${this.ApiUrl}/employeeCard/signature`, 
      formData
    );
  }
  getEmployeeCard(employeeId: number): Observable<EmployeeCardResponse> {
    return this.http.get<EmployeeCardResponse>(
      `${this.ApiUrl}/employeeCard/${employeeId}`
    );
  }
  getPhoto(employeeId: number): Observable<Blob> {
    return this.http.get(`${this.ApiUrl}/employeeCard/photo/${employeeId}`, {
      responseType: 'blob'
    });
  }
  getSignature(employeeId: number): Observable<Blob> {
    return this.http.get(`${this.ApiUrl}/employeeCard/signature/${employeeId}`, {
      responseType: 'blob'
    });
  }
  deleteEmployeeCardPhoto(employeeId: number): Observable<void> {
    return this.http.delete<void>(
      `${this.ApiUrl}/employeeCard/photo/${employeeId}`
    );
  }
  deleteEmployeeCardSignature(employeeId: number): Observable<void> {
    return this.http.delete<void>(
      `${this.ApiUrl}/employeeCard/signature/${employeeId}`
    );
  }
  createEmployeeEducation(request: EmployeeEducationRequest): Observable<EmployeeEducationResponse> {
    return this.http.post<EmployeeEducationResponse>(
      `${this.ApiUrl}/employeeEducation`, 
      request
    );
  }
  getEmployeeEducation(employeeId: number): Observable<EmployeeEducationResponse> {
    return this.http.get<EmployeeEducationResponse>(
      `${this.ApiUrl}/employeeEducation/${employeeId}`
    );
  }
  updateEmployeeEducation(employeeId: number, request: EmployeeEducationRequest): Observable<EmployeeEducationResponse> {
    return this.http.put<EmployeeEducationResponse>(`${this.ApiUrl}/employeeEducation/${employeeId}`, request);
  }
  getTotalExperience() : Observable<TotalExperienceResponse> {
    return this.http.get<TotalExperienceResponse>(`${this.ApiUrl}/work-experience/total`);
  }
}