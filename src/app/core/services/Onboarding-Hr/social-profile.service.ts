import { Injectable } from '@angular/core';
import { HttpClient,HttpHeaders } from '@angular/common/http';
import { Observable } from 'rxjs';
import { HttpClient } from '@angular/common/http';
import { BehaviorSubject, Observable } from 'rxjs';
import { environment } from 'src/environments/environment';
import {
  SocialProfileRequest,
  SocialProfileResponse
} from '../../../models/HR_Models/social-profile.model';

@Injectable({
  providedIn: 'root'
})
export class SocialProfileService {

  // Base URL from environment
  private readonly baseUrl = environment.socialProfileUrl;

  constructor(private readonly http: HttpClient) {}
  
  addAbout(request : SocialProfileRequest) : Observable<SocialProfileResponse> {
    return this.http.post<SocialProfileResponse>(`${this.baseUrl}/add`,request,{headers :this.headers});
  }
  addHobbies(request : HobbiesRequest) : Observable<HobbiesResponse>{
    return this.http.post<HobbiesResponse>(`${this.baseUrl}/add-hobby`,request,{headers: this.headers});
  }
  getAbout(userId : number) : Observable<SocialProfileResponse>{
    return this.http.get<SocialProfileResponse>(`${this.baseUrl}/get/${userId}`,{headers: this.headers});
  }
  getHobbies(userId : number) : Observable<HobbiesResponse[]>{
    return this.http.get<HobbiesResponse[]>(`${this.baseUrl}/get-hobbies/all/${userId}`,{headers: this.headers});
  }
  updateAbout(id : number , request : SocialProfileRequest) : Observable<SocialProfileResponse>{
    return this.http.put<SocialProfileResponse>(`${this.baseUrl}/update/${id}`,request, {headers : this.headers});
  }
  updateHobby(id : number , request : HobbiesRequest) : Observable<HobbiesResponse>{
    return this.http.put<HobbiesResponse>(`${this.baseUrl}/update-hobby/${id}`,request,{headers : this.headers});
  }
  deleteHobby(id : number) : Observable<void>{
    return this.http.delete<void>(`${this.baseUrl}/delete-hobby/${id}`,{headers : this.headers});
  }
}