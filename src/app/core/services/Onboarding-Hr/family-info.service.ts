import { HttpClient } from '@angular/common/http';
import { Injectable, OnInit, inject } from '@angular/core';
import { Observable } from 'rxjs';
import { environment } from 'src/environments/environment';
import { AuthService } from '../authservice/auth.service';

@Injectable({
  providedIn: 'root'
})
export class FamilyInfoService{

  userId: string | null = null;

  private http = inject(HttpClient);
  private apiUrl = environment.familyInfoUrl;

  constructor(private authService:AuthService){
    this.userId = this.authService.getUserId();
    console.log('FamilyInfoService initialized. Current User Id:', this.userId);
  }

  saveFamilyInfo(data: any): Observable<any> {
    return this.http.post(`${this.apiUrl}/addfamily-info`, data);
  }
}
