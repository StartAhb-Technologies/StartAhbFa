import { HttpClient, HttpHeaders } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { TokenService } from '../tokenservice/token.service';
import { environment } from 'src/environments/environment';

@Injectable({
  providedIn: 'root'
})
export class EmployeeService {

  private baseUrl = `${environment.baseUrl}/api/dashboard`;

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
    return this.http.post(
      `${this.baseUrl}/add`,
      employee,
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