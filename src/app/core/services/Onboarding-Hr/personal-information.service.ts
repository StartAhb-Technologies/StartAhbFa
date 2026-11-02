import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';

import { PersonalInformation } from '../../../models/HR_Models/personal-information.model';
import { environment } from 'src/environments/environment';

@Injectable({
  providedIn: 'root'
})
export class PersonalInformationService {

  private readonly apiUrl = environment.personalInformationUrl;

  constructor(private http: HttpClient) {}

  getPersonalInformation(employeeId: number): Observable<PersonalInformation> {
    return this.http.get<PersonalInformation>(
      `${this.apiUrl}/${employeeId}/personal-details`
    );
  }

  updatePersonalInformation(
    employeeId: number,
    data: PersonalInformation
  ): Observable<PersonalInformation> {
    return this.http.put<PersonalInformation>(
      `${this.apiUrl}/${employeeId}/personal-details`,
      data
    );
  }

  uploadProfilePhoto(employeeId: number, file: File) {
    const formData = new FormData();
    formData.append('file', file);

    return this.http.post(
      `${this.apiUrl}/${employeeId}/profile-photo`,
      formData
    );
  }

  uploadSignature(employeeId: number, file: File) {
    const formData = new FormData();
    formData.append('file', file);

    return this.http.post(
      `${this.apiUrl}/${employeeId}/signature`,
      formData
    );
  }

  getDocuments(employeeId: number) {
    return this.http.get<any>(
      `${this.apiUrl}/${employeeId}/documents`
    );
  }

  deleteProfilePhoto(employeeId: number) {

    return this.http.delete(
      `${this.apiUrl}/${employeeId}/profile-photo`,
      {
        responseType: 'text'
      }
    );

  }

  deleteSignature(employeeId: number) {

    return this.http.delete(
      `${this.apiUrl}/${employeeId}/signature`,
      {
        responseType: 'text'
      }
    );

  }
  getPanNumber(employeeId: number): Observable<string> {
  return this.http.get(`${this.apiUrl}/user-pan/${employeeId}`, {
    responseType: 'text'
  });
}
}