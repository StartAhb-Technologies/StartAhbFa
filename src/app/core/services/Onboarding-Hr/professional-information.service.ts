// professional-information.service.ts
import { HttpClient,HttpHeaders } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { environment } from 'src/environments/environment';
import { WorkExperienceRequest,EmployeeCardRequest,EmployeeCardResponse,EmployeeEducationRequest,EmployeeEducationResponse,WorkExperienceResponse,TotalExperienceResponse} from 'src/app/models/HR_Models/professional-information.model';

@Injectable({
  providedIn: 'root'
})
export class ProfessionalInformationService {
  
  private readonly ApiUrl = environment.professionalInformationUrl;
  private headers = new HttpHeaders({'ContentType' : 'application/json'});

  constructor(private http: HttpClient) {}
  createWorkExperience(request: WorkExperienceRequest): Observable<WorkExperienceResponse> {
    return this.http.post<WorkExperienceResponse>(
      `${this.ApiUrl}/work-experience`, 
      request,{headers : this.headers}
    );
  }
  updateWorkExperience(id: number, request: WorkExperienceRequest): Observable<WorkExperienceResponse> {
     
    return this.http.put<WorkExperienceResponse>(
      `${this.ApiUrl}/work-experience/${id}`, 
      request,{headers : this.headers}
    );
  }
  getAllWorkExperiences(employeeId: number): Observable<WorkExperienceResponse[]> {
    return this.http.get<WorkExperienceResponse[]>(
      `${this.ApiUrl}/work-experience/all/${employeeId}`,{headers : this.headers}
    );
  }
  getWorkExperienceById(id: number): Observable<WorkExperienceResponse> {
    return this.http.get<WorkExperienceResponse>(
      `${this.ApiUrl}/work-experience/${id}`,{headers: this.headers}
    );
  }
  deleteWorkExperience(id: number): Observable<void> {
    return this.http.delete<void>(
      `${this.ApiUrl}/work-experience/${id}`,{headers : this.headers}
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
      formData,{headers : this.headers}
    );
  }
  uploadPhoto(employeeId: number, photo: File): Observable<EmployeeCardResponse> {
    const formData = new FormData();
    formData.append('employeeId', employeeId.toString());
    formData.append('photoDocument', photo);
    
    return this.http.post<EmployeeCardResponse>(
      `${this.ApiUrl}/employeeCard/photo`, 
      formData,{headers : this.headers}
    );
  }
  uploadSignature(employeeId: number, signature: File): Observable<EmployeeCardResponse> {
    const formData = new FormData();
    formData.append('employeeId', employeeId.toString());
    formData.append('signatureDocument', signature);
    
    return this.http.post<EmployeeCardResponse>(
      `${this.ApiUrl}/employeeCard/signature`, 
      formData, {headers : this.headers}
    );
  }
  getEmployeeCard(employeeId: number): Observable<EmployeeCardResponse> {
    return this.http.get<EmployeeCardResponse>(
      `${this.ApiUrl}/employeeCard/${employeeId}`,{headers : this.headers}
    );
  }
  getPhoto(employeeId: number): Observable<Blob> {
    return this.http.get(`${this.ApiUrl}/employeeCard/photo/${employeeId}`, {
      responseType: 'blob', headers : this.headers
    });
  }
  getSignature(employeeId: number): Observable<Blob> {
    return this.http.get(`${this.ApiUrl}/employeeCard/signature/${employeeId}`, {
      responseType: 'blob', headers : this.headers
    });
  }
  deleteEmployeeCardPhoto(employeeId: number): Observable<void> {
    return this.http.delete<void>(
      `${this.ApiUrl}/employeeCard/photo/${employeeId}`,{headers : this.headers}
    );
  }
  deleteEmployeeCardSignature(employeeId: number): Observable<void> {
    return this.http.delete<void>(
      `${this.ApiUrl}/employeeCard/signature/${employeeId}`, {headers : this.headers}
    );
  }
  createEmployeeEducation(request: EmployeeEducationRequest): Observable<EmployeeEducationResponse> {
    return this.http.post<EmployeeEducationResponse>(
      `${this.ApiUrl}/employeeEducation`, 
      request,{headers : this.headers}
    );
  }
  getEmployeeEducation(employeeId: number): Observable<EmployeeEducationResponse> {
    return this.http.get<EmployeeEducationResponse>(
      `${this.ApiUrl}/employeeEducation/${employeeId}`, {headers : this.headers}
    );
  }
  updateEmployeeEducation(employeeId: number, request: EmployeeEducationRequest): Observable<EmployeeEducationResponse> {
    return this.http.put<EmployeeEducationResponse>(`${this.ApiUrl}/employeeEducation/${employeeId}`, request, {headers : this.headers});
  }
  getTotalExperience() : Observable<TotalExperienceResponse> {
    return this.http.get<TotalExperienceResponse>(`${this.ApiUrl}/work-experience/total`,{headers: this.headers});
  }
}