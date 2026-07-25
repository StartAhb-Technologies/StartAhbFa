import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { environment } from 'src/environments/environment';
import { PayrollDashboardData } from '../../../models/HR_Models/payroll-dashboard.model';

@Injectable({
  providedIn: 'root',
})
export class PayrollService {
  private readonly payrollBaseUrl =
  `${environment.baseUrl}/payroll`;


  constructor(private readonly http: HttpClient) {}

  getPayrollDashboard(): Observable<PayrollDashboardData> {
    return this.http.get<PayrollDashboardData>(`${this.payrollBaseUrl}/dashboard`);
  }

  downloadPayslip(payslipId: string): Observable<Blob> {
    return this.http.get(`${this.payrollBaseUrl}/payslips/${encodeURIComponent(payslipId)}/download`, {
      responseType: 'blob',
    });
  }
}
