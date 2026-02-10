import { Component, EventEmitter, HostListener, Input, Output } from '@angular/core';
import { trigger, state, style, animate, transition } from '@angular/animations';
import { ActivatedRoute } from '@angular/router';
import { AuthService } from 'src/app/core/service/auth.service';
import { ComentarioService } from 'src/app/core/service/comentario.service';
import { ModalCommentService } from 'src/app/core/service/modal-comment.service';
import { CommentResponse } from 'src/app/core/models/comment.model';

@Component({
  selector: 'app-comment',
  templateUrl: './comment.component.html',
  styleUrls: ['./comment.component.css']
})
export class CommentComponent {
  @Input() comment!: CommentResponse;
  @Input() isValid: any;
  @Input() openCommentId: number | null = null;
  @Output() toggleMenu = new EventEmitter<number>();
  @Input() idCurso: any;
  @Input() idProfesor: any;
  @Input() emailUser!: string;
  @Input() idBlog!: number;

  showMenu: boolean = false;
  isAvailable: boolean = false;
  textInput: string = '';
  showReplyForm: { [key: number]: boolean } = {};
  userDetails !: any;
  slugBlog !: string;

  constructor(private authService: AuthService, private modalCommentService: ModalCommentService, private comentarioService: ComentarioService, private activateRoute: ActivatedRoute) { }

  ngOnInit() {
    this.userDetails = this.authService.currentUser();
    this.getReplies(this.comment);
    this.slugBlog = this.activateRoute.snapshot.params['slug'];
  }

  getReplies(comment: any): any[] {
    return comment.replies || [];
  }

  toggleReplies(comment: any) {
    comment.showReplies = !comment.showReplies;
  }

  ngOnChanges() {
    this.showMenu = this.openCommentId === this.comment.id_comentario;
  }

  toggleCommentMenu() {
    this.toggleMenu.emit(this.comment.id_comentario);
  }

  @HostListener('document:click', ['$event'])
  onDocumentClick(event: MouseEvent) {
    const clickedInside = (event.target as HTMLElement).closest('.c-controls');
    if (!clickedInside) {
      this.showMenu = false;
    }
  }

  editComment(comment: any) {
    this.modalCommentService.openDialog(comment, 'edit');
  }

  deleteComment(comment: any) {
    this.modalCommentService.openDialog(comment, 'delete');
  }

  onInput(event: Event): void {
    const input = (event.target as HTMLTextAreaElement).value;
    this.isAvailable = input.trim().length > 0;
  }

  onKeydown(event: KeyboardEvent): void {
    if (event.key === 'Enter') {
      event.preventDefault();
      if (this.isAvailable) {
        this.sendMessage();
      }
    }
  }

  sendMessage(): void {
    const cleanedText = this.cleanText(this.textInput);
    if (cleanedText) {
      this.postComment(cleanedText);
    }
    this.textInput = '';
    this.isAvailable = false;
  }

  cancelMessage(): void {
    this.textInput = '';
    this.isAvailable = false;
    this.showReplyForm[this.comment.id_comentario] = false;
  }

  cleanText(text: string): string {
    return text.trim().replace(/\s+/g, ' ');
  }

  replyComment(comment: any): void {
    this.showReplyForm[comment.id_comentario] = true;
    this.showMenu = false;
  }

  postComment(message: string) {
    const user = this.authService.currentUser();
    if (!user) {
      return;
    } else {
      const payload = {
        comentario: message,
        parent_comentario_id: this.comment.id_comentario,
        reply_to: this.comment.nombre_completo
      };
      this.comentarioService.publicarComentario(this.idBlog, payload).subscribe(
        response => {
          this.modalCommentService.openDialogNotification(response, 'success');
          this.showReplyForm[this.comment.id_comentario] = false;
        },
        error => {
          console.error('Error al enviar comentario:', error);
          this.modalCommentService.openDialogNotification(error, 'error');
        }
      );
    }
  }

}
