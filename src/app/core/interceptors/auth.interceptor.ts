import { Injectable } from '@angular/core';
import {
    HttpRequest,
    HttpHandler,
    HttpEvent,
    HttpInterceptor,
    HttpErrorResponse
} from '@angular/common/http';
import { Observable, throwError, BehaviorSubject } from 'rxjs';
import { catchError, filter, take, switchMap } from 'rxjs/operators';
import { AuthService } from '../service/auth.service';
import { Router } from '@angular/router';

@Injectable()
export class AuthInterceptor implements HttpInterceptor {
    private isRefreshing = false;
    private refreshTokenSubject: BehaviorSubject<string | null> = new BehaviorSubject<string | null>(null);

    constructor(private authService: AuthService, private router: Router) { }

    intercept(request: HttpRequest<unknown>, next: HttpHandler): Observable<HttpEvent<unknown>> {
        const token = this.authService.getAccessToken();

        // Clonamos la petición para añadir withCredentials y el token si existe
        let authReq = request.clone({
            withCredentials: true
        });

        const isAuthUrl = request.url.includes('auth/login') || request.url.includes('auth/refresh');

        if (!isAuthUrl && token && token !== 'null' && token !== 'undefined') {
            console.log(`[Interceptor] Añadiendo token a: ${request.url}`);
            authReq = this.addTokenHeader(authReq, token);
        } else if (isAuthUrl) {
            console.log(`[Interceptor] Ruta de auth detectada, no se añade token: ${request.url}`);
        } else {
            console.warn(`[Interceptor] No hay token para: ${request.url}`);
        }

        return next.handle(authReq).pipe(
            catchError((error) => {
                const isAuthUrl = authReq.url.includes('auth/login') || authReq.url.includes('auth/refresh');

                if (error instanceof HttpErrorResponse && !isAuthUrl && error.status === 401) {
                    return this.handle401Error(authReq, next);
                }
                return throwError(() => error);
            })
        );
    }

    private handle401Error(request: HttpRequest<any>, next: HttpHandler) {
        if (!this.isRefreshing) {
            this.isRefreshing = true;
            this.refreshTokenSubject.next(null);

            return this.authService.refreshAccessToken().pipe(
                switchMap((response) => {
                    this.isRefreshing = false;
                    const token = response?.data?.access_token;
                    if (token) {
                        this.refreshTokenSubject.next(token);
                        return next.handle(this.addTokenHeader(request, token));
                    } else {
                        return throwError(() => new Error('No se pudo obtener el nuevo token'));
                    }
                }),
                catchError((err) => {
                    this.isRefreshing = false;
                    this.refreshTokenSubject.next(null);
                    this.authService.clearSession();
                    // Solo redirigimos a login si no estamos ya en una ruta de auth
                    if (!this.router.url.includes('/login') && !this.router.url.includes('/register')) {
                        this.router.navigate(['/login']);
                    }
                    return throwError(() => err);
                })
            );
        }

        return this.refreshTokenSubject.pipe(
            filter(token => token !== null),
            take(1),
            switchMap((token) => next.handle(this.addTokenHeader(request, token!)))
        );
    }

    private addTokenHeader(request: HttpRequest<any>, token: string | null) {
        if (!token) return request;
        const authHeader = token.startsWith('Bearer ') ? token : `Bearer ${token}`;
        return request.clone({
            headers: request.headers.set('Authorization', authHeader)
        });
    }
}
