import { HttpClient, HttpHeaders } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { BehaviorSubject, Observable } from 'rxjs';
import { environment } from 'src/environments/environment';
import { UploadPhotoUser } from '../models/upload-photo-user.model';
import { UploadProfileUser } from '../models/upload-profile-user.model';
import { UpdatePasswordUser } from '../models/update-password-user.model';
import { PublicProfileResponse } from '../models/public-profile.model';

@Injectable({
  providedIn: 'root'
})
export class UserProfileService {
  constructor(private readonly http: HttpClient) {}

  httpOptions = {
    headers: new HttpHeaders({
      'Content-Type': 'application/json;charset=utf-8'
    })
  };

  URL_API: string = `${environment.HOST_URL}/`;

  obtenerPerfilDelUsuario(username: string): Observable<PublicProfileResponse> {
    return this.http.get<PublicProfileResponse>(`${this.URL_API}api/users/${username}`);
  }

  obtenerPerfilDelUsuarioPorEmail(email: string): Observable<any> {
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

  private readonly profileInfoSource = new BehaviorSubject<{ imageUrl: string; email: string; username: string }>({
    imageUrl: '',
    email: '',
    username: ''
  });
  currentProfileInfo = this.profileInfoSource.asObservable();

  private _isProfileImageLoaded = false;

  get isProfileImageLoaded(): boolean {
    return this._isProfileImageLoaded;
  }

  setProfileImageLoaded(value: boolean) {
    this._isProfileImageLoaded = value;
  }

  changeProfileInfo(imageUrl: string, email: string, username: string) {
    this.profileInfoSource.next({ imageUrl, email, username });
  }
}
