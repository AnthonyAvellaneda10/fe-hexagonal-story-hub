import { HttpClient, HttpHeaders } from '@angular/common/http';
import { Injectable, signal, Signal } from '@angular/core';
import { BehaviorSubject, Observable } from 'rxjs';
import { environment } from 'src/environments/environment';
import { UploadPhotoUser } from '../models/upload-photo-user.model';
import { UploadProfileUser } from '../models/upload-profile-user.model';
import { UpdatePasswordUser } from '../models/update-password-user.model';
import { PublicProfileResponse } from '../models/public-profile.model';

export interface ProfileInfo {
  imageUrl: string;
  email: string;
  username: string;
}

@Injectable({
  providedIn: 'root'
})
export class UserProfileService {
  constructor(private readonly http: HttpClient) { }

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

  // BehaviorSubject remains for compatibility with existing code
  private readonly profileInfoSource = new BehaviorSubject<ProfileInfo>({
    imageUrl: '',
    email: '',
    username: ''
  });
  currentProfileInfo = this.profileInfoSource.asObservable();

  // Signals for better reactivity in modern Angular
  private readonly _profileInfoSignal = signal<ProfileInfo>({
    imageUrl: '',
    email: '',
    username: ''
  });

  get profileInfoSignal(): Signal<ProfileInfo> {
    return this._profileInfoSignal.asReadonly();
  }

  private _isProfileImageLoaded = false;

  get isProfileImageLoaded(): boolean {
    return this._isProfileImageLoaded;
  }

  setProfileImageLoaded(value: boolean) {
    this._isProfileImageLoaded = value;
  }

  changeProfileInfo(imageUrl: string, email: string, username: string) {
    const updatedInfo: ProfileInfo = { imageUrl, email, username };
    this.profileInfoSource.next(updatedInfo);
    this._profileInfoSignal.set(updatedInfo);
  }
}
