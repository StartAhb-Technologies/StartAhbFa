import { HttpClient } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { Observable } from 'rxjs';

@Injectable({
  providedIn: 'root'
})
export class FamilyInfoService {

  private http = inject(HttpClient);
  private apiUrl = 'http://localhost:8088/api/v1/addfamily-info';

  saveFamilyInfo(data: any): Observable<any> {
    return this.http.post(this.apiUrl, data);
  }

}
