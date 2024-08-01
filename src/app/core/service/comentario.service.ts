import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { BehaviorSubject, Observable, map } from 'rxjs';
import { environment } from 'src/environments/environment';

@Injectable({
  providedIn: 'root'
})
export class ComentarioService {

  URL_API: string = `${environment.HOST_URL}`;


  private commentsSubject: BehaviorSubject<any[]> = new BehaviorSubject<any[]>([]);
  public comments$: Observable<any[]> = this.commentsSubject.asObservable();

  constructor(private http: HttpClient) { }

  getComments(id_blog: number): Observable<any> {
    return this.http.get<any>(this.URL_API + '/api/comentario/obtenerComentariosBlog/' + id_blog).pipe(
      map((response: any) => {
        this.commentsSubject.next(response.comments);
        return response;
      }));
  }
  
  publicarComentario(payload: any): Observable<any> {

    return this.http.post(this.URL_API + '/api/comentario/publicarComentario', payload)
      .pipe(
        map(response => {
          this.getComments(payload.id_blog).subscribe();
          return response;
        }))
  }

  editarComentario(payload: any): Observable<any> {
    // Lo puedes hacer lo que quieras con el comentario editado
    return this.http.post<any>(`${this.URL_API}/api/comentario/editarComentario`, payload).pipe(
      map(response => {
        this.getComments(payload.id_blog).subscribe();
        return response;
      }))
  }

  eliminarComentario(payload: any): Observable<any> {
    // Lo puedes hacer lo que quieras con el comentario eliminado
    return this.http.post<any>(`${this.URL_API}/api/comentario/eliminarComentario`, payload).pipe(
      map(response => {
        this.getComments(payload.id_blog).subscribe();
        return response;
      }))
  }
}
