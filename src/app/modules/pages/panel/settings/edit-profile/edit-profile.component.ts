import { Component, inject } from '@angular/core';
import { Storage, deleteObject, getDownloadURL, ref, uploadBytesResumable } from '@angular/fire/storage';
import { AbstractControl, FormBuilder, FormControl, FormGroup, ValidationErrors, Validators } from '@angular/forms';
import { UploadPhotoUser } from 'src/app/core/models/upload-photo-user.model';
import { AlertService } from 'src/app/core/service/alert.service';
import { AuthService } from 'src/app/core/service/auth.service';
import { MenuStateService } from 'src/app/core/service/menu-state.service';
import { UserProfileService } from 'src/app/core/service/user-profile.service';
import { UserPerfilService } from 'src/app/core/service/user-perfil.service';
import { UserPerfilData } from 'src/app/core/models/user-perfil.model';

@Component({
  selector: 'app-edit-profile',
  templateUrl: './edit-profile.component.html',
  styleUrls: ['./edit-profile.component.css']
})
export class EditProfileComponent {

  imageURL!: string | null;
  isProfilePhotoChanged: boolean = true;
  fileSelected !: File;
  showAlert: boolean = false;
  formEditProfile !: FormGroup;

  maxCharacters: number = 200;
  remainingCharacters: number = 0;
  remainingCharactersText: string = `Queda ${this.maxCharacters} caracteres`; // Definir la propiedad remainingCharactersText

  originalProfileData !: UserPerfilData;

  photoUserBD: string = '';
  uploadPhotoProgress: boolean = false;
  uploadProfileProgress: boolean = false;

  public hasLoaded: boolean = false;

  emailUser !: string;
  usernameUser !: string;

  constructor(
    private menuStateService: MenuStateService,
    private alertService: AlertService,
    private formBuilder: FormBuilder,
    private userProfileService: UserProfileService,
    private userPerfilService: UserPerfilService,
    private authService: AuthService) { }

  ngOnInit() {
    this.menuStateService.setActiveMenuItem('projects-accordion'); // Ajusta esto según el ID del menú activo.
    this.hasLoaded = this.userProfileService.isProfileImageLoaded;

    this.formEditProfile = this.formBuilder.group({
      'nombre_completo': ['', [Validators.required, this.customNameValidator]],
      'username': ['', [Validators.required, this.usernameValidator]],
      'email': [''],
      'descripcion': [''],
      'linkedin': ['', [this.linkedinValidator]],
      'telegram': ['', [this.telegramValidator]],
      'youtube': ['', [this.youtubeValidator]],
      'instagram': ['', [this.instagramValidator]],
      'facebook': ['', [this.facebookValidator]],
    });

    // this.authService.userDetails$.subscribe(userDetails => {
    //   if (userDetails) {
    //     // Obtener los detalles del usuario del almacenamiento local
    //     const userDetailsString = localStorage.getItem('userDetails');
    //     if (userDetailsString !== null) {
    //       // Parsear los detalles del usuario como un objeto JSON
    //       const userDetails = JSON.parse(userDetailsString);
    //       // console.log("userDetails:", userDetails);
    //       this.emailUser = userDetails.email;
    //       this.usernameUser = userDetails.username;
    //     }

    //   } else {
    //     // Manejar el caso en el que userDetails es null
    //     // console.error("userDetails es null");
    //     console.log("Usuario no encontrado")
    //   }
    // });

    this.getPerfil();
  }

