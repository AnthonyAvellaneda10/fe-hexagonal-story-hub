import { Component, OnInit } from '@angular/core';
import { Title } from '@angular/platform-browser';
import { ActivatedRoute } from '@angular/router';
import { AlertService } from 'src/app/core/service/alert.service';
import { UserProfileService } from 'src/app/core/service/user-profile.service';
import { PublicProfileBlog, PublicProfileUser } from 'src/app/core/models/public-profile.model';
import { Page } from 'src/app/core/models/page.model';

@Component({
  selector: 'app-user',
  templateUrl: './user.component.html',
  styleUrls: ['./user.component.css']
})
export class UserComponent implements OnInit {

  user !: PublicProfileUser;
  blogs !: PublicProfileBlog[];
  pagination !: Page<PublicProfileBlog>;
  showLoader: boolean = false;
  showError: boolean = false;
  public hasLoaded: boolean = false;

  username !: string;

  constructor(
    private readonly title: Title,
    private readonly userProfileService: UserProfileService,
    private readonly alertService: AlertService,
    private readonly route: ActivatedRoute
  ) {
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
    this.mostrarIndicadorDeCarga();

    this.userProfileService.obtenerPerfilDelUsuario(username).subscribe({
      next: (response) => {
        this.user = response.data.user;
        this.blogs = response.data.blogs.content;
        this.pagination = response.data.blogs;

        this.title.setTitle(this.user.full_name + " | Story Hub");
      },
      error: (error) => {
        if (error.status === 0) {
          this.alertService.setMessageError("Servidor no encontrado");
          this.title.setTitle("Servidor no encontrado | Story Hub");
        } else {
          this.alertService.setMessageError(error.error.message);
          this.title.setTitle(error.error.message + " | Story Hub");
        }

        this.showError = true;
      },
      complete: () => {
        this.hasLoaded = true;
        this.ocultarIndicadorDeCarga();
      }
    });
  }

  onLoad() {
    this.hasLoaded = true;
  }
}
