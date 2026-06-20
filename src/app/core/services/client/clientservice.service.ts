import { HttpBackend, HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';

@Injectable({
  providedIn: 'root'
})
export class ClientService {
  private readonly registerUrl = 'http://localhost:8080/api/client/register';
  private readonly loginUrl = 'http://localhost:8088/api/client/login';
  private readonly profileUrl = 'http://localhost:8080/api/client/profile';

  private publicHttp: HttpClient;

  constructor(private http: HttpClient, httpBackend: HttpBackend) {
    this.publicHttp = new HttpClient(httpBackend);
  }

  registerClient(formData: FormData): Observable<any> {
    return this.publicHttp.post<any>(this.registerUrl, formData);
  }

  login(data: any): Observable<any> {
    return this.publicHttp.post<any>(this.loginUrl, data);
  }

  getProfile(): Observable<any> {
    return this.http.get(this.profileUrl);
  }
}
