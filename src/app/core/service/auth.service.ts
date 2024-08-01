import { Injectable } from '@angular/core';
import { Login } from '../models/login.model';
import { BehaviorSubject, Observable } from 'rxjs';
import { Toast } from '../models/toast.model';
import { HttpClient, HttpHeaders } from '@angular/common/http';
import { Register } from '../models/register.model';
import { environment } from 'src/environments/environment';

@Injectable({
  providedIn: 'root'
})
export class AuthService {

  constructor( private http: HttpClient ) { }

  URL_API: string = `${environment.HOST_URL}/api`;

  httpOptions = {
    headers: new HttpHeaders({
      'Content-Type': 'application/json;charset=utf-8'
    })
  };


  login(loginUser: Login): Observable<Toast> {
    return this.http.post<Toast>(`${this.URL_API}/auth/login`, loginUser, this.httpOptions);
  }

  register(registerUser: Register): Observable<Toast> {
    return this.http.post<Toast>(`${this.URL_API}/auth/registro`, registerUser, this.httpOptions);
  }

  obtenerFotoDePerfil(email: string): Observable<any> {
    return this.http.get<any>(`${this.URL_API}/photo/${email}`);
  }

  private userDetailsSubject: BehaviorSubject<any> = new BehaviorSubject<any>(this.getUserDetailsFromLocalStorage());
  public userDetails$: Observable<any> = this.userDetailsSubject.asObservable();

  setUserDetails(userDetails: any): void {
    this.userDetailsSubject.next(userDetails);
    localStorage.setItem('userDetails', JSON.stringify(userDetails));
  }

  getUserDetails(): any {
    return this.userDetailsSubject.value;
  }

  private getUserDetailsFromLocalStorage(): any {
    const userDetailsString = localStorage.getItem('userDetails');
    return userDetailsString ? JSON.parse(userDetailsString) : null;
  }
}