  getPerfil() {
    this.userPerfilService.getPerfil().subscribe(
      (response: UserPerfilData) => {
        console.log("Perfil recuperado:", response);

        // Actualizar el formulario con los datos recibidos
        // Mapeamos full_name a nombre_completo en el formulario
        this.formEditProfile.patchValue({
          nombre_completo: response.full_name,
          username: response.username,
          email: response.email,
          descripcion: response.descripcion,
          linkedin: response.linkedin,
          telegram: response.telegram,
          youtube: response.youtube,
          instagram: response.instagram,
          facebook: response.facebook
        });

        // Guardar copia de los valores originales para detectar cambios
        this.originalProfileData = { ...response };

        this.imageURL = response.imagen_perfil;
        this.photoUserBD = response.imagen_perfil;
        this.emailUser = response.email;
        this.usernameUser = response.username;

        // Actualizar Info de perfil globalmente
        this.userProfileService.changeProfileInfo(this.photoUserBD, this.emailUser, this.usernameUser);

        // Deshabilitar campos según solicitud del usuario
        this.formEditProfile.get('email')?.disable();
        this.formEditProfile.get('nombre_completo')?.disable();

        if (response.descripcion) {
          this.updateRemainingCharacters(response.descripcion);
        }
      },
      (error) => {
        console.error("Error al recuperar perfil:", error);
      }
    );
  }


  // Función para seleccionar una imagen
  selectImage(fileInput: HTMLInputElement): void {
    fileInput.click();
  }

