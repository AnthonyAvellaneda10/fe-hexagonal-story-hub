import { Component, ElementRef, HostListener, ViewChild } from '@angular/core';
import { HotToastService } from '@ngneat/hot-toast';
import { BlogService } from 'src/app/core/service/blog.service';
import { ModalBlogService } from 'src/app/core/service/modal-blog.service';

@Component({
  selector: 'app-modal-blog',
  templateUrl: './modal-blog.component.html',
  styleUrls: ['./modal-blog.component.css']
})
export class ModalBlogComponent {
  editingTitle: string = '';
  originalTitle: string = '';
  editingBlogContent: string = '';
  originalBlogContent: string = '';
  editingBriefDescription: string = '';
  originalBriefDescription: string = '';
  selectedState: string = '';
  originalState: string = '';
  isModified: boolean = false;
  dropdownOpen = false;

  isLoading = false;

  @ViewChild('briefTextarea') briefTextarea!: ElementRef;
  @ViewChild('blogTextarea') blogTextarea!: ElementRef;
  idBlog !: number;
  titulo !: string;

  constructor(private toast: HotToastService, private modalBlogService: ModalBlogService, private blogService: BlogService) { }

  ngOnInit(): void {
    this.modalBlogService.dialogEvent.subscribe((data: any) => {
      console.log("Data: ", data);

      this.idBlog = data.blog.id_blog;
      this.titulo = data.blog.titulo;

      if (data.type === 'edit') {
        // Formatear el contenido antes de mostrarlo
        this.originalTitle = data.blog.titulo;
        this.editingTitle = data.blog.titulo;
        this.originalBlogContent = this.formatContent(data.blog.contenido_blog);
        this.editingBlogContent = this.formatContent(data.blog.contenido_blog);
        this.originalBriefDescription = this.formatContent(data.blog.breve_descripcion);
        this.editingBriefDescription = this.formatContent(data.blog.breve_descripcion);
        this.originalState = data.blog.publicado ? 'Publicado' : 'Borrador';
        this.selectedState = this.originalState;
        this.isModified = false;
        this.showDialog('edit');
        setTimeout(() => {
          this.blogTextarea.nativeElement.focus();
        }, 20); // Delay to ensure the dialog is visible
      } else if (data.type === 'delete') {
        this.showDialog('delete');
      }
    });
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

  onInputChange() {
    this.isModified = this.editingTitle !== this.originalTitle ||
      this.editingBlogContent !== this.originalBlogContent ||
      this.editingBriefDescription !== this.originalBriefDescription ||
      this.selectedState !== this.originalState;
  }

  confirmEdit() {
    const updatedData: any = {};

    if (this.editingTitle !== this.originalTitle) {
      updatedData.titulo = this.editingTitle;
    }
    if (this.editingBriefDescription !== this.originalBriefDescription) {
      updatedData.breve_descripcion = this.editingBriefDescription;
    }
    if (this.editingBlogContent !== this.originalBlogContent) {
      updatedData.contenido_blog = this.editingBlogContent;
    }
    const isPublicado = this.selectedState === 'Publicado';
    const wasPublicado = this.originalState === 'Publicado';
    if (isPublicado !== wasPublicado) {
      updatedData.publicado = isPublicado;
    }

    console.log("Updated data (partial snake_case): ", updatedData);

    this.isLoading = true;

    this.blogService.editarBlog(this.idBlog, updatedData).subscribe(
      response => {
        this.toast.success('Se editó el blog correctamente',
          {
            duration: 5000,
            position: 'bottom-right',
            dismissible: true,
            icon: '✅',
          }
        );
        this.hideDialog('edit');
      },
      error => {
        this.toast.error('Ups! Ocurrió un error al editar el blog',
          {
            position: 'bottom-right',
            dismissible: true,
            icon: '❌',
          }
        );
        this.hideDialog('edit');
      }, () => {
        this.isLoading = false;
      }
    );
  }

  confirmDelete() {
    this.isLoading = true;
    // Logic to delete the comment
    this.blogService.eliminarBlog(this.idBlog).subscribe(
      response => {
        this.toast.success('Se eliminó el blog correctamente',
          {
            duration: 5000,
            position: 'top-right',
            dismissible: true,
            icon: '✅',
          }
        );
        // this.modalBlogService.openDialogNotification(response, 'success');
        this.isModified = false; // Deshabilitar el botón después de éxito
        this.hideDialog('delete');

      },
      error => {
        this.toast.error('Ups! Ocurrió un error al eliminar el blog',
          {
            position: 'top-right',
            dismissible: true,
            icon: '❌',
          }
        );
        // this.modalBlogService.openDialogNotification(error, 'error');
        this.hideDialog('delete');
      }, () => {
        this.isLoading = false;
      }
    );
  }

  toggleDropdown() {
    this.dropdownOpen = !this.dropdownOpen;
    let dropdown = document.getElementById('dropdown');
    if (this.dropdownOpen) {
      dropdown?.classList.remove('hidden');
      setTimeout(() => {
        dropdown?.classList.remove('opacity-0');
      }, 20);
    } else {
      this.closeDropdown();
    }
  }
  closeDropdown() {
    this.dropdownOpen = false;
    let dropdown = document.getElementById('dropdown');
    dropdown?.classList.add('opacity-0');
    setTimeout(() => {
      dropdown?.classList.add('hidden');
    }, 500);
  }

  @HostListener('document:click', ['$event'])
  onDocumentClick(event: MouseEvent) {
    const target = event.target as HTMLElement;
    const dropdown = document.getElementById('dropdown');
    const button = target.closest('button');
    if (!dropdown?.contains(target) && button?.getAttribute('aria-haspopup') !== 'listbox') {
      this.closeDropdown();
    }
  }

  selectState(state: string) {
    this.selectedState = state;
    this.onInputChange();
    this.closeDropdown();
  }

  // Función para formatear el contenido
  private formatContent(content: string): string {
    if (!content) return '';
    // Reemplazar múltiples backslashes con uno solo
    let processed = content.replace(/\\+/g, '\\');
    // Reemplazar \n con saltos de línea reales
    processed = processed.replace(/\\n/g, '\n');
    // Eliminar cualquier backslash restante
    processed = processed.replace(/\\/g, '');
    return processed;
  }

}
