import { Component, ElementRef, HostListener, OnInit } from '@angular/core';
import { AbstractControl, FormBuilder, FormControl, ValidationErrors, Validators } from '@angular/forms';
import { BlogCreateRequest } from 'src/app/core/models/blog-create-request.model';
import { AlertService } from 'src/app/core/service/alert.service';
import { BlogService } from 'src/app/core/service/blog.service';
import { MenuStateService } from 'src/app/core/service/menu-state.service';

interface Tag {
  nombre: string;
}

@Component({
  selector: 'app-editor',
  templateUrl: './editor.component.html',
  styleUrls: ['./editor.component.css']
})
export class EditorComponent implements OnInit {
  // Variables para la imagen
  coverURL!: string | null;
  blogHomepage!: string;
  fileSelected!: File;

  // Crear una lista para almacenar los nombres de archivo
  fileList: File[] = [];

  stringURL: string[] = [];

  showAlert: boolean = false;

  // Variables para el banner
  imageURLBanner!: string | null;
  fileSelectedBanner!: File;

  fileInput: ElementRef<HTMLInputElement> | null = null;

  // Variables para los tags
  tags: Tag[] = [];
  tagsLimit: number = 5;

  tagsBaseData: any[] = [];
  filteredTags: any[] = [];

  // Agregar variables de estado
  public isPublishing: boolean = false;
  public isSavingDraft: boolean = false;
  dropdownOpen = false;

  // Declara una variable para el contador de toasts
  toastCounter: number = 0;

  emailUser!: string;
  idUser!: string;
  usernameUser!: string;

  counter: number = 1; // Declaración de la variable counter

  messageAlert!: string;

  constructor(
    private readonly menuStateService: MenuStateService,
    private readonly alertService: AlertService,
    private readonly formBuilder: FormBuilder,
    private readonly blogService: BlogService
  ) {}

  ngOnInit() {
    this.menuStateService.setActiveMenuItem('account-accordion');

    this.obtenerTags(); // Asegurarse de obtener los tags al inicializar
  }

  private obtenerTags() {
    this.blogService.obtenerTags().subscribe({
      next: (response) => {
        if (response?.data) {
          this.tagsBaseData = response.data.map((tag: any) => ({
            id: tag.id,
            nombre: tag.name
          }));
        } else {
          this.tagsBaseData = [];
        }
        this.filteredTags = [...this.tagsBaseData];
      },
      error: (error) => {
        if (error.status === 404) {
          this.messageAlert = error.error.message;
        }
      }
    });
  }

