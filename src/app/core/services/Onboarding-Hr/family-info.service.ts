import { HttpClient } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { Observable } from 'rxjs';
import { environment } from 'src/environments/environment';

@Injectable({
  providedIn: 'root'
})
export class FamilyInfoService {

  private http = inject(HttpClient);
  private apiUrl = environment.familyInfoUrl;

  saveFamilyInfo(data: any): Observable<any> {
    return this.http.post(this.apiUrl, data);
  }
}
