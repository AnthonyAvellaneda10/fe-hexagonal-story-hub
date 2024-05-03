import { HttpClient, HttpHeaders } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { BehaviorSubject, Observable } from 'rxjs';
import { UploadPhotoUser } from '../models/upload-photo-user.model';
import { UploadProfileUser } from '../models/upload-profile-user.model';

@Injectable({
  providedIn: 'root'
})
export class UserProfileService {

  constructor(private http: HttpClient) { }

  httpOptions = {
    headers: new HttpHeaders({
      'Content-Type': 'application/json;charset=utf-8'
    })
  };

  URL_API: string = 'http://localhost:8080/';

  obtenerPerfilDelUsuario(username: String): Observable<any> {
    return this.http.get<any>(`${this.URL_API}api/${username}`);
  }

  obtenerPerfilDelUsuarioPorEmail(email: String): Observable<any> {
    return this.http.get<any>(`${this.URL_API}api/get-profile/${email}`);
  }

  actualizarFotoDePerfil(uploadPhoto: UploadPhotoUser): Observable<any> {
    return this.http.post<any>(`${this.URL_API}api/update/photo`, uploadPhoto, this.httpOptions);
  }

  actualizarInformacionPersonal(informacionPersonal: UploadProfileUser): Observable<any> {
    return this.http.post<any>(`${this.URL_API}api/update/profile`, informacionPersonal, this.httpOptions);
  }

  private profileImageSource = new BehaviorSubject<string>('');
  currentProfileImage = this.profileImageSource.asObservable();

  changeProfileImage(imageUrl: string) {
    this.profileImageSource.next(imageUrl);
  }
}
