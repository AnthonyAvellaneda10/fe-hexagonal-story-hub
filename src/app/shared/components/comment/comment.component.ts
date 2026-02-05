import { Component, EventEmitter, HostListener, Input, Output } from '@angular/core';
import { ActivatedRoute } from '@angular/router';
import { AuthService } from 'src/app/core/service/auth.service';
import { ComentarioService } from 'src/app/core/service/comentario.service';
import { ModalCommentService } from 'src/app/core/service/modal-comment.service';

@Component({
  selector: 'app-comment',
  templateUrl: './comment.component.html',
  styleUrls: ['./comment.component.css']
})
export class CommentComponent {
  @Input() comment: any;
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
    this.authService.userDetails$.subscribe(userDetails => {
      if (userDetails) {
        this.userDetails = userDetails;
      } else {
        // Manejar el caso en el que userDetails es null
        // console.error("userDetails es null");
        this.userDetails = null;
      }
    });


    this.getReplies(this.comment);

    this.slugBlog = this.activateRoute.snapshot.params['slug'];

    
  }

  getReplies(comment: any): any[] {
    return comment.replies;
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
    // Lo puedes hacer lo que quieras con el comentario editado
    this.modalCommentService.openDialog(comment, 'edit');
  }

  deleteComment(comment: any) {
    // Lo puedes hacer lo que quieras con el comentario eliminado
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
      // Agregar el mensaje del usuario a la lista de mensajes
      this.postComment(cleanedText);
    }
    // Limpiar el área de entrada después de enviar el mensaje
    this.textInput = '';
    this.isAvailable = false;
  }

  cancelMessage(): void {
    this.textInput = '';
    this.isAvailable = false;
  }

  cleanText(text: string): string {
    // Remove leading/trailing spaces and reduce multiple spaces to a single space
    return text.trim().replace(/\s+/g, ' ');
  }

  replyComment(comment: any): void {
    this.showReplyForm[comment.id_comentario] = true;
    this.showMenu = false; // Cerrar el menú de opciones
  }

  postComment(message : any) {
    if (this.userDetails === null) {
      return;
    } else {
      const payload = {
        comentario: message,
        parent_comentario_id: this.comment.id_comentario,
        reply_to: this.comment.nombre_user,
        id_usuario: this.comment.id_usuario,
        id_blog: this.idBlog,
        slug: this.slugBlog
      };
      this.comentarioService.publicarComentario(payload).subscribe(
        response => {
          this.modalCommentService.openDialogNotification(response, 'success');
        },
        error => {
          console.error('Error al enviar comentario:', error);
          this.modalCommentService.openDialogNotification(error, 'error');
        }
      );
    }
  }

}
