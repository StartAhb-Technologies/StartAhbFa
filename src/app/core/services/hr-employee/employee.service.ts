import { HttpClient, HttpHeaders } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { TokenService } from '../tokenservice/token.service';
import { environment } from 'src/environments/environment';

@Injectable({
  providedIn: 'root'
})
export class EmployeeService {

  private baseUrl = `${environment.baseUrl}/api/employees`;

  constructor(
    private http: HttpClient,
    private tokenService: TokenService
  ) {}

  private getHeaders() {
    const token = this.tokenService.getAccessToken();

    console.log("🔥 TOKEN USED:", token);

    return new HttpHeaders({
      Authorization: `Bearer ${token}`
    });
  }

  addEmployee(employee: any) {
    let payload: any = employee;
    if (!(employee instanceof FormData)) {
      const formData = new FormData();
      Object.entries(employee ?? {}).forEach(([k, v]) => {
        if (v !== null && v !== undefined) {
          formData.append(k, String(v));
        }
      });
      payload = formData;
    }
    return this.http.post(
      `${this.baseUrl}/add`,
      payload,
      { headers: this.getHeaders() }
    );
  }

  getAllEmployees() {
    return this.http.get(
      `${this.baseUrl}/all`,
      { headers: this.getHeaders() }
    );
  }

  deleteEmployee(id: number) {
    return this.http.delete(
      `${this.baseUrl}/${id}`,
      {
        headers: this.getHeaders(),
        responseType: 'text'
      }
    );
  }
}