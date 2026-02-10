import { Component, ElementRef, Input, OnInit, ViewChild } from '@angular/core';
import { ActivatedRoute } from '@angular/router';
import { AuthService } from 'src/app/core/service/auth.service';
import { ComentarioService } from 'src/app/core/service/comentario.service';
import { ModalCommentService } from 'src/app/core/service/modal-comment.service';
import { BaseModalDialogComponent } from '../base-modal-dialog/base-modal-dialog.component';

@Component({
  selector: 'app-modal-comment',
  templateUrl: './modal-comment.component.html'
})
export class ModalCommentComponent extends BaseModalDialogComponent implements OnInit {
  editingCommentText: string = '';
  originalCommentText: string = '';
  isModified: boolean = false;

  @ViewChild('editTextarea') editTextarea!: ElementRef;
  @ViewChild('editDialog') protected editDialog!: ElementRef<HTMLDialogElement>;
  @ViewChild('deleteDialog') protected deleteDialog!: ElementRef<HTMLDialogElement>;

  @Input() idBlog!: number;

  idComentario!: number;
  parentComentarioId: number | null = null;
  replyTo: string | null = null;
  userDetails!: any;
  slugBlog!: string;

  constructor(
    private readonly activateRoute: ActivatedRoute,
    private readonly authService: AuthService,
    private readonly modalCommentService: ModalCommentService,
    private readonly comentarioService: ComentarioService
  ) {
    super();
  }

  ngOnInit(): void {
    this.modalCommentService.dialogEvent.subscribe((data: any) => {
      this.idComentario = data.comment.id_comentario;
      this.parentComentarioId = data.comment.parent_comentario_id || null;
      this.replyTo = data.comment.reply_to || null;

      if (data.type === 'edit') {
        this.initializeEditDialog(data.comment);
      } else if (data.type === 'delete') {
        this.showDialog('delete');
      }
    });

    this.userDetails = this.authService.currentUser();
    this.slugBlog = this.activateRoute.snapshot.params['slug'];
  }

  private initializeEditDialog(comment: any): void {
    this.originalCommentText = comment.comentario;
    this.editingCommentText = comment.comentario;
    this.isModified = false;
    this.showDialog('edit');

    setTimeout(() => {
      this.editTextarea.nativeElement.focus();
    }, 20);
  }

  onInputChange(): void {
    this.isModified = this.editingCommentText !== this.originalCommentText;
  }

  confirmEdit(): void {
    if (!this.userDetails) {
      return;
    }

    const payload: any = {
      comentario: this.editingCommentText
    };

    if (this.parentComentarioId) {
      payload.parent_comentario_id = this.parentComentarioId;
      payload.reply_to = this.replyTo;
    }

    this.comentarioService.editarComentario(this.idBlog, this.idComentario, payload).subscribe({
      next: (response) => {
        this.modalCommentService.openDialogNotification(response, 'success');
        this.hideDialog('edit');
      },
      error: (error) => {
        this.modalCommentService.openDialogNotification(error, 'error');
      }
    });
  }

  confirmDelete(): void {
    if (!this.userDetails) {
      return;
    }

    this.comentarioService.eliminarComentario(this.idBlog, this.idComentario).subscribe({
      next: (response) => {
        this.modalCommentService.openDialogNotification(response, 'success');
        this.hideDialog('delete');
      },
      error: (error) => {
        this.modalCommentService.openDialogNotification(error, 'error');
      }
    });
  }
}
