import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { map } from 'rxjs/operators';
import { HttpEvent,HttpRequest } from '@angular/common/http';
import { Document } from 'src/app/models/document';
import { environment } from 'src/environments/environment';
import {
  UserAddressRequest,
  UserAddressResponse,
  UserCareerRequest,
  UserCareerResponse,
  UserEducationRequest,
  UserEducationResponse,
  UserEmergencyRequest,
  UserEmergencyResponse,
  UserPersonalRequest,
  UserPersonalResponse,
  UserProfileResponse,
} from '../../../models/HR_Models/user-profile-api.model';


@Injectable({
  providedIn: 'root',
})
export class UserProfileService {
  private readonly baseUrl = `${environment.baseUrl}/api/profile`;

  constructor(private http: HttpClient) {}

  private unwrapResponse<T>(response: any): T | null {
    if (response === null || response === undefined) {
      return null;
    }

    if (Array.isArray(response)) {
      return response as T;
    }

    if (typeof response === 'object') {
      if ('data' in response && response.data !== undefined && response.data !== null) {
        return response.data as T;
      }

      if ('profile' in response && response.profile !== undefined && response.profile !== null) {
        return response.profile as T;
      }

      if ('result' in response && response.result !== undefined && response.result !== null) {
        return response.result as T;
      }
    }

    return response as T;
  }

  private unwrapListResponse<T>(response: any): T[] {
    const unwrapped = this.unwrapResponse<T | T[]>(response);

    if (Array.isArray(unwrapped)) {
      return unwrapped;
    }

    return unwrapped ? [unwrapped] : [];
  }

  // CREATE
  createPersonal(payload: UserPersonalRequest): Observable<UserPersonalResponse> {
    return this.http
      .post<UserPersonalResponse>(`${this.baseUrl}/personal`, payload)
      .pipe(map((res) => this.unwrapResponse<UserPersonalResponse>(res) as UserPersonalResponse));
  }

  createEducation(payload: UserEducationRequest): Observable<UserEducationResponse> {
    return this.http
      .post<UserEducationResponse>(`${this.baseUrl}/education`, payload)
      .pipe(map((res) => this.unwrapResponse<UserEducationResponse>(res) as UserEducationResponse));
  }

  createCareer(payload: UserCareerRequest): Observable<UserCareerResponse> {
    return this.http
      .post<UserCareerResponse>(`${this.baseUrl}/career`, payload)
      .pipe(map((res) => this.unwrapResponse<UserCareerResponse>(res) as UserCareerResponse));
  }

  createAddress(payload: UserAddressRequest): Observable<UserAddressResponse> {
    return this.http
      .post<UserAddressResponse>(`${this.baseUrl}/address`, payload)
      .pipe(map((res) => this.unwrapResponse<UserAddressResponse>(res) as UserAddressResponse));
  }

  createEmergency(payload: UserEmergencyRequest): Observable<UserEmergencyResponse> {
    return this.http
      .post<UserEmergencyResponse>(`${this.baseUrl}/emergency`, payload)
      .pipe(map((res) => this.unwrapResponse<UserEmergencyResponse>(res) as UserEmergencyResponse));
  }

  // UPDATE
  updateMyPersonal(payload: UserPersonalRequest): Observable<UserPersonalResponse> {
    return this.http
      .put<UserPersonalResponse>(`${this.baseUrl}/me/personal`, payload)
      .pipe(map((res) => this.unwrapResponse<UserPersonalResponse>(res) as UserPersonalResponse));
  }

  updateMyCareer(payload: UserCareerRequest): Observable<UserCareerResponse> {
    return this.http
      .put<UserCareerResponse>(`${this.baseUrl}/me/career`, payload)
      .pipe(map((res) => this.unwrapResponse<UserCareerResponse>(res) as UserCareerResponse));
  }

  updateMyAddress(payload: UserAddressRequest): Observable<UserAddressResponse> {
    return this.http
      .put<UserAddressResponse>(`${this.baseUrl}/me/address`, payload)
      .pipe(map((res) => this.unwrapResponse<UserAddressResponse>(res) as UserAddressResponse));
  }

  updateMyEducation(id: number, payload: UserEducationRequest): Observable<UserEducationResponse> {
    return this.http
      .put<UserEducationResponse>(`${this.baseUrl}/me/education/${id}`, payload)
      .pipe(map((res) => this.unwrapResponse<UserEducationResponse>(res) as UserEducationResponse));
  }

