import { Component } from '@angular/core';
import { Title } from '@angular/platform-browser';
import { ActivatedRoute, Router } from '@angular/router';
import { DetailBlogBySlug } from 'src/app/core/models/blog-detail-by-slug.model';
import { AlertService } from 'src/app/core/service/alert.service';
import { AuthService } from 'src/app/core/service/auth.service';
import { BlogService } from 'src/app/core/service/blog.service';
import { BodyClassService } from 'src/app/core/service/body-class.service';

@Component({
  selector: 'app-blog',
  templateUrl: './blog.component.html',
  styleUrls: ['./blog.component.css']
})
export class BlogComponent {

  slug !: string;
  detailBlog !: DetailBlogBySlug;
  showLoader: boolean = false;
  showError: boolean = false;
  loaderClasses: string = "relative flex justify-center items-center h-50";

  isOpenModal: boolean = false;

  facebookShareLink!: string;
  twitterShareLink!: string;
  linkedinShareLink!: string;

  message!: string;
  isShowMessage: boolean = false;

  constructor(
    private blogService: BlogService,
    private router: Router,
    private route: ActivatedRoute,
    private alertService: AlertService,
    private title: Title,
    private authService: AuthService,
    private bodyClassService: BodyClassService) {

    this.route.params.subscribe(params => {
      const idFromParams = params['slug']; // Obtiene el parámetro como cadena
      if (typeof idFromParams === 'string' && idFromParams) {
        if (!isNaN(Number(idFromParams))) {
          // Redirige si el parámetro es un número
          this.alertService.setMessageError('Se esperaba un texto, no un número');
          this.title.setTitle('Blog no encontrado | Story Hub');
          this.showError = true;
        } else {
          // Asigna el id y llama a obtenerInfoUser si el parámetro es una cadena
          this.slug = idFromParams;
          this.obtenerDetalleBlog();
        }
      } else {
        // Redirige si el parámetro no es una cadena que se pueda convertir a un número
        this.alertService.setMessageError('El blog no existe');
        this.showError = true;
      }
    });
  }

  ngOnInit(): void {
    // Agregar clases de Tailwind CSS al body
    this.bodyClassService.addClass('relative');
    this.bodyClassService.addClass('min-h-screen');
    this.bodyClassService.addClass('pb-60');
  }

  private mostrarIndicadorDeCarga() {
    this.showLoader = true;
  }

  private ocultarIndicadorDeCarga() {
    this.showLoader = false;
  }

  obtenerDetalleBlog() {
    // Se muestra el loader
    this.mostrarIndicadorDeCarga();

    this.blogService.obtenerDetalleDeBlogPorSlug(this.slug).subscribe(
      response => {
        this.detailBlog = response;
        this.facebookShareLink = `https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(window.location.href)}&quote=${`Lee` + ' ' + encodeURIComponent(this.detailBlog.titulo)}`;
        this.twitterShareLink = `https://twitter.com/intent/tweet?text=${`Lee` + ' ' + encodeURIComponent(`${this.detailBlog.titulo} ${window.location.href}`)}`;
        this.linkedinShareLink = `https://www.linkedin.com/shareArticle?url=${encodeURIComponent(window.location.href)}&title=${`Lee` + ' ' + encodeURIComponent(this.detailBlog.titulo)}`;
        this.title.setTitle(this.detailBlog.titulo + " | Story Hub");
        // Se oculta el loader
        this.ocultarIndicadorDeCarga();
      },
      error => {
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

  darLike(blogId: number): void {

    this.authService.userDetails$.subscribe(userDetails => {
      if (userDetails) {
        console.log("Likeado el blog con ID:", blogId);
      } else {
        // Manejar el caso en el que userDetails es null
        // console.error("userDetails es null");
        this.router.navigate(['/login']);
      }
    });
  }

  openModal() {
    this.isOpenModal = true;
    this.bodyClassService.addClass('overflow-hidden');
  }

  closeModal() {
    this.isOpenModal = false;
    this.bodyClassService.removeClass('overflow-hidden');
  }

  copiarLink() {
    // Obtener la URL actual
    const currentUrl = window.location.href;

    // Copiar la URL al portapapeles
    navigator.clipboard.writeText(currentUrl)
      .then(() => {
        this.message = 'URL copiada al portapapeles ✅';
        this.isShowMessage = true;

        setTimeout(() => {
          this.isShowMessage = false;
        }, 2000)

      })
      .catch(err => {
        this.message = 'Error al copiar la URL al portapapeles ❌';
        this.isShowMessage = true;

        setTimeout(() => {
          this.isShowMessage = false;
        }, 2000)
      });
  }
}
