import { Component } from '@angular/core';
import { Title } from '@angular/platform-browser';
import { ActivatedRoute } from '@angular/router';
import { UserProfile } from 'src/app/core/models/user-profile.model';
import { AlertService } from 'src/app/core/service/alert.service';
import { UserProfileService } from 'src/app/core/service/user-profile.service';

@Component({
  selector: 'app-user',
  templateUrl: './user.component.html',
  styleUrls: ['./user.component.css']
})
export class UserComponent {

  userProfile !: UserProfile;
  showLoader: boolean = false;
  showError: boolean = false;
  public hasLoaded: boolean = false;

  username !: string;

  constructor( private title: Title, private userProfileService: UserProfileService, private alertService: AlertService, private route: ActivatedRoute ) {
    this.route.params.subscribe(params => {
      const idFromParams = params['username']; // Obtiene el parámetro como cadena
      if (typeof idFromParams === 'string' && idFromParams) {
        if (!isNaN(Number(idFromParams))) {
          // Redirige si el parámetro es un número
          this.alertService.setMessageError('Se esperaba un texto, no un número');
          this.title.setTitle('Blog no encontrado | Story Hub');
          this.showError = true;
        } else {
          // Asigna el id y llama a obtenerInfoUser si el parámetro es una cadena
          this.username = idFromParams;
          this.obtenerBlogsDelUsuario(this.username);
        }
      } else {
        // Redirige si el parámetro no es una cadena que se pueda convertir a un número
        this.alertService.setMessageError('El blog no existe');
        this.showError = true;
      }
    });
  }

  private mostrarIndicadorDeCarga() {
    this.showLoader = true;
  }

  private ocultarIndicadorDeCarga() {
    this.showLoader = false;
  }

  ngOnInit(): void {
    // Agregar clases de Tailwind CSS al body
    document.body.classList.add('relative', 'min-h-screen', 'pb-60', 'select-none');
  }

  obtenerBlogsDelUsuario(username: string): void {

    // Se muestra el loader
    this.mostrarIndicadorDeCarga();

    this.userProfileService.obtenerPerfilDelUsuario(username).subscribe(
      (response) => {
        this.userProfile = response;
        this.title.setTitle(this.userProfile.nombre_completo + " | Story Hub");
        // Se oculta el loader
        this.ocultarIndicadorDeCarga();
      },
      (error) => {
        if (error.status === 0) {
          this.alertService.setMessageError("Servidor no encontrado");
          this.title.setTitle("Servidor no encontrado | Story Hub");
        } else {
          this.alertService.setMessageError(error.error.message);
          this.title.setTitle(error.error.message + " | Story Hub");
        }
        // Se muestra el error
        this.showError = true;
        // Se oculta el loader
        this.ocultarIndicadorDeCarga();
      }
    );
  }

  onLoad() {
    setTimeout(() => {
      this.hasLoaded = true;
    }, 650);
  }

}
