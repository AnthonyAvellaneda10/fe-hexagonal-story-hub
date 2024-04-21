import { Component } from '@angular/core';
import { Observable, forkJoin, map } from 'rxjs';
import { Alert } from 'src/app/core/models/alert.model';
import { GetAllBlogs } from 'src/app/core/models/get-all-blogs.model';
import { AlertService } from 'src/app/core/service/alert.service';
import { BlogService } from 'src/app/core/service/blog.service';

@Component({
  selector: 'app-home',
  templateUrl: './home.component.html',
  styleUrls: ['./home.component.css']
})
export class HomeComponent {

  blogs !: GetAllBlogs[];
  alerta: Alert | null = null;
  showError: boolean = false;
  showLoader: boolean = false;

  constructor(private blogService: BlogService, private alertService: AlertService) { }


  private mostrarIndicadorDeCarga() {
    this.showLoader = true;
  }

  private ocultarIndicadorDeCarga() {
    this.showLoader = false;
  }

  ngOnInit(): void {
    // Agregar clases de Tailwind CSS al body
    document.body.classList.add('relative', 'min-h-screen', 'pb-60');

    this.obtenerTodosLosBlogs();
  }

  obtenerTodosLosBlogs(): void {
    // Se muestra el loader
    this.mostrarIndicadorDeCarga();
    
    this.blogService.obtenerTodosLosBlogs().subscribe(
      (blogs: GetAllBlogs[]) => {
        this.blogs = blogs;
        this.ocultarIndicadorDeCarga();
      },
      (error) => {
        if (error.status === 0) {
          this.alertService.setMessageError("Servidor no encontrado");
        } else {
          this.alertService.setMessageError(error.error.message);
        }
        this.showError = true;
        this.ocultarIndicadorDeCarga();
      }
    );
  }
}
