import { HttpClient } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { TimesheetRequest } from 'src/app/models/timesheet-request.model';
import { ApiResponse } from 'src/app/models/api-response.model';
import { environment } from 'src/environments/environment';

@Injectable({
  providedIn: 'root'
})
export class TimesheetService {
  private http = inject(HttpClient);
  private baseUrl = `${environment.baseUrl}/timesheet`;
  private rootUrl = environment.baseUrl;

  private authHeaders(token?: string | null) {
    return token ? { headers: { Authorization: `Bearer ${token}` } as any } : {};
  }

  /** POST /timesheet/log */
  submitTimesheet(payload: TimesheetRequest, token?: string | null): Observable<any> {
    const url = `${this.baseUrl}/log`;
    return this.http.post<any>(url, payload, this.authHeaders(token));
  }

  // ===== CRM-1203 START: Add saveDraft API & pass timesheetType in getTimesheetEntries =====
  /** POST /timesheet/draft */
  saveDraft(payload: any, token?: string | null): Observable<any> {
    const url = `${this.baseUrl}/draft`;
    return this.http.post<any>(url, payload, this.authHeaders(token));
  }

  /** GET /timesheet/view?startDate=YYYY-MM-DD&endDate=YYYY-MM-DD&timesheetType=WEEKLY|MONTHLY */
  getTimesheetEntries(
    startDate: string,
    endDate: string,
    token?: string | null,
    timesheetType?: 'WEEKLY' | 'MONTHLY'
  ): Observable<any> {
    const params: any = { startDate, endDate };
    if (timesheetType) {
      params.timesheetType = timesheetType;
    }
    return this.http.get<any>(`${this.baseUrl}/view`, {
      params,
      ...this.authHeaders(token)
    });
  }
  // ===== CRM-1203 END (CRM-1203) =====

  /** GET /timesheet/history/all */
  getAllTimesheets(token?: string | null): Observable<any> {
    const url = `${this.baseUrl}/history/all`;
    return this.http.get<any>(url, this.authHeaders(token));
  }
// Get individual timesheet details
getTimesheetDetails(id: number | string, token?: string): Observable<any> {

  const url = `${this.baseUrl}/${id}/details`;

  return this.http.get<any>(
    url,
    this.authHeaders(token)
  );
}

  /** GET /timesheet/history */
  getMyHistory(token?: string | null): Observable<any> {
    const url = `${this.baseUrl}/history`;
    return this.http.get<any>(url, this.authHeaders(token));
  }

  /** POST /timesheet/{id}/approve */
  approveTimesheet(id: number | string, token?: string | null): Observable<ApiResponse<void>> {
    const url = `${this.baseUrl}/${id}/approve`;
    return this.http.post<ApiResponse<void>>(url, {}, this.authHeaders(token));
  }

  /** POST /timesheet/{id}/reject?reason= */
  rejectTimesheet(id: number | string, reason = '', token?: string | null): Observable<ApiResponse<void>> {
    const qs = reason ? `?reason=${encodeURIComponent(reason)}` : '';
    const url = `${this.baseUrl}/${id}/reject${qs}`;
    return this.http.post<ApiResponse<void>>(url, {}, this.authHeaders(token));
  }

  /** POST /checkout/checkin */
  checkIn(token?: string | null): Observable<any> {
    const url = `${this.rootUrl}/checkout/checkin`;
    return this.http.post<any>(url, {}, this.authHeaders(token));
  }

  /** POST /checkout?totalHours= */
  checkOut(totalHours: string, token?: string | null): Observable<any> {
    const url = `${this.rootUrl}/checkout?totalHours=${totalHours}`;
    return this.http.post<any>(url, null, this.authHeaders(token));
  }

  /** GET /checkout/status */
  getCheckoutStatus(token?: string | null): Observable<any> {
    const url = `${this.rootUrl}/checkout/status`;
    return this.http.get<any>(url, this.authHeaders(token));
  }

  /** GET /checkout/weekly */
  getWeeklyAttendance(token?: string | null): Observable<any[]> {
    const url = `${this.rootUrl}/checkout/weekly`;
    return this.http.get<any[]>(url, this.authHeaders(token));
  }

  /** GET /checkout/monthly?year=YYYY&month=MM */
  getMonthlyAttendance(year: number, month: number, token?: string | null): Observable<any> {
    const url = `${this.rootUrl}/checkout/monthly`;
    return this.http.get<any>(url, {
      params: { year, month },
      ...this.authHeaders(token)
    });
  }
}
