import { Injectable } from '@angular/core';
import { HttpClient, HttpHeaders } from '@angular/common/http';
import { BehaviorSubject, Observable, throwError } from 'rxjs';
import { catchError, tap } from 'rxjs/operators';
import { ListBlogUser } from '../models/listBlog.model';
import { UserAddBlog } from '../models/user-add-blog.model';
import { BlogCreateRequest } from '../models/blog-create-request.model';
import { GetAllBlogs } from '../models/get-all-blogs.model';
import { Page } from '../models/page.model';
import { environment } from 'src/environments/environment';
import { ResponseWrapper } from '../models/response-wrapper.model';

@Injectable({
  providedIn: 'root'
})
export class BlogService {
  constructor(private readonly http: HttpClient) { }

  URL_API: string = environment.HOST_URL;

  httpOptions = {
    headers: new HttpHeaders({
      'Content-Type': 'application/json;charset=utf-8'
    })
  };

  private readonly blogsSubject = new BehaviorSubject<any>(null);
  blogs$ = this.blogsSubject.asObservable();

  // obtenerBlogsDelUsuario(email: string, page: number, size: number): Observable<ListBlogUser[]> {
  //   return this.http.get<ListBlogUser[]>(`${this.URL_API}api/blog/usuario/${email}?page=${page}&size=${size}`).pipe(
  //     tap(blogs => this.blogsSubject.next(blogs))
  //   );
  // }

  obtenerBlogsDelUsuario(email: string, page: number, size: number): Observable<ResponseWrapper<Page<GetAllBlogs>>> {
    return this.http
      .get<ResponseWrapper<Page<GetAllBlogs>>>(`${this.URL_API}/api/blog/usuario/${email}?page=${page}&size=${size}`)
      .pipe(tap((response) => this.blogsSubject.next(response.data)));
  }

  getMyBlogs(page: number, size: number): Observable<ResponseWrapper<Page<ListBlogUser>>> {
    return this.http
      .get<ResponseWrapper<Page<ListBlogUser>>>(`${this.URL_API}/api/blogs/me?page=${page}&size=${size}`)
      .pipe(tap((response) => this.blogsSubject.next(response.data)));
  }

  // obtenerTodosLosBlogs(): Observable<GetAllBlogs[]> {
  //   return this.http.get<any[]>(`${this.URL_API}api/blog/list-blogs`).pipe(
  //     switchMap((blogs: any[]) => {
  //       const loadImageObservables: Observable<void>[] = blogs.map(blog => this.loadImage(blog.img_banner));
  //       return forkJoin(loadImageObservables).pipe(map(() => blogs));
  //     })
  //   );
  // }

  obtenerTodosLosBlogs(page: number, size: number): Observable<ResponseWrapper<Page<GetAllBlogs>>> {
    // Probamos con el endpoint que antes funcionaba si 'api/blogs' devuelve vacío
    return this.http.get<ResponseWrapper<Page<GetAllBlogs>>>(`${this.URL_API}/api/blogs?page=${page}&size=${size}`);
  }

  loadImage(imageUrl: string): Observable<void> {
    return new Observable<void>((observer) => {
      const image = new Image();
      image.onload = () => {
        observer.next();
        observer.complete();
      };
      image.onerror = (error) => {
        observer.error(error);
      };
      image.src = imageUrl;
    });
  }

  // Servicio para agregar un nuevo blog del usuario
  addBlog(blog: UserAddBlog): Observable<any> {
    return this.http.post<any>(`${this.URL_API}/api/blog/añadir-blog`, blog, this.httpOptions);
  }

  createBlog(formData: FormData): Observable<any> {
    return this.http.post<any>(`${this.URL_API}/api/blogs`, formData);
  }

  obtenerDetalleDeBlogPorSlug(slug: string): Observable<any> {
    return this.http.get<any>(`${this.URL_API}/api/blogs/${slug}`);
  }

  obtenerEstadoLike(id_blog: number, id_usuario: number): Observable<boolean> {
    return this.http.get<boolean>(`${this.URL_API}/api/blog/estado-like/${id_blog}/${id_usuario}`);
  }

  darLike(updateLike: any): Observable<any> {
    return this.http.post<any>(`${this.URL_API}/api/blog/dar-like`, updateLike, this.httpOptions);
  }

  toggleBlogLike(idBlog: number): Observable<ResponseWrapper<any>> {
    return this.http.post<ResponseWrapper<any>>(`${this.URL_API}/api/blogs/${idBlog}/like`, {}, this.httpOptions);
  }

  editarBlog(id: number, payload: any): Observable<any> {
    return this.http.put<any>(`${this.URL_API}/api/blogs/${id}`, payload, this.httpOptions).pipe(
      tap((response: any) => {
        // Usamos la data retornada por el servidor para refrescar el estado local (incluyendo el nuevo slug)
        const updatedBlog = response.data || response;
        this.refreshBlogsAfterEdit(id, updatedBlog);
      }),
      catchError((error) => {
        return throwError(() => error);
      })
    );
  }

  // Nuevo método para refrescar los blogs después de una edición
  private refreshBlogsAfterEdit(idBlog: number, updatedFields: any) {
    const currentState = this.blogsSubject.getValue();
    if (currentState?.content) {
      const updatedContent = currentState.content.map((blog: any) => {
        if (blog.id_blog === idBlog) {
          return {
            ...blog,
            ...updatedFields
          };
        }
        return blog;
      });

      this.blogsSubject.next({
        ...currentState,
        content: updatedContent
      });
    }
  }

  // eliminarBlog(idBlog: number): Observable<any> {
  //   return this.http.put<any>(`${this.URL_API}api/blog/delete-blog`, idBlog).pipe(
  //     tap(() => {
  //       console.log('Blog eliminado con éxito');
  //       const currentBlogs = this.blogsSubject.getValue();
  //       const updatedBlogs = currentBlogs.filter((blog: any) => blog.id_blog !== idBlog);
  //       this.blogsSubject.next(updatedBlogs);

  //     })
  //   );
  // }

  eliminarBlog(idBlog: number): Observable<any> {
    return this.http.delete<any>(`${this.URL_API}/api/blogs/${idBlog}`).pipe(
      tap((response) => {
        const currentBlogs = this.blogsSubject.getValue();

        if (currentBlogs?.content) {
          const updatedContent = currentBlogs.content.filter((blog: any) => blog.id_blog !== idBlog);

          this.blogsSubject.next({
            ...currentBlogs,
            content: updatedContent,
            total_elements: currentBlogs.total_elements - 1
          });
        }

        return response;
      }),
      catchError((error) => {
        return throwError(() => error);
      })
    );
  }

  obtenerTags(): Observable<any> {
    return this.http.get<any>(`${this.URL_API}/api/blogs/tags`);
  }

  private handleError(error: any) {
    const errorMessage =
      error.error instanceof ErrorEvent
        ? `Error: ${error.error.message}`
        : `Error ${error.status}: ${error.error.message}`;

    return throwError(() => errorMessage);
  }
}
