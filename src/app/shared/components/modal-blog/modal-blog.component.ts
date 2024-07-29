import { Component, ElementRef, HostListener, ViewChild } from '@angular/core';
import { BlogService } from 'src/app/core/service/blog.service';
import { ModalBlogService } from 'src/app/core/service/modal-blog.service';

@Component({
  selector: 'app-modal-blog',
  templateUrl: './modal-blog.component.html',
  styleUrls: ['./modal-blog.component.css']
})
export class ModalBlogComponent {
  editingBlogContent: string = '';
  originalBlogContent: string = '';
  editingBriefDescription: string = '';
  originalBriefDescription: string = '';
  selectedState: string = '';
  originalState: string = '';
  isModified: boolean = false;
  dropdownOpen = false;

  @ViewChild('briefTextarea') briefTextarea!: ElementRef;
  @ViewChild('blogTextarea') blogTextarea!: ElementRef;
  idBlog !: number;

  constructor(private modalBlogService: ModalBlogService, private blogService: BlogService) { }

  ngOnInit(): void {
    this.modalBlogService.dialogEvent.subscribe((data: any) => {
      console.log("Data: ", data);

      this.idBlog = data.blog.id_blog;

      if (data.type === 'edit') {
        this.originalBlogContent = data.blog.contenido_blog;
        this.editingBlogContent = data.blog.contenido_blog;
        this.originalBriefDescription = data.blog.breve_descripcion;
        this.editingBriefDescription = data.blog.breve_descripcion;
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
    this.isModified = this.editingBlogContent !== this.originalBlogContent ||
      this.editingBriefDescription !== this.originalBriefDescription ||
      this.selectedState !== this.originalState;
  }

  confirmEdit() {
    const updatedData = {
      id_blog: this.idBlog,
      breve_descripcion: this.editingBriefDescription,
      contenido_blog: this.editingBlogContent,
      publicado: this.selectedState === 'Publicado'
    };
    console.log("Updated data: ", updatedData);

    this.blogService.editarBlog(updatedData).subscribe(
      response => {
        this.modalBlogService.openDialogNotification(response, 'success');
        this.hideDialog('edit');
      },
      error => {
        this.modalBlogService.openDialogNotification(error, 'error');
        this.hideDialog('edit');
      }
    );
  }

  confirmDelete() {
    // Logic to delete the comment
    this.blogService.eliminarBlog(this.idBlog).subscribe(
      response => {
        this.modalBlogService.openDialogNotification(response, 'success');
        this.hideDialog('delete');
      },
      error => {
        this.modalBlogService.openDialogNotification(error, 'error');
        this.hideDialog('delete');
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

}