  updateMyEmergency(id: number, payload: UserEmergencyRequest): Observable<UserEmergencyResponse> {
    return this.http
      .put<UserEmergencyResponse>(`${this.baseUrl}/me/emergency/${id}`, payload)
      .pipe(map((res) => this.unwrapResponse<UserEmergencyResponse>(res) as UserEmergencyResponse));
  }

  // GET
  getMyProfile(): Observable<UserProfileResponse> {
    return this.http.get<UserProfileResponse>(`${this.baseUrl}/me`);
  }

  getMyPersonal(): Observable<UserPersonalResponse> {
    return this.http
      .get<UserPersonalResponse>(`${this.baseUrl}/me/personal`)
      .pipe(map((res) => this.unwrapResponse<UserPersonalResponse>(res) as UserPersonalResponse));
  }

  getMyEducation(): Observable<UserEducationResponse[]> {
    return this.http
      .get<UserEducationResponse | UserEducationResponse[]>(`${this.baseUrl}/me/education`)
      .pipe(map((res) => this.unwrapListResponse<UserEducationResponse>(res)));
  }

  getMyCareer(): Observable<UserCareerResponse> {
    return this.http
      .get<UserCareerResponse>(`${this.baseUrl}/me/career`)
      .pipe(map((res) => this.unwrapResponse<UserCareerResponse>(res) as UserCareerResponse));
  }

  getMyAddress(): Observable<UserAddressResponse> {
    return this.http
      .get<UserAddressResponse>(`${this.baseUrl}/me/address`)
      .pipe(map((res) => this.unwrapResponse<UserAddressResponse>(res) as UserAddressResponse));
  }

  getMyEmergency(): Observable<UserEmergencyResponse[]> {
    return this.http
      .get<UserEmergencyResponse[] | UserEmergencyResponse>(`${this.baseUrl}/me/emergency`)
      .pipe(map((res) => this.unwrapListResponse<UserEmergencyResponse>(res)));
  }
  createMyEducation(payload: UserEducationRequest): Observable<UserEducationResponse> {
    return this.http
      .post<UserEducationResponse>(`${this.baseUrl}/education`, payload)
      .pipe(map((res) => this.unwrapResponse<UserEducationResponse>(res) as UserEducationResponse));
  }

  createMyEmergency(payload: UserEmergencyRequest): Observable<UserEmergencyResponse> {
    return this.http
      .post<UserEmergencyResponse>(`${this.baseUrl}/emergency`, payload)
      .pipe(map((res) => this.unwrapResponse<UserEmergencyResponse>(res) as UserEmergencyResponse));
  }

  getMyDocuments():Observable<Document[]>{
    return this.http.get<Document[]>(`${this.baseUrl}/me/documents`)
    .pipe(map((res: any) => this.unwrapListResponse<Document>(res)));
  }

  updateMyDocuments(payload: Array<{ id: number; comments: string; expiryDate: string | null }>): Observable<Document[]> {
  return this.http.put<Document[]>(`${this.baseUrl}/me/documents`, payload)
    .pipe(map((res: any) => this.unwrapListResponse<Document>(res)));
}


  uploadDocumentFile(documentId:number,file:File):Observable<Document>{
    const formData = new FormData();
    formData.append('file',file);
    return this.http.post<Document>(`${this.baseUrl}/me/documents/${documentId}/upload`,formData);
  }

  downloadDocumentFile(documentId: number): Observable<Blob> {
  return this.http.get(`${this.baseUrl}/me/documents/${documentId}/download`, {
    responseType: 'blob'
  });
}

  getMyBank(): Observable<UserBankResponse> {
    return this.http
      .get<UserBankResponse>(`${this.baseUrl}/me/bank`)
      .pipe(map((res) => this.unwrapResponse<UserBankResponse>(res) as UserBankResponse));
  }

  updateMyBank(payload: UserBankRequest): Observable<UserBankResponse> {
    return this.http
      .put<UserBankResponse>(`${this.baseUrl}/me/bank`, payload)
      .pipe(map((res) => this.unwrapResponse<UserBankResponse>(res) as UserBankResponse));
  }
}

export interface BankDetail {
  payMode: string;
  bankName: string;
  branchName: string;
  ifscCode: string;
  accountNumber: string;
}

export interface ReimbursementBankDetail {
  sameAsSalary: boolean;
  payMode: string;
  bankName: string;
  branchName: string;
  ifscCode: string;
  accountNumber: string;
}

export interface UserBankRequest {
  salaryBank: BankDetail;
  reimbursementBank: ReimbursementBankDetail;
}

export interface UserBankResponse extends UserBankRequest {
  userId?: number;
}
