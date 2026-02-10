import { Component, OnInit } from '@angular/core';
import { Alert } from 'src/app/core/models/alert.model';
import { GetAllBlogs } from 'src/app/core/models/get-all-blogs.model';
import { Page } from 'src/app/core/models/page.model';
import { AlertService } from 'src/app/core/service/alert.service';
import { BlogService } from 'src/app/core/service/blog.service';
import { ResponseWrapper } from 'src/app/core/models/response-wrapper.model';

@Component({
  selector: 'app-home',
  templateUrl: './home.component.html'
})
export class HomeComponent implements OnInit {
  blogs!: GetAllBlogs[];
  alerta: Alert | null = null;
  showError: boolean = false;
  showLoader: boolean = false;
  searchTerm: string = '';

  page = 0;
  size = 10;
  totalPages!: number;
  totalElements!: number;

  constructor(
    private readonly blogService: BlogService,
    private readonly alertService: AlertService
  ) {}

  private mostrarIndicadorDeCarga() {
    this.showLoader = true;
  }

  private ocultarIndicadorDeCarga() {
    this.showLoader = false;
  }

  ngOnInit(): void {
    document.body.classList.add('relative', 'min-h-screen', 'pb-60');
    this.obtenerTodosLosBlogs();
  }

  obtenerTodosLosBlogs(): void {
    this.mostrarIndicadorDeCarga();

    this.blogService.obtenerTodosLosBlogs(this.page, this.size).subscribe({
      next: (response: ResponseWrapper<Page<GetAllBlogs>>) => {
        this.blogs = response.data.content;
        this.totalPages = response.data.total_pages;
        this.totalElements = response.data.total_elements;
        this.ocultarIndicadorDeCarga();
      },
      error: (error) => {
        if (error.status === 0) {
          this.alertService.setMessageError('Servidor no encontrado');
        } else {
          this.alertService.setMessageError(error.error.message);
        }
        this.showError = true;
      },
      complete: () => {
        this.ocultarIndicadorDeCarga();
      }
    });
  }

  paginaAnterior(): void {
    if (this.page > 0) {
      this.page--;
      this.obtenerTodosLosBlogs();
    }
  }

  paginaSiguiente(): void {
    if (this.page < this.totalPages - 1) {
      this.page++;
      this.obtenerTodosLosBlogs();
    }
  }

  irAPagina(pagina: number): void {
    this.page = pagina;
    this.obtenerTodosLosBlogs();
  }

  getPagesArray(): number[] {
    return new Array(this.totalPages);
  }

  filteredBlogs(): GetAllBlogs[] {
    if (!this.blogs) {
      return [];
    }
    if (!this.searchTerm) {
      return this.blogs;
    }
    const term = this.searchTerm.toLowerCase();
    return this.blogs.filter(
      (blog) =>
        blog.titulo.toLowerCase().includes(term) ||
        blog.author.full_name.toLowerCase().includes(term) ||
        blog.author.username.toLowerCase().includes(term) ||
        blog.tags.some((tag) => tag.name.toLowerCase().includes(term))
    );
  }
}
