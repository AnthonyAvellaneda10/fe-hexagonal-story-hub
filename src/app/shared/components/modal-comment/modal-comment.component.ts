import { Component, ElementRef, Input, ViewChild } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { AuthService } from 'src/app/core/service/auth.service';
import { ComentarioService } from 'src/app/core/service/comentario.service';
import { ModalCommentService } from 'src/app/core/service/modal-comment.service';

@Component({
  selector: 'app-modal-comment',
  templateUrl: './modal-comment.component.html',
  styleUrls: ['./modal-comment.component.css']
})
export class ModalCommentComponent {
  editingCommentText: string = '';
  originalCommentText: string = '';
  isModified: boolean = false;
  @ViewChild('editTextarea') editTextarea!: ElementRef;
  idCurso !: number;
  idProfesor !: number;
  isValid!: boolean;
  idComentario !: number;
  emailUser !: string;
  idUser !: string;

  userDetails !: any;
  @Input() idBlog !: number;

  slugBlog !: string;

  constructor(private activateRoute: ActivatedRoute, private router: Router, private authService: AuthService, private modalCommentService: ModalCommentService, private comentarioService: ComentarioService) { }

  ngOnInit(): void {
    this.modalCommentService.dialogEvent.subscribe((data: any) => {
      
      // Obtener el id del comentario a editar o eliminar
      this.idComentario = data.comment.id_comentario;

      if (data.type === 'edit') {
        this.originalCommentText = data.comment.comentario;
        this.editingCommentText = data.comment.comentario;
        this.isModified = false;
        this.showDialog('edit');
        setTimeout(() => {
          this.editTextarea.nativeElement.focus();
        }, 20); // Delay to ensure the dialog is visible
      } else if (data.type === 'delete') {
        this.showDialog('delete');
      }
    });

    this.authService.userDetails$.subscribe(userDetails => {
      if (userDetails) {
        this.userDetails = userDetails;
        this.emailUser = userDetails.email;
        this.idUser = userDetails.id_usuario;
      } else {
        // Manejar el caso en el que userDetails es null
        // console.error("userDetails es null");
        this.userDetails = null;
      }
    });
    
    this.slugBlog = this.activateRoute.snapshot.params['slug'];
  }

  private desencriptarId(encryptedId: string): string {
    try {
      return atob(encryptedId);
    } catch (e) {
      console.error("Error desencriptando ID", e);
      throw e; // Relanzar el error para que sea manejado donde se llama la función
    }
  }

  showDialog(dialogType: string) {
    let dialog: HTMLElement | null = document.getElementById(`dialog-${dialogType}`);
    dialog?.classList.remove('hidden');
    document.body.classList.add('overflow-hidden');
    setTimeout(() => {
      dialog?.classList.remove('opacity-0');
    }, 20);
  }

  hideDialog(dialogType: string) {
    let dialog: HTMLElement | null = document.getElementById(`dialog-${dialogType}`);
    dialog?.classList.add('opacity-0');
    document.body.classList.remove('overflow-hidden');
    setTimeout(() => {
      dialog?.classList.add('hidden');
    }, 500);
  }

  onInputChange(event: any) {
    this.isModified = this.editingCommentText !== this.originalCommentText;
  }

  confirmEdit() {
    if (this.userDetails === null) {
      return;
    } else {
      const payload = {
        id_comentario: this.idComentario,
        comentario: this.editingCommentText,
        id_blog: this.idBlog,
        slug: this.slugBlog
      };
      this.comentarioService.editarComentario(payload).subscribe(
        response => {
          this.modalCommentService.openDialogNotification(response, 'success');
          this.hideDialog('edit');
        },
        error => {
          this.modalCommentService.openDialogNotification(error, 'error');
          console.error('Error al enviar comentario:', error);
        }
      );
    }
  }

  confirmDelete() {
    // Logic to delete the comment
    if (this.userDetails === null) {
      return;
    } else {
      const payload = {
        id_comentario: this.idComentario,
        id_blog: this.idBlog,
        slug: this.slugBlog
      };
      this.comentarioService.eliminarComentario(payload).subscribe(
        response => {
          this.modalCommentService.openDialogNotification(response, 'success');
          this.hideDialog('delete');
        },
        error => {
          this.modalCommentService.openDialogNotification(error, 'error');
          console.error('Error al enviar comentario:', error);
        }
      );
    }
  }

}
