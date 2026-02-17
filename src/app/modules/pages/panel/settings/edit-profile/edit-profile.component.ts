import { Component, OnInit } from '@angular/core';
import { AbstractControl, FormBuilder, FormControl, FormGroup, ValidationErrors, Validators } from '@angular/forms';
import { AlertService } from 'src/app/core/service/alert.service';
import { MenuStateService } from 'src/app/core/service/menu-state.service';
import { UserProfileService } from 'src/app/core/service/user-profile.service';
import { UserPerfilService } from 'src/app/core/service/user-perfil.service';
import { UserPerfilData } from 'src/app/core/models/user-perfil.model';
import { HotToastService } from '@ngneat/hot-toast';

@Component({
  selector: 'app-edit-profile',
  templateUrl: './edit-profile.component.html'
})
export class EditProfileComponent implements OnInit {
  imageURL!: string | null;
  selectedImageURL: string | null = null;
  isProfilePhotoChanged: boolean = false;
  fileSelected: File | null = null;
  showAlert: boolean = false;
  formEditProfile!: FormGroup;

  maxCharacters: number = 200;
  remainingCharacters: number = 0;
  remainingCharactersText: string = `Queda ${this.maxCharacters} caracteres`; // Definir la propiedad remainingCharactersText

  originalProfileData!: UserPerfilData;

  photoUserBD: string = '';
  uploadPhotoProgress: boolean = false;
  uploadProfileProgress: boolean = false;

  public hasLoaded: boolean = false;

  emailUser!: string;
  usernameUser!: string;

  constructor(
    private readonly menuStateService: MenuStateService,
    private readonly alertService: AlertService,
    private readonly formBuilder: FormBuilder,
    private readonly userProfileService: UserProfileService,
    private readonly userPerfilService: UserPerfilService,
    private readonly toast: HotToastService
  ) {}

  ngOnInit() {
    this.menuStateService.setActiveMenuItem('projects-accordion'); // Ajusta esto según el ID del menú activo.
    this.hasLoaded = this.userProfileService.isProfileImageLoaded;

    this.formEditProfile = this.formBuilder.group({
      nombre_completo: ['', [Validators.required, this.customNameValidator]],
      username: ['', [Validators.required, this.usernameValidator]],
      email: [''],
      descripcion: [''],
      linkedin: ['', [this.linkedinValidator]],
      telegram: ['', [this.telegramValidator]],
      youtube: ['', [this.youtubeValidator]],
      instagram: ['', [this.instagramValidator]],
      facebook: ['', [this.facebookValidator]]
    });

    this.getPerfil();
  }

