import { Component, ElementRef, HostListener, OnInit, ViewChild } from '@angular/core';
import { HotToastService } from '@ngneat/hot-toast';
import { BlogService } from 'src/app/core/service/blog.service';
import { ModalBlogService } from 'src/app/core/service/modal-blog.service';
import { BaseModalDialogComponent } from '../base-modal-dialog/base-modal-dialog.component';

@Component({
  selector: 'app-modal-blog',
  templateUrl: './modal-blog.component.html'
})
export class ModalBlogComponent extends BaseModalDialogComponent implements OnInit {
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
  @ViewChild('editDialog') protected editDialog!: ElementRef<HTMLDialogElement>;
  @ViewChild('deleteDialog') protected deleteDialog!: ElementRef<HTMLDialogElement>;

  idBlog!: number;
  titulo!: string;

  constructor(
    private readonly toast: HotToastService,
    private readonly modalBlogService: ModalBlogService,
    private readonly blogService: BlogService
  ) {
    super();
  }

  ngOnInit(): void {
    this.modalBlogService.dialogEvent.subscribe((data: any) => {
      this.idBlog = data.blog.id_blog;
      this.titulo = data.blog.titulo;

      if (data.type === 'edit') {
        this.initializeEditDialog(data.blog);
      } else if (data.type === 'delete') {
        this.showDialog('delete');
      }
    });
  }

  private initializeEditDialog(blog: any): void {
    this.originalTitle = blog.titulo;
    this.editingTitle = blog.titulo;
    this.originalBlogContent = this.formatContent(blog.contenido_blog);
    this.editingBlogContent = this.formatContent(blog.contenido_blog);
    this.originalBriefDescription = this.formatContent(blog.breve_descripcion);
    this.editingBriefDescription = this.formatContent(blog.breve_descripcion);
    this.originalState = blog.publicado ? 'Publicado' : 'Borrador';
    this.selectedState = this.originalState;
    this.isModified = false;
    this.showDialog('edit');

    setTimeout(() => {
      this.blogTextarea.nativeElement.focus();
    }, 20);
  }

  onInputChange(): void {
    this.isModified =
      this.editingTitle !== this.originalTitle ||
      this.editingBlogContent !== this.originalBlogContent ||
      this.editingBriefDescription !== this.originalBriefDescription ||
      this.selectedState !== this.originalState;
  }

  confirmEdit(): void {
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

    this.isLoading = true;

    this.blogService.editarBlog(this.idBlog, updatedData).subscribe({
      next: () => {
        this.toast.success('Se editó el blog correctamente', {
          duration: 5000,
          position: 'bottom-right',
          dismissible: true,
          icon: '✅'
        });
        this.hideDialog('edit');
      },
      error: () => {
        this.toast.error('Ups! Ocurrió un error al editar el blog', {
          position: 'bottom-right',
          dismissible: true,
          icon: '❌'
        });
        this.hideDialog('edit');
      },
      complete: () => {
        this.isLoading = false;
      }
    });
  }

  confirmDelete(): void {
    this.isLoading = true;

    this.blogService.eliminarBlog(this.idBlog).subscribe({
      next: () => {
        this.toast.success('Se eliminó el blog correctamente', {
          duration: 5000,
          position: 'bottom-right',
          dismissible: true,
          icon: '✅'
        });
        this.isModified = false;
        this.hideDialog('delete');
      },
      error: () => {
        this.toast.error('Ups! Ocurrió un error al eliminar el blog', {
          position: 'bottom-right',
          dismissible: true,
          icon: '❌'
        });
        this.hideDialog('delete');
      },
      complete: () => {
        this.isLoading = false;
      }
    });
  }

  toggleDropdown(): void {
    this.dropdownOpen = !this.dropdownOpen;
    const dropdown = document.getElementById('dropdown');

    if (this.dropdownOpen) {
      dropdown?.classList.remove('hidden');
      setTimeout(() => {
        dropdown?.classList.remove('opacity-0');
      }, 20);
    } else {
      this.closeDropdown();
    }
  }

  closeDropdown(): void {
    this.dropdownOpen = false;
    const dropdown = document.getElementById('dropdown');
    dropdown?.classList.add('opacity-0');
    setTimeout(() => {
      dropdown?.classList.add('hidden');
    }, 500);
  }

  @HostListener('document:click', ['$event'])
  onDocumentClick(event: MouseEvent): void {
    const target = event.target as HTMLElement;
    const dropdown = document.getElementById('dropdown');
    const button = target.closest('button');

    if (!dropdown?.contains(target) && button?.getAttribute('aria-haspopup') !== 'listbox') {
      this.closeDropdown();
    }
  }

  selectState(state: string): void {
    this.selectedState = state;
    this.onInputChange();
    this.closeDropdown();
  }

  private formatContent(content: string): string {
    if (!content) {
      return '';
    }

    let processed = content.replace(/\\+/g, '\\');
    processed = processed.replace(/\\n/g, '\n');
    processed = processed.replace(/\\/g, '');

    return processed;
  }
}
