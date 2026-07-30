// professional-information.service.ts
import { HttpClient,HttpHeaders } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { environment } from 'src/environments/environment';

// ============================================
// REQUEST MODELS (Match Backend)
// ============================================

export interface WorkExperienceRequest {
  employeeId: number;
  fresher?: boolean;
  previousCompany: string;
  previousDesignation: string;
  fromDate: string;
  toDate?: string;
  noOfMonths? : number;
  jobDescription?: string;
}

export interface EmployeeCardRequest {
  employeeId: number;
  photo?: File;
  signature?: File;
}

export interface EmployeeEducationRequest {
  employeeId: number;
  degree: string;
  field?: string;
  year:number;
  status : string;
}

// ============================================
// RESPONSE MODELS (Match Backend)
// ============================================

export interface WorkExperienceResponse {
  id: number;
  employeeId: number;
  isFresher : boolean;
  previousCompany: string;
  previousDesignation: string;
  fromDate: string;
  toDate?: string;
  jobDescription?: string;
}

export interface EmployeeCardResponse {
  id: number;
  employeeId: number;
  photo:boolean;
  signature:boolean;
}

export interface EmployeeEducationResponse {
  id: number;
  employeeId: number;
  degree: string;
  field?: string;
  year: number;
  status : string;
}

// ============================================
// SERVICE
// ============================================

@Injectable({
  providedIn: 'root'
})
export class ProfessionalInformationService {
  
  constructor(private http: HttpClient) {}

  private readonly ApiUrl = environment.professionalInformationUrl;

  // ============================================
  // WORK EXPERIENCE ENDPOINTS
  // ============================================

  /**
   * POST /api/employees/work-experience
   * Create new work experience
   */
  createWorkExperience(request: WorkExperienceRequest): Observable<WorkExperienceResponse> {
    const headers = new HttpHeaders({
        'Content-type':'application/json'
    })
    return this.http.post<WorkExperienceResponse>(
      `${this.ApiUrl}/work-experience`, 
      request,{headers}
    );
  }

  /**
   * PUT /api/employees/work-experience/{id}
   * Update work experience
   */
  updateWorkExperience(id: number, request: WorkExperienceRequest): Observable<WorkExperienceResponse> {
     const headers = new HttpHeaders({
        'Content-type':'application/json'
    })
    return this.http.put<WorkExperienceResponse>(
      `${this.ApiUrl}/work-experience/${id}`, 
      request,{headers}
    );
  }

  /**
   * GET /api/employees/work-experience/all/{employeeId}
   * Get all work experiences for an employee
   */
  getAllWorkExperiences(employeeId: number): Observable<WorkExperienceResponse[]> {
    return this.http.get<WorkExperienceResponse[]>(
      `${this.ApiUrl}/work-experience/all/${employeeId}`
    );
  }

  /**
   * GET /api/employees/work-experience/{id}
   * Get single work experience by ID
   */
  getWorkExperienceById(id: number): Observable<WorkExperienceResponse> {
    return this.http.get<WorkExperienceResponse>(
      `${this.ApiUrl}/work-experience/${id}`
    );
  }

  /**
   * DELETE /api/employees/work-experience/{id}
   * Delete work experience
   */
  deleteWorkExperience(id: number): Observable<void> {
    return this.http.delete<void>(
      `${this.ApiUrl}/work-experience/${id}`
    );
  }

  // ============================================
  // EMPLOYEE CARD ENDPOINTS
  // ============================================

  /**
   * POST /api/employees/employeeCard
   * Add employee card (photo and/or signature)
   */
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
  /**
   * DELETE /api/employees/employeeCard/photo/{id}
   * Delete employee photo
   */
  deleteEmployeeCardPhoto(employeeId: number): Observable<void> {
    return this.http.delete<void>(
      `${this.ApiUrl}/employeeCard/photo/${employeeId}`
    );
  }

  /**
   * DELETE /api/employees/employeeCard/signature/{id}
   * Delete employee signature
   */
  deleteEmployeeCardSignature(employeeId: number): Observable<void> {
    return this.http.delete<void>(
      `${this.ApiUrl}/employeeCard/signature/${employeeId}`
    );
  }

  // ============================================
  // EDUCATION ENDPOINTS
  // ============================================

  /**
   * POST /api/employees/employeeEducation
   * Create employee education
   */
  createEmployeeEducation(request: EmployeeEducationRequest): Observable<EmployeeEducationResponse> {
    const headers = new HttpHeaders({
      'Content-type':'application/json'
    })
    return this.http.post<EmployeeEducationResponse>(
      `${this.ApiUrl}/employeeEducation`, 
      request,{headers}
    );
  }

  /**
   * GET /api/employees/employeeEducation/{employeeId}
   * Get employee education
   */
  getEmployeeEducation(employeeId: number): Observable<EmployeeEducationResponse> {
    return this.http.get<EmployeeEducationResponse>(
      `${this.ApiUrl}/employeeEducation/${employeeId}`
    );
  }

  /**
   * PUT /api/employees/employeeEducation/{employeeId}
   * Update employee education
   */
  updateEmployeeEducation(
    employeeId: number, 
    request: EmployeeEducationRequest
  ): Observable<EmployeeEducationResponse> {
     const headers = new HttpHeaders({
      'Content-type' : 'application/json'
     })
    return this.http.put<EmployeeEducationResponse>(
      `${this.ApiUrl}/employeeEducation/${employeeId}`, 
      request, {headers}
    );
  }

  // ============================================
  // HELPER METHOD: Convert Object to FormData
  // ============================================

  private convertToFormData(data: any): FormData {
    const formData = new FormData();
    
    Object.keys(data).forEach(key => {
      const value = data[key];
      
      if (value === null || value === undefined) {
        return;
      }
      
      if (value instanceof File) {
        formData.append(key, value);
      } else if (value instanceof Date) {
        formData.append(key, value.toISOString());
      } else if (typeof value === 'boolean') {
        formData.append(key, String(value));
      } else if (typeof value === 'number') {
        formData.append(key, String(value));
      } else if (typeof value === 'string') {
        formData.append(key, value);
      } else if (Array.isArray(value)) {
        // For arrays, send as JSON string or indexed
        formData.append(key, JSON.stringify(value));
      } else if (typeof value === 'object') {
        // For nested objects, send as JSON string
        formData.append(key, JSON.stringify(value));
      }
    });
    
    return formData;
  }
}