import { Component, ElementRef, inject } from '@angular/core';
import { Storage, deleteObject, getDownloadURL, ref, uploadBytes, uploadBytesResumable } from '@angular/fire/storage';
import { FormBuilder, FormControl, Validators } from '@angular/forms';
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

  // Agregar variables de estado
  public isPublishing: boolean = false;
  public isSavingDraft: boolean = false;

  // Declara una variable para el contador de toasts
  toastCounter: number = 0;

  emailUser !: string;
  idUser !: string;
  usernameUser !: string;

  counter: number = 1; // Declaración de la variable counter

  constructor(
    private menuStateService: MenuStateService,
    private alertService: AlertService,
    private formBuilder: FormBuilder,
    private blogService: BlogService,
    private authService: AuthService
  ) { }

  ngOnInit() {
    this.menuStateService.setActiveMenuItem('account-accordion'); // Ajusta esto según el ID del menú activo

    this.authService.userDetails$.subscribe(userDetails => {
      if (userDetails) {
        this.emailUser = userDetails.email;
        this.idUser = userDetails.id_usuario;
        this.usernameUser = userDetails.username;
      } else {
        // Manejar el caso en el que userDetails es null
        // console.error("userDetails es null");
        console.log("Usuario no encontrado")
      }
    });
  }

  // Lógica para agregar tags
  addTag(event: any) {
    event.preventDefault(); // Evitar la acción predeterminada del formulario (recargar la página)
    const inputValue = (event.target as HTMLInputElement).value.trim();
    if (inputValue && this.tags.length < this.tagsLimit) {
      this.tags.push({ nombre: inputValue });
      (event.target as HTMLInputElement).value = ''; // Limpiar el input
    }
    // Deshabilitar el input si se alcanza el límite de tags
    if (this.tags.length >= this.tagsLimit) {
      (event.target as HTMLInputElement).disabled = true;
      (event.target as HTMLInputElement).value = ''; // Limpiar el input
    }
  }

  // Lógica para eliminar tags
  removeTag(index: number) {
    this.tags.splice(index, 1);
    // Habilitar el input al eliminar un tag
    if (this.tags.length < this.tagsLimit) {
      const inputElement = document.getElementById('af-submit-project-url') as HTMLInputElement;
      inputElement.disabled = false;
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
    'blogTitle': ['', [Validators.required]],
    'shortDescription': ['', [Validators.required]],
    'shortDescriptionImage': ['', [Validators.required]],
    'contentBlog': ['', [Validators.required]],
  });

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
      breve_descripcion: breveDescripcion,
      img_banner: bannerUrl,
      img_portada: imagePortada,
      descripcion_img_portada: breveDescripcionImgPortada,
      contenido_blog: contenidoDelBlog,
      publicado: isPublish,
      userIDResponse: {
        id_usuario: parseInt(this.idUser, 10)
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
      },
      (error) => {
        if (error.status === 0) {
          const toast = {
            id_toast: this.toastCounter--,
            message: 'No hay conexión con el servidor',
            duration: 5000,
            type: 'danger',
            status_code: 0,
            userResponse: null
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
