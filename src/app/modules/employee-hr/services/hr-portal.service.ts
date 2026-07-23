import { HttpClient, HttpParams } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { Observable, EMPTY } from 'rxjs';
import { EMPLOYEE_HR_ME_BASE_URL } from '../config/employee-hr-api.config';

export type LeaveType = 'Sick' | 'Casual' | 'Earned';

export interface EmployeeAddress {
  line1: string;
  line2?: string;
  city: string;
  state: string;
  postalCode: string;
  country: string;
}

export interface EmergencyContact {
  name: string;
  relation: string;
  phone: string;
  alternatePhone?: string;
}

export interface EmployeeEducationalDetails {
  highestQualification?: string;
  specialization?: string;
  university?: string;
  passedOutYear?: number;
}

export interface EmployeeCareerDetails {
  skills?: string[];
  certifications?: string;
  linkedInUrl?: string;
  resumeUrl?: string;
}

export interface EmployeeProfileUpdatePayload {
  phone?: string;
  maritalStatus?: string;
  address?: EmployeeAddress;
  emergencyContacts?: EmergencyContact[];
  careerDetails?: EmployeeCareerDetails;
}

export interface EmployeeProfile {
  employeeId: string;
  fullName: string;
  designation: string;
  bloodGroup?: string;
  email?: string;
  phone?: string;
  dateOfBirth?: string;
  gender?: string;
  maritalStatus?: string;
  emergencyContacts?: EmergencyContact[];
  address: EmployeeAddress;
  educationalDetails?: EmployeeEducationalDetails;
  careerDetails?: EmployeeCareerDetails;
}

export interface LeaveBalanceDto {
  type: LeaveType;
  total: number;
  used: number;
  available: number;
}

export interface AttendanceSummaryDto {
  presentDays: number;
  absentDays: number;
  wfhDays: number;
  onTimePercentage: number;
}

export interface LeaveAndAttendanceDto {
  leaveBalances: LeaveBalanceDto[];
  attendance: AttendanceSummaryDto;
}

export interface LeaveRequestPayload {
  leaveType: LeaveType;
  startDate: string;
  endDate: string;
  reason: string;
}

export interface LeaveRequestResponse {
  requestId: string;
  status: 'PENDING' | 'APPROVED' | 'REJECTED' | 'CANCELLED';
  message: string;
}

export interface PayslipDto {
  id: string;
  month: string;
  basicPay: number;
  allowances: number;
  deductions: number;
  netPay: number;
  generatedOn: string;
}

export interface PolicyDto {
  id: string;
  title: string;
  description?: string;
  documentUrl: string;
  category?: string;
}

export interface HelpdeskRequestPayload {
  category: string;
  subject: string;
  description: string;
}

export interface HelpdeskTicketDto {
  ticketId: string;
  status: 'OPEN' | 'IN_PROGRESS' | 'RESOLVED' | 'CLOSED';
  createdAt: string;
}

@Injectable({
  providedIn: 'root',
})
export class HrPortalService {
  private readonly employeeMeBase = EMPLOYEE_HR_ME_BASE_URL;

  
  constructor(private readonly http: HttpClient) {}

  private getValidUserId(): string | null {
    const id = localStorage.getItem('userId');
    if (!id || id === 'null' || id === 'undefined') {
      console.warn('[HrPortalService] No valid userId found in localStorage. Request cancelled.');
      return null;
    }
    return id;
  }

  getMyProfile(): Observable<EmployeeProfile> {
    const userId = this.getValidUserId();
    if (!userId) return EMPTY;
    return this.http.get<EmployeeProfile>(`${this.employeeMeBase}/employee/${userId}/sections`);
  }

  updateMyProfile(payload: EmployeeProfileUpdatePayload): Observable<EmployeeProfile | null> {
    const userId = this.getValidUserId();
    if (!userId) return EMPTY;
    return this.http.patch<EmployeeProfile | null>(`${this.employeeMeBase}/profile/${userId}`, payload);
  }

  getLeaveAndAttendance(): Observable<LeaveAndAttendanceDto> {
    const userId = this.getValidUserId();
    if (!userId) return EMPTY;
    return this.http.get<LeaveAndAttendanceDto>(`${this.employeeMeBase}/leaves/attendance/${userId}`);
  }

  requestLeave(payload: LeaveRequestPayload): Observable<LeaveRequestResponse> {
    const userId = this.getValidUserId();
    if (!userId) return EMPTY;
    return this.http.post<LeaveRequestResponse>(`${this.employeeMeBase}/leaves/request/${userId}`, payload);
  }

  getPayrollPayslips(lastMonths: number = 12): Observable<PayslipDto[]> {
    const userId = this.getValidUserId();
    if (!userId) return EMPTY;
    const params = new HttpParams().set('months', lastMonths);
    return this.http.get<PayslipDto[]>(`${this.employeeMeBase}/payroll/payslips/${userId}`, { params });
  }

  downloadPayslipPdf(payslipId: string): Observable<Blob> {
    const userId = this.getValidUserId();
    if (!userId) return EMPTY;
    return this.http.get(`${this.employeeMeBase}/payroll/payslips/${userId}/${payslipId}/download`, {
      responseType: 'blob',
    });
  }

  getPolicies(): Observable<PolicyDto[]> {
    return this.http.get<PolicyDto[]>(`${this.employeeMeBase}/policies/${localStorage.getItem('userId')}`);
  }

  raiseHelpdeskTicket(payload: HelpdeskRequestPayload): Observable<HelpdeskTicketDto> {
    return this.http.post<HelpdeskTicketDto>(`${this.employeeMeBase}/helpdesk/${localStorage.getItem('userId')}`, payload);
  }
}