  getPerfil() {
    this.userPerfilService.getPerfil().subscribe({
      next: (response: UserPerfilData) => {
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
      error: () => {}
    });
  }

  // Función para seleccionar una imagen
  selectImage(fileInput: HTMLInputElement): void {
    fileInput.click();
  }

  onImageSelect(fileInput: HTMLInputElement): void {
    const image = fileInput.files?.item(0);

    if (image) {
      const allowedTypes = ['image/jpeg', 'image/png', 'image/webp', 'image/avif', 'image/jpg', 'image/svg+xml'];
      if (allowedTypes.includes(image.type)) {
        if (image.size < 2000000) {
          this.fileSelected = image;
          const reader = new FileReader();
          reader.readAsDataURL(image);
          reader.onload = () => {
            this.selectedImageURL = reader.result as string;
            this.imageURL = this.selectedImageURL;
            this.isProfilePhotoChanged = true;
          };
        } else {
          this.showAlert = true;
          this.alertService.setMessage('Tamaño de imagen mayor a 2MB');
          fileInput.value = ''; // Reset to allow re-selection
        }
      } else {
        this.showAlert = true;
        this.alertService.setMessage('Solo se permiten archivos PNG, JPG, WebP, AVIF y SVG');
        fileInput.value = ''; // Reset to allow re-selection
      }
    } else {
      // If user cancels selection (no file), we revert to the DB photo or stay as is
      // Request says: "si elige una vuelve a dar a elegir foto y lo cierra la ventana deberia quedarse como null"
      // and "si quiere mandar no puede andar vacia"
      this.fileSelected = null;
      this.selectedImageURL = null;
      this.imageURL = this.photoUserBD;
      this.isProfilePhotoChanged = false;
    }

    // Crucially, reset the input value so selecting the same file triggers 'change' again
    fileInput.value = '';
  }

  updatePhoto(): void {
    if (!this.fileSelected) {
      return;
    }
    this.uploadPhotoProgress = true;

    this.userPerfilService.updateProfileImage(this.fileSelected).subscribe({
      next: (response) => {
        this.alertService.sendToast(response);
        const newImageUrl = response.data.imagen_perfil;
        this.imageURL = newImageUrl;
        this.photoUserBD = newImageUrl;
        this.fileSelected = null;
        this.selectedImageURL = null;
        this.isProfilePhotoChanged = false;

        // Actualizar Info de perfil globalmente
        this.userProfileService.changeProfileInfo(this.imageURL || '', this.emailUser, this.usernameUser);

        this.toast.success(response.message, {
          duration: response.duration,
          position: 'top-center'
        });

        setTimeout(() => {
          this.uploadPhotoProgress = false;
        }, response.duration);
      },
      error: (error) => {
        this.toast.error(error.error.message, {
          duration: error.error.duration,
          position: 'top-center'
        });
        setTimeout(() => {
          this.uploadPhotoProgress = false;
        }, error.error?.duration || 5000);
      }
    });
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
    const regex = /^(https?:\/\/)?([\w-]+\.)?linkedin\.com\/(?:\w+\/)?[\w+&@#/%=~|!:,.;-]*[\w+&@#/%=~|-]$/i;
    return regex.test(value) ? null : { invalidUrl: true };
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
    const regex = /^(https?:\/\/)?(www\.)?instagram\.com\/(\w{1,30})\/?$/i;
    return regex.test(value) ? null : { invalidUrl: true };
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
      text = text.slice(0, this.maxCharacters);
      textarea.value = text;
    }

    this.updateRemainingCharacters(text);
  }

  updateRemainingCharacters(text: string) {
    this.remainingCharacters = this.maxCharacters - text.length;
    const remainingText = this.remainingCharacters === 1 ? 'caracter' : 'caracteres';
    this.remainingCharactersText = `Queda ${this.remainingCharacters} ${remainingText}`;
  }

  isFormChanged(): boolean {
    if (!this.originalProfileData) {
      return false;
    }

    const currentValues = this.formEditProfile.getRawValue();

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

  saveProfile(): void {
    if (!this.originalProfileData) {
      return;
    }

    const currentValues = this.formEditProfile.getRawValue();
    const updatePayload: Partial<UserPerfilData> = {};

    // Campos permitidos para actualización según el usuario
    const fieldsToTrack: (keyof UserPerfilData)[] = [
      'username',
      'descripcion',
      'linkedin',
      'telegram',
      'instagram',
      'facebook',
      'youtube'
    ];

    fieldsToTrack.forEach((field) => {
      const currentValue = currentValues[field as string] || null;
      const originalValue = this.originalProfileData[field] || null;

      if (currentValue !== originalValue) {
        (updatePayload as any)[field] = currentValue;
      }
    });

    if (Object.keys(updatePayload).length === 0) {
      return;
    }

    this.uploadProfileProgress = true;

    this.userPerfilService.updatePerfil(updatePayload).subscribe({
      next: (response) => {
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
      error: (error) => {
        this.alertService.sendToast(error.error);
        setTimeout(() => {
          this.uploadProfileProgress = false;
        }, error.error.duration);
      }
    });
  }

  onLoad() {
    this.hasLoaded = true;
    this.userProfileService.setProfileImageLoaded(true);
  }
}
