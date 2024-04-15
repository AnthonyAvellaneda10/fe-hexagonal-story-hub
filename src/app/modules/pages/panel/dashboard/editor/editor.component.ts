import { Component, ElementRef } from '@angular/core';
import { AlertService } from 'src/app/core/service/alert.service';
import { MenuStateService } from 'src/app/core/service/menu-state.service';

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

  showAlert: boolean = false;

  // Variables para el banner
  imageURLBanner!: string | null;
  fileSelectedBanner !: File;

  fileInput: ElementRef<HTMLInputElement> | null = null;

  constructor(
    private menuStateService: MenuStateService,
    private alertService: AlertService) { }

  ngOnInit() {
    this.menuStateService.setActiveMenuItem('account-accordion'); // Ajusta esto según el ID del menú activo
  }


  onFileSelected(event: any) {
    console.log("Entró a onFileSelected", event);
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
          console.log("Mostrar en consola archivoSeleccionado 1: ", this.fileSelected);
          // Resto del código para cargar la imagen y configurar Cropper
          const reader = new FileReader();
          reader.readAsDataURL(image);
          reader.onload = () => {
            this.imageURLBanner = reader.result as string;
          }
        } else {
          console.log("Tamaño de imagen mayor a 2MB");
          this.showAlert = true;
          this.alertService.setMessage('Tamaño de imagen mayor a 2MB');
        }
      } else {
        console.log("Tipo de archivo no válido");
        this.showAlert = true;
        this.alertService.setMessage('Solo se permiten archivos PNG, JPG, WebP y AVIF');
      }
    } else {
      this.imageURLBanner = null;
      this.showAlert = true;
      this.alertService.setMessage('No se seleccionó ninguna imagen');
    }
  }



}
