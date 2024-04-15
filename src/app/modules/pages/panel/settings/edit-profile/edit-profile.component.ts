import { Component } from '@angular/core';
import { AlertService } from 'src/app/core/service/alert.service';
import { MenuStateService } from 'src/app/core/service/menu-state.service';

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

  constructor( private menuStateService: MenuStateService, private alertService: AlertService ) {}

  ngOnInit() {
    this.menuStateService.setActiveMenuItem('projects-accordion'); // Ajusta esto según el ID del menú activo
    console.log("Mostrar en consola this.imageURL: ", this.imageURL);
  }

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
          console.log("Mostrar en consola archivoSeleccionado 1: ", this.fileSelected);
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
    console.log("Obteniendo el nombre del archivo filePath.name: ", filePath);
  }
  

}
