import { Injectable } from '@angular/core';
import { HttpClient, HttpErrorResponse, HttpHeaders } from '@angular/common/http';
import { Observable, throwError } from 'rxjs';
import { map, catchError } from 'rxjs/operators';
import { Alert } from '../models/alert.model';
import { ListBlogUser } from '../models/listBlog.model';
import { UserAddBlog } from '../models/user-add-blog.model';

@Injectable({
  providedIn: 'root'
})
export class BlogService {

  constructor(private http: HttpClient) { }

  URL_API: string = 'http://localhost:8080/';

  httpOptions = {
    headers: new HttpHeaders({
      'Content-Type': 'application/json;charset=utf-8'
    })
  };

  obtenerBlogsDelUsuario(email: string): Observable<any> {
    return this.http.get<any>(`${this.URL_API}api/blog/${email}`)
      .pipe(
        catchError(this.handleError)
      );
  }

  obtenerTodosLosBlogs(): Observable<any> {
    return this.http.get<any>(`${this.URL_API}api/blog/list-blogs`)
      .pipe(
        catchError(this.handleError)
      );
  }

  // Servicio para agregar un nuevo blog del usuario
  addBlog(blog: UserAddBlog): Observable<Alert> {
    return this.http.post<Alert>(`${this.URL_API}api/blog/añadir-blog`, blog, this.httpOptions);
  }

  private handleError(error: any) {
    let errorMessage = 'Error desconocido';
    if (error.error instanceof ErrorEvent) {
      // Error del cliente
      errorMessage = `Error: ${error.error.message}`;
    } else {
      // Error del servidor
      errorMessage = `Error ${error.status}: ${error.error.message}`;
    }
    return throwError(errorMessage);
  }
}
