import { Injectable, signal } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, tap, switchMap, catchError, throwError, map } from 'rxjs';
import { environment } from 'src/environments/environment';
import { Login } from '../models/login.model';
import { Register } from '../models/register.model';
import { AuthResponse, UserSession } from '../models/auth.model';
import { UserProfile } from '../models/user-profile.model';
import { ResponseWrapper } from '../models/response-wrapper.model';
import { Toast } from '../models/toast.model';
import { UpdatePasswordUser } from '../models/update-password-user.model';

@Injectable({
  providedIn: 'root'
})
export class AuthService {
  private readonly URL_API = `${environment.HOST_URL}/api/auth`;

  // Estado de la sesión en memoria
  private readonly _accessToken = signal<string | null>(null);
  private readonly _currentUser = signal<UserSession | null>(null);
  private readonly _currentUserProfile = signal<UserProfile | null>(null);

  // Getters públicos para los estados
  public readonly accessToken = this._accessToken.asReadonly();
  public readonly currentUser = this._currentUser.asReadonly();
  public readonly currentUserProfile = this._currentUserProfile.asReadonly();

  constructor(private readonly http: HttpClient) { }

  /**
   * Intenta iniciar sesión y obtener el access token + datos básicos del usuario.
   */
  login(credentials: Login): Observable<ResponseWrapper<AuthResponse>> {
    return this.http.post<ResponseWrapper<AuthResponse>>(`${this.URL_API}/login`, credentials, {
      withCredentials: true
    }).pipe(
      tap(response => this.setSession(response.data))
    );
  }

  /**
   * Registro de un nuevo usuario.
   */
  register(user: Register): Observable<Toast> {
    return this.http.post<Toast>(`${this.URL_API}/registro`, user);
  }

  /**
   * Refresca el access token usando la cookie. Usado por el interceptor.
   */
  refreshAccessToken(): Observable<ResponseWrapper<AuthResponse>> {
    return this.http.post<ResponseWrapper<AuthResponse>>(`${this.URL_API}/refresh`, {}, {
      withCredentials: true
    }).pipe(
      tap(response => this.setSession(response.data))
    );
  }

  /**
   * Rehidrata la sesión completa (token + perfil). Usado al iniciar la app.
   */
  rehydrateSession(): Observable<UserProfile> {
    console.log('[Auth] Iniciando rehidratación de sesión...');
    return this.refreshAccessToken().pipe(
      tap(response => console.log('[Auth] Token refrescado:', !!response?.data?.access_token)),
      switchMap(response => {
        const token = response?.data?.access_token;
        if (!token) {
          return throwError(() => new Error('No hay sesión activa (Invitado)'));
        }
        console.log('[Auth] Llamando a perfil con token:', !!token);
        return this.http.get<ResponseWrapper<UserProfile>>(`${environment.HOST_URL}/api/users/perfil`).pipe(
          tap(profileRes => {
            console.log('[Auth] Perfil obtenido con éxito:', profileRes.data.username);
            this._currentUserProfile.set(profileRes.data);
          }),
          map(profileRes => profileRes.data)
        );
      }),
      catchError(err => {
        console.warn('[Auth] No se pudo rehidratar la sesión:', err.message || err.status);
        this.clearSession();
        return throwError(() => err);
      })
    );
  }

  /**
   * Cierra la sesión invalidando la cookie en el servidor y limpiando el estado local.
   */
  logout(): Observable<void> {
    return this.http.post<void>(`${this.URL_API}/logout`, {}, {
      withCredentials: true
    }).pipe(
      tap(() => this.clearSession())
    );
  }

  /**
   * Establece el estado de la sesión en memoria.
   */
  private setSession(auth: AuthResponse): void {
    console.log('[Auth] Estableciendo sesión con datos:', {
      accessToken: !!auth.access_token,
      userResponse: !!auth.user_response
    });
    if (auth) {
      console.log('[Auth] Guardando sesión. Token presente:', !!auth.access_token, 'Usuario presente:', !!auth.user_response);
      this._accessToken.set(auth.access_token);
      this._currentUser.set(auth.user_response);
    } else {
      console.warn('[Auth] Intentando establecer sesión con datos nulos');
    }
  }

  /**
   * Limpia el estado de la sesión.
   */
  public clearSession(): void {
    this._accessToken.set(null);
    this._currentUser.set(null);
    this._currentUserProfile.set(null);
  }

  /**
   * Retorna el token actual.
   */
  getAccessToken(): string | null {
    return this._accessToken();
  }

  /**
   * Actualiza la contraseña del usuario autenticado.
   */
  updatePassword(data: UpdatePasswordUser): Observable<any> {
    return this.http.post<any>(`${this.URL_API}/update-password`, data, {
      withCredentials: true
    });
  }
}

