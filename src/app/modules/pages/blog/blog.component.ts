import { Component } from '@angular/core';
import { Title } from '@angular/platform-browser';
import { ActivatedRoute, Router } from '@angular/router';
import { DetailBlogBySlug } from 'src/app/core/models/blog-detail-by-slug.model';
import { AlertService } from 'src/app/core/service/alert.service';
import { BlogService } from 'src/app/core/service/blog.service';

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

  constructor(private blogService: BlogService, private router: Router, private route: ActivatedRoute, private alertService: AlertService, private title: Title) {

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
    document.body.classList.add('relative', 'min-h-screen', 'pb-60');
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


}
