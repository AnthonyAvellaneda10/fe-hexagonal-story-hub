import { HttpClient, HttpHeaders } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { BehaviorSubject, Observable } from 'rxjs';
import { UploadPhotoUser } from '../models/upload-photo-user.model';
import { UploadProfileUser } from '../models/upload-profile-user.model';
import { UpdatePasswordUser } from '../models/update-password-user.model';
import { environment } from 'src/environments/environment';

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

  URL_API: string = `${environment.HOST_URL}/`;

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

  actualizarPassword(updatePasswordUser: UpdatePasswordUser): Observable<any> {
    return this.http.put<any>(`${this.URL_API}api/update/password`, updatePasswordUser, this.httpOptions);
  }

  private profileInfoSource = new BehaviorSubject<{ imageUrl: string, email: string, username: string }>({ imageUrl: '', email: '', username: '' });
  currentProfileInfo = this.profileInfoSource.asObservable();
  changeProfileInfo(imageUrl: string, email: string, username: string) {
    this.profileInfoSource.next({ imageUrl, email, username });
  }
}
