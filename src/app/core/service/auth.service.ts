import { Injectable } from '@angular/core';
import { Login } from '../models/login.model';
import { Observable } from 'rxjs';
import { Toast } from '../models/toast.model';
import { HttpClient, HttpHeaders } from '@angular/common/http';
import { Register } from '../models/register.model';

@Injectable({
  providedIn: 'root'
})
export class AuthService {

  constructor( private http: HttpClient ) { }

  URL_API: string = 'http://localhost:8080/api/auth';

  httpOptions = {
    headers: new HttpHeaders({
      'Content-Type': 'application/json;charset=utf-8'
    })
  };


  login(loginUser: Login): Observable<Toast> {
    return this.http.post<Toast>(`${this.URL_API}/login`, loginUser, this.httpOptions);
  }

  register(registerUser: Register): Observable<Toast> {
    return this.http.post<Toast>(`${this.URL_API}/registro`, registerUser, this.httpOptions);
  }
}
