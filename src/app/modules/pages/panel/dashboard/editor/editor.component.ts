import { Component, ElementRef, HostListener, inject } from '@angular/core';
import { Storage, deleteObject, getDownloadURL, ref, uploadBytes, uploadBytesResumable } from '@angular/fire/storage';
import { AbstractControl, FormBuilder, FormControl, ValidationErrors, Validators } from '@angular/forms';
import { UserAddBlog } from 'src/app/core/models/user-add-blog.model';
import { AlertService } from 'src/app/core/service/alert.service';
import { AuthService } from 'src/app/core/service/auth.service';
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
export class EditorComponent {

  // Variables para la imagen
  imageURL!: string | null;
  nameImage !: string;
  fileSelected !: File;

  // Crear una lista para almacenar los nombres de archivo
  fileList: File[] = [];

  stringURL: string[] = [];

  showAlert: boolean = false;

  // Variables para el banner
  imageURLBanner!: string | null;
  fileSelectedBanner !: File;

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

  emailUser !: string;
  idUser !: string;
  usernameUser !: string;

  counter: number = 1; // Declaración de la variable counter

  messageAlert !: string;

  constructor(
    private menuStateService: MenuStateService,
    private alertService: AlertService,
    private formBuilder: FormBuilder,
    private blogService: BlogService,
    private authService: AuthService
  ) { }

  ngOnInit() {
    this.menuStateService.setActiveMenuItem('account-accordion'); // Ajusta esto según el ID del menú activo

    // this.authService.userDetails$.subscribe(userDetails => {
    //   if (userDetails) {
    //     this.emailUser = userDetails.email;
    //     this.idUser = userDetails.id_usuario;
    //     this.usernameUser = userDetails.username;
    //   } else {
    //     // Manejar el caso en el que userDetails es null
    //     // console.error("userDetails es null");
    //     console.log("Usuario no encontrado")
    //   }
    // });

    this.obtenerTags(); // Asegurarse de obtener los tags al inicializar
  }

  private obtenerTags() {
    this.blogService.obtenerTags().subscribe(
      response => {
        console.log("Tags:", response);
        // La API devuelve un objeto con un campo 'data' que es el arreglo de tags
        if (response && response.data) {
          this.tagsBaseData = response.data.map((tag: any) => ({
            id: tag.id,
            nombre: tag.name // Mapeamos 'name' de la API a 'nombre' usado en el componente
          }));
        } else {
          this.tagsBaseData = [];
        }
        this.filteredTags = [...this.tagsBaseData];
      },
      error => {
        console.error("Error al obtener tags:", error);
        if (error.status === 404) {
          this.messageAlert = error.error.message;
        }
      }
    );
  }

  toggleDropdown() {
    this.obtenerTags();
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
    console.log('Input value:', inputValue);
    this.filteredTags = this.tagsBaseData.filter(tag => tag && tag.nombre && tag.nombre.toLowerCase().includes(inputValue));
    console.log('Filtered tags:', this.filteredTags);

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

  handleInputBlur(event: any) {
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
    if (this.tags.length < this.tagsLimit && !this.tags.some(t => t.nombre === tag.nombre)) {
      this.tags.push({ nombre: tag.nombre });
      this.closeDropdown();
    }
  }

  // Lógica para subir archivos
  private readonly _storage = inject(Storage);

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
    const allowedTypes = ['image/jpeg', 'image/png', 'image/webp', 'image/avif'];

    if (allowedTypes.includes(image.type)) {
      if (image.size <= 2000000) {
        this.fileSelected = image;
        this.nameImage = image.name;

        // Configuración del FileReader
        const reader = new FileReader();

        // Evento onload para manejar el resultado de la lectura
        reader.onload = () => {
          // Asignar el resultado a imageURL
          this.imageURL = reader.result as string;
        };

        // Iniciar la lectura del archivo como una URL de datos (data URL)
        reader.readAsDataURL(image);
      } else {
        this.showAlert = true;
        this.alertService.setMessage('Tamaño de imagen mayor a 2MB');
      }
    } else {
      this.showAlert = true;
      this.alertService.setMessage('Solo se permiten archivos PNG, JPG, WebP y AVIF');
    }
  }

