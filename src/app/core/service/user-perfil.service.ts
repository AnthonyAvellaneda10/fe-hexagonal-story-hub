import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, map } from 'rxjs';
import { environment } from 'src/environments/environment';
import { UserPerfilResponse, UserPerfilData } from '../models/user-perfil.model';

@Injectable({
  providedIn: 'root'
})
export class UserPerfilService {
  private readonly URL_API = `${environment.HOST_URL}/api/users`;

  constructor(private readonly http: HttpClient) {}

  /**
   * Obtiene el perfil completo del usuario autenticado.
   */
  getPerfil(): Observable<UserPerfilData> {
    return this.http
      .get<UserPerfilResponse>(`${this.URL_API}/profile`, {
        withCredentials: true
      })
      .pipe(map((response) => response.data));
  }

  /**
   * Actualiza parcialmente el perfil del usuario.
   */
  updatePerfil(data: Partial<UserPerfilData>): Observable<any> {
    return this.http.put<any>(`${this.URL_API}/profile`, data, {
      withCredentials: true
    });
  }

  /**
   * Actualiza la imagen de perfil del usuario.
   */
  updateProfileImage(file: File): Observable<any> {
    const formData = new FormData();
    formData.append('imagen_perfil', file);

    return this.http.put<any>(`${this.URL_API}/profile/image`, formData, {
      withCredentials: true
    });
  }
}