  onImageSelect(fileInput: HTMLInputElement): void {
    const image = fileInput.files?.item(0);
    if (image) {
      const allowedTypes = ['image/jpeg', 'image/png', 'image/webp', 'image/avif'];
      if (allowedTypes.includes(image.type)) {
        if (image.size < 2000000) {
          this.fileSelected = image;
          // Resto del código para cargar la imagen y configurar Cropper
          const reader = new FileReader();
          reader.readAsDataURL(image);
          reader.onload = () => {
            this.imageURL = reader.result as string;
            this.isProfilePhotoChanged = false;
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
      this.imageURL = null;
      this.isProfilePhotoChanged = true;
      this.showAlert = true;
      this.alertService.setMessage('No se seleccionó ninguna imagen');

    }
  }

  updatePhoto(): void {
    const filePath = `archivos/${this.fileSelected.name}`;
    this.isProfilePhotoChanged = true;
    this.uploadFile();
  }


  customNameValidator(control: AbstractControl): ValidationErrors | null {
    const value = control.value;

    if (!value) {
      return { required: true };
    }

    // Verificar si el nombre contiene caracteres no permitidos
    if (!/^[a-zA-ZÀ-ÿ\s]+$/.test(value)) {
      return { invalidCharacters: true };
    }

    // Validar la longitud del nombre
    if (value.length <= 5) {
      return { length: 'short' };
    }

    if (value.length > 50) {
      return { length: 'long' };
    }

    return null; // Nombre válido
  }

  usernameValidator(control: AbstractControl): ValidationErrors | null {
    const value = control.value;

    if (!value) {
      return { required: true };
    }

    // Verificar si el username contiene caracteres no permitidos
    if (!/^[a-z0-9áéíóúüñ]+$/.test(value)) {
      return { invalidCharacters: true };
    }

    if (value.length > 20) {
      return { length: 'long' };
    }

    return null; // Username válido
  }

  linkedinValidator(control: AbstractControl): ValidationErrors | null {
    const value = control.value;

    if (!value || value.trim() === '') {
      return null; // No es necesario validar si está vacío
    }

    // Verificar si es una URL de LinkedIn válida
    if (!/^(https?:\/\/)?([\w-]+\.)?linkedin\.com\/(?:\w+\/)?[-a-zA-Z0-9+&@#\/%=~_|!:,.;]*[-a-zA-Z0-9+&@#\/%=~_|]/i.test(value)) {
      return { invalidUrl: true };
    }

    return null; // LinkedIn URL válida
  }

  facebookValidator(control: AbstractControl): ValidationErrors | null {
    const value = control.value;

    if (!value || value.trim() === '') {
      return null; // No es necesario validar si está vacío
    }

    // Verificar si es una URL de Facebook válida
    if (!/^(https?:\/\/)?(www\.)?facebook\.com\/.*/i.test(value)) {
      return { invalidUrl: true };
    }

    return null; // URL de Facebook válida
  }

  // Validador de URL de Instagram
  instagramValidator(control: AbstractControl): ValidationErrors | null {
    const value = control.value;

    if (!value || value.trim() === '') {
      return null; // No es necesario validar si está vacío
    }

    // Verificar si es una URL de Instagram válida
    if (!/^(https?:\/\/)?(www\.)?instagram\.com\/([a-zA-Z0-9_]){1,30}$/i.test(value)) {
      return { invalidUrl: true };
    }

    return null; // Instagram URL válida
  }

  telegramValidator(control: AbstractControl): ValidationErrors | null {
    const value = control.value;

    if (!value || value.trim() === '') {
      return null; // No es necesario validar si está vacío
    }

    // Verificar si es una URL de Telegram válida
    if (!/^(https?:\/\/)?(t\.me|telegram\.me)\/[\w\-.]+\/?$/i.test(value)) {
      return { invalidUrl: true };
    }

    return null; // URL de Telegram válida
  }

  youtubeValidator(control: AbstractControl): ValidationErrors | null {
    const value = control.value;

    if (!value || value.trim() === '') {
      return null; // No es necesario validar si está vacío
    }

    // Verificar si es una URL de YouTube válida
    if (!/^(https?:\/\/)?(www\.)?(youtube\.com\/(channel\/|user\/|c\/)?[\w\-.]+|youtu\.be\/[\w\-.]+)$/i.test(value)) {
      return { invalidUrl: true };
    }

    return null; // URL de YouTube válida
  }

  get nombre_completo() {
    return this.formEditProfile.get('nombre_completo') as FormControl;
  }

  get username() {
    return this.formEditProfile.get('username') as FormControl;
  }

  get email() {
    return this.formEditProfile.get('email') as FormControl;
  }

  get descripcion() {
    return this.formEditProfile.get('descripcion') as FormControl;
  }

  get linkedin() {
    return this.formEditProfile.get('linkedin') as FormControl;
  }

  get telegram() {
    return this.formEditProfile.get('telegram') as FormControl;
  }

  get youtube() {
    return this.formEditProfile.get('youtube') as FormControl;
  }

  get instagram() {
    return this.formEditProfile.get('instagram') as FormControl;
  }

  get facebook() {
    return this.formEditProfile.get('facebook') as FormControl;
  }

  onInput(event: Event) {
    const textarea = event.target as HTMLTextAreaElement;
    let text = textarea.value;

    if (text.length > this.maxCharacters) {
      text = text.substr(0, this.maxCharacters);
      textarea.value = text;
    }

    this.updateRemainingCharacters(text);
  }

  updateRemainingCharacters(text: string) {
    this.remainingCharacters = this.maxCharacters - text.length;
    const remainingText = this.remainingCharacters === 1 ? 'caracter' : 'caracteres';
    this.remainingCharactersText = `Queda ${this.remainingCharacters} ${remainingText}`;
  }

  // Lógica para subir archivos
  private readonly _storage = inject(Storage);

  async uploadFileAndGetURL(file: File, path: string): Promise<string> {
    const filePath = `archivos/user/${path}/photos/${file.name}`;
    const fileRef = ref(this._storage, filePath);
    const uploadFile = uploadBytesResumable(fileRef, file);

    return new Promise<string>((resolve, reject) => {
      uploadFile.on('state_changed',
        (snapshot) => {
          const progress = (snapshot.bytesTransferred / snapshot.totalBytes) * 100;
          console.log('Upload is ' + progress.toFixed(2) + '% done');
        },
        (error) => {
          console.error("Error al cargar el archivo: ", error);
          reject(error);
        },
        () => {
          getDownloadURL(fileRef)
            .then((url) => {
              resolve(url);
            })
            .catch((error) => {
              console.error("Error al obtener la URL de descarga: ", error);
              reject(error instanceof Error ? error : new Error(String(error)));
            });
        }
      );
    });
  }

  async uploadFile(): Promise<void> {
    try {
      const filePath = this.fileSelected;
      const username = this.usernameUser;

      const url = await this.uploadFileAndGetURL(filePath, username);
      this.savePhoto(url);
      // Aquí puedes guardar la URL en la variable 'url' o hacer lo que necesites con ella
    } catch (error) {
      console.error("Error al cambiar la foto del usuario: ", error);
    }
  }

  savePhoto(url: string): void {

    this.uploadPhotoProgress = true;

    const uploadPhoto: UploadPhotoUser = {
      email: this.emailUser,
      imagen_perfil: url

    };

    this.userProfileService.actualizarFotoDePerfil(uploadPhoto).subscribe(
      (response) => {
        this.imageURL = url;
        this.alertService.sendToast(response);
        this.userProfileService.changeProfileInfo(this.imageURL, this.emailUser, this.usernameUser);

        setTimeout(() => {
          this.uploadPhotoProgress = false;
        }, response.duration);
      },
      (error) => {
        this.imageURL = this.photoUserBD;

        this.alertService.sendToast(error.error);

        this.deleteUploadedFile(url);
        setTimeout(() => {
          this.uploadPhotoProgress = false;
        }, error.error.duration);
      }
    )
  }

  isFormChanged(): boolean {
    if (!this.originalProfileData) return false;

    const currentValues = this.formEditProfile.getRawValue(); // Usa getRawValue para incluir controles deshabilitados si es necesario, o usa los valores normales

    // Comparamos los campos editables
    const hasChanges =
      currentValues.username !== this.originalProfileData.username ||
      (currentValues.descripcion || null) !== (this.originalProfileData.descripcion || null) ||
      (currentValues.linkedin || null) !== (this.originalProfileData.linkedin || null) ||
      (currentValues.telegram || null) !== (this.originalProfileData.telegram || null) ||
      (currentValues.youtube || null) !== (this.originalProfileData.youtube || null) ||
      (currentValues.instagram || null) !== (this.originalProfileData.instagram || null) ||
      (currentValues.facebook || null) !== (this.originalProfileData.facebook || null);

    return hasChanges;
  }

  async deleteUploadedFile(url: string): Promise<void> {
    try {
      const fileRef = ref(this._storage, url);
      await deleteObject(fileRef);
      console.log("Archivo eliminado correctamente");
    } catch (error) {
      console.error("Error al eliminar el archivo: ", error);
    }
  }

  saveProfile(): void {
    if (!this.originalProfileData) return;

    const currentValues = this.formEditProfile.getRawValue();
    const updatePayload: Partial<UserPerfilData> = {};

    // Campos permitidos para actualización según el usuario
    const fieldsToTrack: (keyof UserPerfilData)[] = [
      'username', 'descripcion', 'linkedin', 'telegram',
      'instagram', 'facebook', 'youtube'
    ];

    fieldsToTrack.forEach(field => {
      const currentValue = currentValues[field as string] || null;
      const originalValue = this.originalProfileData[field] || null;

      if (currentValue !== originalValue) {
        (updatePayload as any)[field] = currentValue;
      }
    });

    if (Object.keys(updatePayload).length === 0) {
      console.log("No hay cambios para guardar");
      return;
    }

    this.uploadProfileProgress = true;

    this.userPerfilService.updatePerfil(updatePayload).subscribe(
      (response) => {
        this.alertService.sendToast(response);

        // Actualizar datos originales después de guardado exitoso
        this.originalProfileData = {
          ...this.originalProfileData,
          ...updatePayload
        };

        setTimeout(() => {
          this.uploadProfileProgress = false;
        }, response.duration);
      },
      (error) => {
        this.alertService.sendToast(error.error);
        setTimeout(() => {
          this.uploadProfileProgress = false;
        }, error.error.duration);
      }
    )
  }

  onLoad() {
    this.hasLoaded = true;
    this.userProfileService.setProfileImageLoaded(true);
  }
}