  selectImage(fileInput: HTMLInputElement): void {
    fileInput.click();
  }

  onImageSelect(fileInput: HTMLInputElement): void {

    const image = fileInput.files?.item(0);

    if (image) {
      const allowedTypes = ['image/jpeg', 'image/png', 'image/webp', 'image/avif'];

      if (allowedTypes.includes(image.type)) {
        if (image.size <= 2000000) {
          this.fileSelectedBanner = image;
          // Resto del código para cargar la imagen y configurar Cropper
          const reader = new FileReader();
          reader.readAsDataURL(image);
          reader.onload = () => {
            this.imageURLBanner = reader.result as string;
          }
        } else {
          this.showAlert = true;
          this.alertService.setMessage('Tamaño de imagen mayor a 2MB');
        }
      } else {
        this.showAlert = true;
        this.alertService.setMessage('Solo se permiten archivos PNG, JPG, WebP y AVIF');
      }
    } else {
      this.imageURLBanner = null;
      this.showAlert = true;
      this.alertService.setMessage('No se seleccionó ninguna imagen');
    }
  }

  formAddBlog = this.formBuilder.group({
    'blogTitle': ['', [Validators.required, this.customBlogTitleValidator]],
    'shortDescription': ['', [Validators.required, this.customShortDescriptionValidator]],
    'shortDescriptionImage': ['', [Validators.required, this.customShortDescriptionImageValidator]],
    'contentBlog': ['', [Validators.required, this.customContentBlogValidator]],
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
  // Función para subir archivos y obtener las URL
  async uploadFilesAndGetURLs(fileList: File[], path: string, pathTitle: string): Promise<string[]> {
    const uploadPromises: Promise<string>[] = [];

    fileList.forEach(file => {
      const filePath = `archivos/user/${path}/blogs/${pathTitle}/${file.name}`;
      const fileRef = ref(this._storage, filePath);
      const uploadFile = uploadBytesResumable(fileRef, file);
      const promise = new Promise<string>((resolve, reject) => {
        uploadFile.on('state_changed',
          (snapshot) => {
            const progress = (snapshot.bytesTransferred / snapshot.totalBytes) * 100;
            console.log('Upload is ' + progress.toFixed(2) + '% done');
          },
          (error) => {
            console.error("Error al cargar el archivo: ", error);
            reject(error);
          },
          async () => {
            const url = await getDownloadURL(fileRef);
            resolve(url);
          });
      });
      uploadPromises.push(promise);
    });

    try {
      return await Promise.all(uploadPromises);
    } catch (error) {
      console.error("Error al obtener las URL: ", error);
      throw error;
    }
  }

  // Lógica para publicar el blog
  async publishBlog(): Promise<void> {
    try {
      // Cambiar el estado del botón y deshabilitarlo
      this.isPublishing = true;

      const filePathBanner = this.fileSelectedBanner;
      const fileImage = this.fileSelected;
      this.fileList.push(filePathBanner);
      this.fileList.push(fileImage);
      const username = this.usernameUser;
      const blogTitle = (this.formAddBlog.value.blogTitle || '').split(' ')[0].toLowerCase().trim() + '-' + (this.counter++);

      // Subir archivos solo si no hay errores al publicar el blog
      const stringURL = await this.uploadFilesAndGetURLs(this.fileList, username, blogTitle);

      // Llamar a la función getFormData() solo si se han subido las imágenes correctamente
      this.getFormData(true, stringURL);
    } catch (error) {
      console.error("Error al publicar el blog: ", error);
    } finally {
      // Cambiar el estado del botón y habilitarlo nuevamente
      setTimeout(() => {
        this.isPublishing = false;
      }, 5000);
    }
  }

  // Lógica para guardar como borrador el blog
  async saveDraft(): Promise<void> {
    try {
      // Cambiar el estado del botón y deshabilitarlo
      this.isSavingDraft = true;

      const filePathBanner = this.fileSelectedBanner;
      const fileImage = this.fileSelected;
      this.fileList.push(filePathBanner);
      this.fileList.push(fileImage);
      const username = this.usernameUser;
      const blogTitle = (this.formAddBlog.value.blogTitle || '').split(' ')[0].toLowerCase().trim() + '-' + (this.counter++);

      // Subir archivos solo si no hay errores al guardar el borrador
      const stringURL = await this.uploadFilesAndGetURLs(this.fileList, username, blogTitle);

      // Llamar a la función getFormData() solo si se han subido las imágenes correctamente
      this.getFormData(false, stringURL);
    } catch (error) {
      console.error("Error al guardar el borrador del blog: ", error);
    } finally {
      // Cambiar el estado del botón y habilitarlo nuevamente
      setTimeout(() => {
        this.isSavingDraft = false;
      }, 5000);
    }
  }

  // Función para obtener los datos del formulario y realizar verificaciones
  getFormData(isPublish: boolean, stringURL: string[]): void {
    // Obtener los valores del formulario y realizar verificaciones de nulabilidad
    const blogTitle = this.formAddBlog.value.blogTitle || '';
    const breveDescripcion = this.formAddBlog.value.shortDescription || '';
    const breveDescripcionImgPortada = this.formAddBlog.value.shortDescriptionImage || '';
    const contenidoDelBlog = this.formAddBlog.value.contentBlog || '';

    // Obtener los valores de la URL y realizar verificaciones de nulabilidad
    const bannerUrl = stringURL[0] || '';
    const imagePortada = stringURL[1] || '';

    // Creación de un objeto de usuario con los datos del blog
    const blog: UserAddBlog = {
      titulo: blogTitle,
      breveDescripcion: breveDescripcion,
      imgBanner: bannerUrl,
      imgPortada: imagePortada,
      descripcionImgPortada: breveDescripcionImgPortada,
      contenidoBlog: contenidoDelBlog,
      publicado: isPublish,
      userIDResponse: {
        idUsuario: parseInt(this.idUser, 10)
      },
      tags: this.tags
    };

    // Llamar al servicio para agregar el blog solo si se han subido las imágenes correctamente
    this.blogService.addBlog(blog).subscribe(
      (response) => {
        this.alertService.sendToast(response);
        // Realizar acciones adicionales si es necesario
        this.formAddBlog.reset();
        this.imageURL = null;
        this.imageURLBanner = null;
        this.fileList = [];
        this.stringURL = [];
        this.tags = [];
        this.obtenerTags();
      },
      (error) => {
        if (error.status === 0) {
          const toast = {
            idToast: this.toastCounter--,
            message: 'No hay conexión con el servidor',
            duration: 5000,
            type: 'danger',
            statusCode: 0,
            user_response: null
          }

          this.alertService.sendToast(toast);
          // Si hay un error en el servicio, eliminar las imágenes subidas a Firebase Storage
          this.deleteUploadedFiles(stringURL);
          this.fileList = [];
          this.stringURL = [];

        } else {
          this.alertService.sendToast(error.error); // Enviar el toast de error
          // Si hay un error en el servicio, eliminar las imágenes subidas a Firebase Storage
          this.deleteUploadedFiles(stringURL);
          this.fileList = [];
          this.stringURL = [];
        }
      }
    );
  }

  // Función para eliminar los archivos subidos a Firebase Storage en caso de error en el servicio
  async deleteUploadedFiles(stringURL: string[]): Promise<void> {
    try {
      const deletionPromises: Promise<void>[] = [];
      stringURL.forEach(url => {
        const fileRef = ref(this._storage, url);
        const promise = deleteObject(fileRef);
        deletionPromises.push(promise);
      });
      await Promise.all(deletionPromises);
      console.log("Archivos eliminados correctamente");
    } catch (error) {
      console.error("Error al eliminar archivos: ", error);
    }
  }

}