  toggleDropdown() {
    this.obtenerTags();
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

  @HostListener('document:click', ['$event'])
  onDocumentClick(event: MouseEvent) {
    const target = event.target as HTMLElement;
    const dropdown = document.getElementById('dropdown');
    const button = target.closest('button');
    if (!dropdown?.contains(target) && button?.getAttribute('aria-haspopup') !== 'listbox') {
      this.closeDropdown();
    }
  }

  filterTags(event: any) {
    const inputValue = (event.target as HTMLInputElement).value.toLowerCase().trim();
    this.filteredTags = this.tagsBaseData.filter((tag) => tag?.nombre.toLowerCase().includes(inputValue));
    if (this.filteredTags.length > 0 || inputValue !== '') {
      this.openDropdown();
    } else {
      this.closeDropdown();
    }
  }

  openDropdown() {
    this.dropdownOpen = true;
    const dropdown = document.getElementById('dropdown');
    if (dropdown) {
      dropdown.classList.remove('hidden');
      setTimeout(() => {
        dropdown.classList.remove('opacity-0');
      }, 20);
    }
  }

  closeDropdown() {
    this.dropdownOpen = false;
    const dropdown = document.getElementById('dropdown');
    if (dropdown) {
      dropdown.classList.add('opacity-0');
      setTimeout(() => {
        dropdown.classList.add('hidden');
      }, 500);
    }
  }

  addTag(event: any) {
    event.preventDefault();
    const inputValue = (event.target as HTMLInputElement).value.trim();
    if (inputValue && this.tags.length < this.tagsLimit) {
      this.tags.push({ nombre: inputValue });
      (event.target as HTMLInputElement).value = '';
      this.closeDropdown();
    }
    if (this.tags.length >= this.tagsLimit) {
      (event.target as HTMLInputElement).disabled = true;
      (event.target as HTMLInputElement).value = '';
    }
  }

  handleInputBlur(_event: any) {
    setTimeout(() => {
      if (!this.dropdownOpen) {
        this.closeDropdown();
      }
    }, 200);
  }

  removeTag(index: number) {
    this.tags.splice(index, 1);
    if (this.tags.length < this.tagsLimit) {
      const inputElement = document.getElementById('af-submit-project-url') as HTMLInputElement;
      inputElement.disabled = false;
    }
  }

  selectTag(tag: any) {
    if (this.tags.length < this.tagsLimit && !this.tags.some((t) => t.nombre === tag.nombre)) {
      this.tags.push({ nombre: tag.nombre });
      this.closeDropdown();
    }
  }

  // Lógica para subir archivos

  onFileSelected(event: any) {
    const archivoSeleccionado: File = event.target.files[0];
    // Reiniciar el valor del input de archivo
    event.target.value = null;

    // Verificar si el archivo seleccionado es el mismo que el anterior
    if (archivoSeleccionado === this.fileSelected) {
      // Si es el mismo archivo, muestra la alerta nuevamente
      this.checkFileSize(this.fileSelected);
    } else {
      // Si es un archivo diferente, procesa normalmente
      this.uploadFile(archivoSeleccionado);
    }
  }

  async uploadFile(file: File): Promise<void> {
    const image = file;

    if (image) {
      this.checkFileSize(image);
    }
  }

  checkFileSize(image: File): void {
    const allowedTypes = ['image/jpeg', 'image/png', 'image/webp', 'image/avif', 'image/jpg', 'image/svg+xml'];

    if (allowedTypes.includes(image.type)) {
      if (image.size <= 2000000) {
        this.fileSelected = image;
        this.blogHomepage = this.fileSelected?.name
          .replace(/image|img/gi, '') // eliminar palabras redundantes
          .replace(/\.[^/.]+$/, '') // quitar extensión
          .trim();

        // Configuración del FileReader
        const reader = new FileReader();

        // Evento onload para manejar el resultado de la lectura
        reader.onload = () => {
          // Asignar el resultado a coverURL
          this.coverURL = reader.result as string;
        };

        // Iniciar la lectura del archivo como una URL de datos (data URL)
        reader.readAsDataURL(image);
      } else {
        this.showAlert = true;
        this.alertService.setMessage('Tamaño de imagen mayor a 2MB');
      }
    } else {
      this.showAlert = true;
      this.alertService.setMessage('Solo se permiten archivos PNG, JPG, WebP, AVIF y SVG');
    }
  }

  selectImage(fileInput: HTMLInputElement): void {
    fileInput.click();
  }

  onImageSelect(fileInput: HTMLInputElement): void {
    const image = fileInput.files?.item(0);

    if (image) {
      const allowedTypes = ['image/jpeg', 'image/png', 'image/webp', 'image/avif', 'image/jpg', 'image/svg+xml'];

      if (allowedTypes.includes(image.type)) {
        if (image.size <= 2000000) {
          this.fileSelectedBanner = image;
          // Resto del código para cargar la imagen y configurar Cropper
          const reader = new FileReader();
          reader.readAsDataURL(image);
          reader.onload = () => {
            this.imageURLBanner = reader.result as string;
          };
        } else {
          this.showAlert = true;
          this.alertService.setMessage('Tamaño de imagen mayor a 2MB');
        }
      } else {
        this.showAlert = true;
        this.alertService.setMessage('Solo se permiten archivos PNG, JPG, WebP, AVIF y SVG');
      }
    } else {
      this.imageURLBanner = null;
      this.showAlert = true;
      this.alertService.setMessage('No se seleccionó ninguna imagen');
    }
  }

  formAddBlog = this.formBuilder.group({
    blogTitle: ['', [Validators.required, this.customBlogTitleValidator]],
    shortDescription: ['', [Validators.required, this.customShortDescriptionValidator]],
    shortDescriptionImage: ['', [Validators.required, this.customShortDescriptionImageValidator]],
    contentBlog: ['', [Validators.required, this.customContentBlogValidator]]
  });

  customBlogTitleValidator(control: AbstractControl): ValidationErrors | null {
    const value = control.value;

    if (!value) {
      return { required: true };
    }

    // Verificar si el titulo del blog contiene caracteres no permitidos
    if (!/^[a-zA-ZÀ-ÿ\s,.\-'’:]+$/.test(value)) {
      return { invalidCharacters: true };
    }

    if (value.length > 200) {
      return { length: 'long' };
    }

    return null; // Nombre válido
  }

  customShortDescriptionValidator(control: AbstractControl): ValidationErrors | null {
    const value = control.value;

    if (!value) {
      return { required: true };
    }

    // Verificar si el titulo del blog contiene caracteres no permitidos
    if (!/^[a-zA-ZÀ-ÿ\s,.\-'’:]+$/.test(value)) {
      return { invalidCharacters: true };
    }

    if (value.length > 350) {
      return { length: 'long' };
    }

    return null; // Nombre válido
  }

  customShortDescriptionImageValidator(control: AbstractControl): ValidationErrors | null {
    const value = control.value;

    if (!value) {
      return { required: true };
    }

    // Verificar si el titulo del blog contiene caracteres no permitidos
    if (!/^[a-zA-ZÀ-ÿ\s,.\-'’:]+$/.test(value)) {
      return { invalidCharacters: true };
    }

    if (value.length > 150) {
      return { length: 'long' };
    }

    return null; // Nombre válido
  }

  customContentBlogValidator(control: AbstractControl): ValidationErrors | null {
    const value = control.value;

    if (!value) {
      return { required: true };
    }

    if (value.length > 3000) {
      return { length: 'long' };
    }

    return null; // Nombre válido
  }

  get blogTitle() {
    return this.formAddBlog.get('blogTitle') as FormControl;
  }

  get shortDescription() {
    return this.formAddBlog.get('shortDescription') as FormControl;
  }

  get shortDescriptionImage() {
    return this.formAddBlog.get('shortDescriptionImage') as FormControl;
  }

  get contentBlog() {
    return this.formAddBlog.get('contentBlog') as FormControl;
  }

  // Lógica para publicar el blog
  async publishBlog(): Promise<void> {
    this.submitBlog(true);
  }

  // Lógica para guardar como borrador el blog
  async saveDraft(): Promise<void> {
    this.submitBlog(false);
  }

  private submitBlog(isPublish: boolean): void {
    if (this.formAddBlog.invalid) {
      this.formAddBlog.markAllAsTouched();
      this.alertService.setMessage('Por favor, completa todos los campos requeridos.');
      this.showAlert = true;
      return;
    }

    this.isPublishing = isPublish;
    this.isSavingDraft = !isPublish;

    const blogData: BlogCreateRequest = {
      titulo: this.formAddBlog.value.blogTitle || '',
      breveDescripcion: this.formAddBlog.value.shortDescription || '',
      contenidoBlog: this.formAddBlog.value.contentBlog || '',
      tags: this.tags.map((tag) => tag.nombre),
      publicado: isPublish,
      descripcionImgPortada: this.formAddBlog.value.shortDescriptionImage || ''
    };

    // Crear el FormData
    const formData = new FormData();

    // Crear el Blob para el objeto blog (JSON)
    const blogBlob = new Blob([JSON.stringify(blogData)], {
      type: 'application/json'
    });

    // Añadir el blog al FormData. Algunos backends de Spring Boot necesitan un nombre
    // interno para reconocer el Content-Type application/json correctamente.
    formData.append('blog', blogBlob, 'blog');

    // Añadir las imágenes si existen
    if (this.fileSelectedBanner) {
      formData.append('img_banner', this.fileSelectedBanner);
    }

    if (this.fileSelected) {
      formData.append('img_portada', this.fileSelected);
    }

    this.blogService.createBlog(formData).subscribe({
      next: (response) => {
        this.alertService.sendToast(response);
        this.resetForm();
      },
      error: (error) => {
        console.error('Error al crear el blog:', error);
        this.handleSubmissionError(error);
      },
      complete: () => {
        this.isPublishing = false;
        this.isSavingDraft = false;
      }
    });
  }

  private resetForm(): void {
    this.formAddBlog.reset();
    this.coverURL = null;
    this.imageURLBanner = null;
    this.fileList = [];
    this.stringURL = [];
    this.tags = [];
    this.obtenerTags();
  }

  private handleSubmissionError(error: any): void {
    if (error.status === 0) {
      const toast = {
        idToast: this.toastCounter--,
        message: 'No hay conexión con el servidor',
        duration: 5000,
        type: 'danger',
        statusCode: 0,
        user_response: null
      };
      this.alertService.sendToast(toast);
    } else {
      this.alertService.sendToast(error.error || { message: 'Error al procesar la solicitud' });
    }
    this.isPublishing = false;
    this.isSavingDraft = false;
  }
}
