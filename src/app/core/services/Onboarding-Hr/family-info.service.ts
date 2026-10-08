import { HttpClient } from '@angular/common/http';
import { Injectable, OnInit, inject } from '@angular/core';
import { Observable } from 'rxjs';
import { environment } from 'src/environments/environment';
import { AuthService } from '../authservice/auth.service';
import { DependentsRequest, FamilyInfoRequest } from 'src/app/models/HR_Models/family-info.model';

@Injectable({
  providedIn: 'root'
})
export class FamilyInfoService{

  userId: string | null = null;

  private http = inject(HttpClient);
  private apiUrl = environment.familyInfoUrl;

  constructor(private authService:AuthService){
    this.userId = this.authService.getUserId();
  }
  getFamilyInfo(){
    return this.http.get(`${this.apiUrl}/get-family-info/${this.userId}`);
  }
  getDependentsInfo(){
    return this.http.get(`${this.apiUrl}/dependents/${this.userId}`);
  }
  addFamilyInfo(request : FamilyInfoRequest){
    return this.http.post(`${this.apiUrl}/add-family-info`, request);
  }
  addDependents(request : DependentsRequest){
    return this.http.post(`${this.apiUrl}/dependents`,request);
  }
  updateFamilyInfo(index : number ,data : FamilyInfoRequest) {
    return this.http.put(`${this.apiUrl}/update-family-info/${index}`,data);
  }
  updateDependents(index : number, data : DependentsRequest){
    return this.http.put(`${this.apiUrl}/update-dependents/${index}`,data);
  }
  saveFamilyInfo(data: FamilyInfoRequest) {
    return this.http.post(`${this.apiUrl}/add-family-info`, data);
  }
  saveDependentInfo(data : DependentsRequest) {
    return this.http.post(`${this.apiUrl}/dependents`,data);
  }
  deleteDependents(index : number) {
    return this.http.delete<void>(`${this.apiUrl}/dependents/${index}`);
  }
  deleteAllDependents(userId : number){
    return this.http.delete(`${this.apiUrl}/dependents/all/${userId}`);
  }
}
