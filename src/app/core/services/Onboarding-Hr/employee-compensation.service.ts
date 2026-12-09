import { HttpClient } from "@angular/common/http";
import { Injectable } from "@angular/core";
import { Observable } from "rxjs";
import { CompensationOverview } from "src/app/models/HR_Models/payroll-dashboard.model";
import { environment } from "src/environments/environment";

@Injectable({
  providedIn: 'root'
})

export class EmployeeCompensationService 
{
    private baseUrl = `${environment.baseUrl}/api/employee-compensation`;
    constructor(private http:HttpClient) { }
    getCompensation(): Observable<CompensationOverview> {
         return this.http.get<CompensationOverview>(
      this.baseUrl);
    }


}