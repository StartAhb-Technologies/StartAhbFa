import { Injectable } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable } from 'rxjs';

export interface EmployeeDirectoryItem {
  id: number;
  empCode: string;
  name: string;
  email: string;
  department: string;
  role: string;
  managerId: number | null;
  managerName: string;
  status: string;
}

@Injectable({
  providedIn: 'root'
})
export class EmployeeDirectoryService {
  private readonly baseUrl = 'http://localhost:8092/api/employee-directory';

  constructor(private http: HttpClient) {}

  getEmployees(search?: string, role?: string, managerId?: number | ''): Observable<EmployeeDirectoryItem[]> {
    let params = new HttpParams();
    if (search && search.trim()) params = params.set('search', search.trim());
    if (role) params = params.set('role', role);
    if (managerId !== '' && managerId !== undefined && managerId !== null) {
      params = params.set('managerId', String(managerId));
    }
    return this.http.get<EmployeeDirectoryItem[]>(`${this.baseUrl}/employees`, { params });
  }

  reassignManager(employeeId: number, managerId: number): Observable<EmployeeDirectoryItem> {
    return this.http.patch<EmployeeDirectoryItem>(
      `${this.baseUrl}/employees/${employeeId}/manager`,
      { managerId }
    );
  }
}
