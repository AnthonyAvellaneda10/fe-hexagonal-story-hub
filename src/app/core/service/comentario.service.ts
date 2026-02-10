import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { BehaviorSubject, Observable, map } from 'rxjs';
import { environment } from 'src/environments/environment';
import { CommentPageable } from '../models/comment.model';
import { ResponseWrapper } from '../models/response-wrapper.model';

@Injectable({
  providedIn: 'root'
})
export class ComentarioService {

  URL_API: string = `${environment.HOST_URL}`;


  private readonly commentsSubject: BehaviorSubject<any[]> = new BehaviorSubject<any[]>([]);
  public comments$: Observable<any[]> = this.commentsSubject.asObservable();

  constructor(private readonly http: HttpClient) { }

  private getCurrentStateMap(comments: any[], stateMap: Map<number, boolean> = new Map()): Map<number, boolean> {
    comments.forEach(c => {
      if (c.showReplies) stateMap.set(c.id_comentario, true);
      if (c.replies) this.getCurrentStateMap(c.replies, stateMap);
    });
    return stateMap;
  }

  private processComments(comments: any[], stateMap?: Map<number, boolean>): any[] {

    stateMap ??= this.getCurrentStateMap(this.commentsSubject.getValue());

    return comments.map(comment => {
      const processedComment = {
        ...comment,
        nombre_completo: comment.user?.full_name,
        imagen_perfil: comment.user?.imagen_perfil,
        username: comment.user?.username,
        email: comment.user?.email,
        id_usuario: comment.user?.id_usuario,
        showReplies: stateMap?.get(comment.id_comentario) || false
      };

      if (comment.replies && comment.replies.length > 0) {
        processedComment.replies = this.processComments(comment.replies, stateMap);
      } else {
        processedComment.replies = [];
      }

      return processedComment;
    });
  }

  getComments(
    idBlog: number,
    forcedState?: Map<number, boolean>
  ): Observable<ResponseWrapper<CommentPageable>> {
    return this.http
      .get<ResponseWrapper<CommentPageable>>(
        `${this.URL_API}/api/comments/blog/${idBlog}`
      )
      .pipe(
        map(response => {
          const content = response?.data?.content;
          if (content) {
            const processedComments = this.processComments(content, forcedState);
            this.commentsSubject.next(processedComments);
          }
          return response;
        })
      );
  }
  publicarComentario(idBlog: number, payload: any): Observable<any> {
    return this.http.post(`${this.URL_API}/api/comments/blog/${idBlog}`, payload)
      .pipe(
        map(response => {
          const currentComments = this.commentsSubject.getValue();
          const stateMap = this.getCurrentStateMap(currentComments);
          if (payload.parent_comentario_id) {
            stateMap.set(payload.parent_comentario_id, true);
          }
          this.getComments(idBlog, stateMap).subscribe();
          return response;
        }))
  }

  editarComentario(idBlog: number, idComment: number, payload: any): Observable<any> {
    return this.http.put<any>(`${this.URL_API}/api/comments/${idComment}`, payload).pipe(
      map(response => {
        const stateMap = this.getCurrentStateMap(this.commentsSubject.getValue());
        this.getComments(idBlog, stateMap).subscribe();
        return response;
      }))
  }

  eliminarComentario(idBlog: number, idComment: number): Observable<any> {
    return this.http.delete<any>(`${this.URL_API}/api/comments/${idComment}`).pipe(
      map(response => {
        const stateMap = this.getCurrentStateMap(this.commentsSubject.getValue());
        this.getComments(idBlog, stateMap).subscribe();
        return response;
      }))
  }
}
