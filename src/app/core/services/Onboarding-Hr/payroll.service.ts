import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { Observable, of } from 'rxjs';
import { map } from 'rxjs/operators';
import { environment } from 'src/environments/environment';
import { PayrollDashboardData } from '../../../models/HR_Models/payroll-dashboard.model';
// import { MOCK_PAYROLL_DATA } from './payroll-mock.data';

@Injectable({
  providedIn: 'root',
})
export class PayrollService {
  private readonly payrollBaseUrl = `${environment.baseUrl}/payroll`;
  // Set to true to use mock data for development
  private readonly useMockData = false;

  constructor(private readonly http: HttpClient) {}

  private unwrapDashboardResponse(response: any): PayrollDashboardData | null {
    if (!response) {
      return null;
    }

    if (response.data !== undefined && response.data !== null) {
      return response.data as PayrollDashboardData;
    }

    if (response.result !== undefined && response.result !== null) {
      return response.result as PayrollDashboardData;
    }

    return response as PayrollDashboardData;
  }

  getPayrollDashboard(): Observable<PayrollDashboardData> {
   

    return this.http
      .get<any>(`${this.payrollBaseUrl}/dashboard`)
      .pipe(map((response) => this.unwrapDashboardResponse(response) ?? ({} as PayrollDashboardData)));
  }

  downloadPayslip(payslipId: number | string): Observable<Blob> {
    return this.http.get(`${this.payrollBaseUrl}/payslips/${encodeURIComponent(String(payslipId))}/download`, {
      responseType: 'blob',
    });
  }
}
