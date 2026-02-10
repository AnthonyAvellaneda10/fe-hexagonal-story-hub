import { Component, HostListener, Input, effect } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { AuthService } from 'src/app/core/service/auth.service';
import { BlogService } from 'src/app/core/service/blog.service';
import { ComentarioService } from 'src/app/core/service/comentario.service';
import { ModalCommentService } from 'src/app/core/service/modal-comment.service';
import { CommentResponse } from 'src/app/core/models/comment.model';

@Component({
  selector: 'app-posts',
  templateUrl: './posts.component.html',
  styleUrls: ['./posts.component.css']
})
export class PostsComponent {
  isAvailable: boolean[] = [];
  isAvailableBox: boolean = false;
  textInput: string[] = [];
  comentarios: CommentResponse[] = [];
  count !: number;
  openCommentId: number | null = null;
  showReplyForm: { [key: number]: boolean } = {};

  @Input() idBlog !: number;

  idCurso !: number;
  idProfesor !: number;
  isValid!: boolean;

  emailUser !: string;
  idUser !: string;

  userDetails !: any;
  slugBlog !: string;

  loader: boolean = false;

  constructor(
    private activateRoute: ActivatedRoute,
    private router: Router,
    private authService: AuthService,
    private blogService: BlogService,
    private comentarioService: ComentarioService,
    private modalCommentService: ModalCommentService) {

    effect(() => {
      const user = this.authService.currentUser();
      if (user) {
        this.userDetails = user;
        this.emailUser = user.email;
        this.idUser = user.id_usuario.toString();
      } else {
        this.userDetails = null;
        this.emailUser = '';
        this.idUser = '';
      }
    });

  }

  ngOnInit(): void {
    this.comentarioService.comments$.subscribe(comments => {
      this.processComments(comments);
    });

    this.getCommentsProfesor();
    this.slugBlog = this.activateRoute.snapshot.params['slug'];
  }

  getCommentsProfesor() {
    this.loader = true;
    this.comentarioService.getComments(this.idBlog).subscribe({
      next: (response) => {
        this.loader = false;
      },
      error: (error) => {
        console.error('Error al obtener los comentarios:', error);
        this.loader = false;
      }
    });
  }

  processComments(comments: CommentResponse[]): void {
    // El backend ya envía una estructura de árbol en 'replies'.
    // Usamos el contenido tal cual viene del servicio (ya procesado recursivamente).
    this.comentarios = comments;
    this.count = this.calculateTotalComments(comments);
  }

  calculateTotalComments(comments: CommentResponse[]): number {
    let total = 0;
    comments.forEach(comment => {
      total += 1; // El comentario en sí
      if (comment.replies && comment.replies.length > 0) {
        total += this.calculateTotalComments(comment.replies);
      }
    });
    return total;
  }

  toggleReplies(comment: any) {
    comment.showReplies = !comment.showReplies;
  }

  toggleMenu(commentId: number) {
    this.openCommentId = this.openCommentId === commentId ? null : commentId;
  }

  @HostListener('document:click', ['$event'])
  onDocumentClick(event: MouseEvent) {
    const clickedInside = (event.target as HTMLElement).closest('.c-controls');
    if (!clickedInside) {
      this.openCommentId = null;
    }
  }

  getReplies(comment: any): any[] {
    return comment.replies;
  }

  onInput(event: Event, index: number): void {
    const input = (event.target as HTMLTextAreaElement).value;
    this.textInput[index] = input;
    this.isAvailable[index] = input.trim().length > 0;
  }

  onKeydown(event: KeyboardEvent, index: number, parentComment: number | null, replyTo: string | null | undefined): void {
    if (event.key === 'Enter') {
      event.preventDefault();
      if (this.isAvailable[index]) {
        this.sendMessage(index, parentComment, replyTo);
      }
    }
  }

  sendMessage(index: number, parentComment: number | null, replyTo: string | null | undefined): void {
    const cleanedText = this.cleanText(this.textInput[index]);
    if (cleanedText) {
      this.postComment(cleanedText, parentComment, replyTo);
    }
    this.textInput[index] = '';
    this.isAvailable[index] = false;
    this.showReplyForm[index] = false;
  }

  cancelMessage(index: number): void {
    this.textInput[index] = '';
    this.isAvailable[index] = false;
    this.showReplyForm[index] = false;
  }

  cleanText(text: string): string {
    return text.trim().replace(/\s+/g, ' ');
  }

  replyComment(comment: any): void {
    this.showReplyForm[comment.id_comentario] = true;
    this.openCommentId = null;
  }

  encriptarId(id: string): string {
    return btoa(id);
  }

  editComment(comment: any) {
    this.modalCommentService.openDialog(comment, 'edit');
  }

  deleteComment(comment: any) {
    this.modalCommentService.openDialog(comment, 'delete');
  }

  postComment(message: string, parentComment: number | null, replyTo: string | null | undefined) {
    const user = this.authService.currentUser();
    if (!user) {
      this.router.navigate(['/login']);
      return;
    } else {
      const payload: any = {
        comentario: message
      };

      if (parentComment !== null) {
        payload.parent_comentario_id = parentComment;
        payload.reply_to = replyTo;
      }

      this.comentarioService.publicarComentario(this.idBlog, payload).subscribe(
        response => {
          this.modalCommentService.openDialogNotification(response, 'success');
          if (parentComment !== null) {
            this.showReplyForm[parentComment] = false;
          }
        },
        error => {
          console.error('Error al enviar comentario:', error);
          this.modalCommentService.openDialogNotification(error, 'error');
        }
      );
    }
  }

}
