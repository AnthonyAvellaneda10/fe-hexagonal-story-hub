import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';

@Injectable({
  providedIn: 'root'
})
export class UserProfileService {

  constructor(private http: HttpClient) { }

  URL_API: string = 'http://localhost:8080/';

  obtenerPerfilDelUsuario(username: String): Observable<any> {
    return this.http.get<any>(`${this.URL_API}api/${username}`);
  }
}
