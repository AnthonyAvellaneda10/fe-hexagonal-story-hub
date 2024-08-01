import { Injectable } from '@angular/core';
import { HttpClient, HttpErrorResponse, HttpHeaders } from '@angular/common/http';
import { BehaviorSubject, Observable, forkJoin, throwError } from 'rxjs';
import { map, catchError, switchMap, tap } from 'rxjs/operators';
import { Alert } from '../models/alert.model';
import { ListBlogUser } from '../models/listBlog.model';
import { UserAddBlog } from '../models/user-add-blog.model';
import { GetAllBlogs } from '../models/get-all-blogs.model';
import { Page } from '../models/page.model';
import { environment } from 'src/environments/environment';

@Injectable({
  providedIn: 'root'
})
export class BlogService {

  constructor(private http: HttpClient) { }

  URL_API: string = `${environment.HOST_URL}/`;

  httpOptions = {
    headers: new HttpHeaders({
      'Content-Type': 'application/json;charset=utf-8'
    })
  };

  private blogsSubject = new BehaviorSubject<ListBlogUser[]>([]);
  blogs$ = this.blogsSubject.asObservable();

  obtenerBlogsDelUsuario(email: string, page: number, size: number): Observable<ListBlogUser[]> {
    return this.http.get<ListBlogUser[]>(`${this.URL_API}api/blog/usuario/${email}?page=${page}&size=${size}`).pipe(
      tap(blogs => this.blogsSubject.next(blogs))
    );
  }


  // obtenerTodosLosBlogs(): Observable<GetAllBlogs[]> {
  //   return this.http.get<any[]>(`${this.URL_API}api/blog/list-blogs`).pipe(
  //     switchMap((blogs: any[]) => {
  //       const loadImageObservables: Observable<void>[] = blogs.map(blog => this.loadImage(blog.img_banner));
  //       return forkJoin(loadImageObservables).pipe(map(() => blogs));
  //     })
  //   );
  // }

  obtenerTodosLosBlogs(page: number, size: number): Observable<Page<GetAllBlogs>> {
    return this.http.get<Page<GetAllBlogs>>(`${this.URL_API}api/blog/list-blogs?page=${page}&size=${size}`);
  }


  loadImage(imageUrl: string): Observable<void> {
    return new Observable<void>(observer => {
      const image = new Image();
      image.onload = () => {
        observer.next();
        observer.complete();
      };
      image.onerror = error => {
        observer.error(error);
      };
      image.src = imageUrl;
    });
  }

  // Servicio para agregar un nuevo blog del usuario
  addBlog(blog: UserAddBlog): Observable<any> {
    return this.http.post<any>(`${this.URL_API}api/blog/añadir-blog`, blog, this.httpOptions);
  }

  obtenerDetalleDeBlogPorSlug(slug: String, idUsuario: number): Observable<any> {
    return this.http.get<any>(`${this.URL_API}api/blog/detalle/${slug}/${idUsuario}`);
  }

  obtenerEstadoLike(id_blog: number, id_usuario: number): Observable<boolean> {
    return this.http.get<boolean>(`${this.URL_API}api/blog/estado-like/${id_blog}/${id_usuario}`);
  }  

  darLike(updateLike: any): Observable<any> {
    return this.http.post<any>(`${this.URL_API}api/blog/dar-like`, updateLike, this.httpOptions);
  }

  editarBlog(payload: any): Observable<any> {
    return this.http.put<any>(`${this.URL_API}api/blog/update-blog`, payload).pipe(
      tap(() => {
        const currentBlogs = this.blogsSubject.getValue();
        const updatedBlogs = currentBlogs.map(blog =>
          blog.id_blog === payload.id_blog ? { ...blog, ...payload } : blog
        );
        this.blogsSubject.next(updatedBlogs);
      })
    );
  }

  eliminarBlog(idBlog: number): Observable<any> {
    return this.http.put<any>(`${this.URL_API}api/blog/delete-blog`, idBlog).pipe(
      tap(() => {
        const currentBlogs = this.blogsSubject.getValue();
        const updatedBlogs = currentBlogs.filter(blog => blog.id_blog !== idBlog);
        this.blogsSubject.next(updatedBlogs);
      })
    );
  }

  obtenerTags(): Observable<any> {
    return this.http.get<any>(`${this.URL_API}api/blog/list-tags`);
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
