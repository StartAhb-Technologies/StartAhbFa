import { HttpClient, HttpHeaders } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { environment } from 'src/environments/environment';

@Injectable({
  providedIn: 'root'
})
export class EmployeeDirectoryService {
  private http = inject(HttpClient);
  private baseUrl = `${environment.baseUrl}/api/employee-directory`;

  private authHeaders(token?: string | null) {
    return token
      ? { headers: new HttpHeaders({ Authorization: `Bearer ${token}` }) }
      : {};
  }

  /** GET /api/employee-directory/managers */
  getManagers(token?: string | null): Observable<any> {
    return this.http.get<any>(`${this.baseUrl}/managers`, this.authHeaders(token));
  }

  /** GET /api/employee-directory/summary (optional role counts + recent assignments) */
  getSummary(token?: string | null): Observable<any> {
    return this.http.get<any>(`${this.baseUrl}/summary`, this.authHeaders(token));
  }

    /** GET /api/employee-directory/departments/getAll */
  getDepartments(token?: string | null): Observable<any> {
    return this.http.get<any>(`${this.baseUrl}/departments/getAll`, this.authHeaders(token));
  }

  /** POST /api/employee-directory/employees */
  registerEmployee(payload: any, token?: string | null): Observable<any> {
    return this.http.post<any>(`${this.baseUrl}/employees`, payload, this.authHeaders(token));
  }


}