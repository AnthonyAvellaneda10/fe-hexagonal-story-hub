import { Component, ElementRef, Renderer2, ViewChild } from '@angular/core';
import { Alert } from 'src/app/core/models/alert.model';
import { ListBlogUser } from 'src/app/core/models/listBlog.model';
import { AlertService } from 'src/app/core/service/alert.service';
import { AuthService } from 'src/app/core/service/auth.service';
import { BlogService } from 'src/app/core/service/blog.service';
import { BodyClassService } from 'src/app/core/service/body-class.service';
import { MenuStateService } from 'src/app/core/service/menu-state.service';
import { ModalBlogService } from 'src/app/core/service/modal-blog.service';
import { ResponseWrapper } from 'src/app/core/models/response-wrapper.model';
import { Page } from 'src/app/core/models/page.model';

@Component({
  selector: 'app-list-blogs',
  templateUrl: './list-blogs.component.html',
  styleUrls: ['./list-blogs.component.css']
})
export class ListBlogsComponent {


  blogs !: ListBlogUser[];
  alerta: Alert | null = null;
  errors!: string;
  idBlog!: number;

  page: number = 0;
  size: number = 10;
  totalElements: number = 0;
  totalPages: number = 0;

  @ViewChild('hsOverlay') hsOverlay !: ElementRef;

  constructor(
    private menuStateService: MenuStateService,
    private blogService: BlogService,
    private authService: AuthService,
    private renderer: Renderer2,
    private bodyClassService: BodyClassService,
    private alertService: AlertService,
    private modalBlogService: ModalBlogService) { }

  ngOnInit(): void {
    this.menuStateService.setActiveMenuItem('account-accordion');

    this.obtenerMisBlogs();

    this.blogService.blogs$.subscribe(
      (response: any) => {
        // If response is already the data (as set in tap(response => this.blogsSubject.next(response.data)))
        if (response?.content) {
          console.log('Actualizando lista de blogs:', response);
          this.blogs = response.content;
          this.totalElements = response.total_elements;
          this.totalPages = response.total_pages;
        }
      },
      (error) => {
        if (error.status === 404) {
          this.blogs = [];
          this.totalElements = 0;
          this.totalPages = 0;
        }
      }
    );
  }

  obtenerMisBlogs(): void {
    this.blogService.getMyBlogs(this.page, this.size).subscribe({
      error: (error) => {
        if (error.status === 404) {
          this.blogs = [];
          this.totalElements = 0;
          this.totalPages = 0;
        }
      }
    });
  }

  obtenerBlogsDelUsuario(email: string, page: number, size: number): void {
    this.blogService.obtenerBlogsDelUsuario(email, page, size).subscribe(
      (response: ResponseWrapper<Page<any>>) => {
        this.blogs = response.data.content;
        this.totalElements = response.data.total_elements;
        this.totalPages = response.data.total_pages;
      },
      (error) => {
        if (error.status === 404) {
          this.blogs = [];
          this.totalElements = 0;
          this.totalPages = 0;
        }
      }
    );
  }

  onPageChange(direction: string): void {
    if (direction === 'next' && this.page < this.totalPages - 1) {
      this.page++;
    } else if (direction === 'previous' && this.page > 0) {
      this.page--;
    }
    this.obtenerMisBlogs();
  }

  getRangeInfo(): string {
    const start = this.page * this.size + 1;
    const end = Math.min((this.page + 1) * this.size, this.totalElements);
    const totalText = this.totalElements === 1 ? 'blog' : 'blogs';
    return `Mostrando ${start} a ${end} de ${this.totalElements} ${totalText}`;
  }

  editBlog(blog: any): void {
    console.log("Editando el blog:", blog);
    this.modalBlogService.openDialog(blog, 'edit');
  }

  deleteBlog(blog: any): void {
    console.log("Eliminando el blog:", blog);
    this.modalBlogService.openDialog(blog, 'delete');
  }

  openModal(id: number) {
    this.idBlog = id;
    const overlay = this.hsOverlay.nativeElement;
    this.renderer.removeClass(overlay, 'hidden');
    this.renderer.addClass(overlay, 'open');
    this.renderer.addClass(overlay, 'flex');
    this.renderer.addClass(overlay, 'items-center');
    this.renderer.addClass(overlay, 'slide-in');
    this.renderer.addClass(overlay, 'bg-slate-300');
    this.bodyClassService.addClass('overflow-hidden');
  }

  closeModal() {
    const overlay = this.hsOverlay.nativeElement;
    this.renderer.removeClass(overlay, 'open');
    this.renderer.removeClass(overlay, 'flex');
    this.renderer.removeClass(overlay, 'items-center');
    this.renderer.removeClass(overlay, 'bg-slate-300');
    this.bodyClassService.removeClass('overflow-hidden');
    this.renderer.addClass(overlay, 'slide-out');
    setTimeout(() => {
      this.renderer.addClass(overlay, 'hidden');
      this.renderer.removeClass(overlay, 'slide-out');
    }, 300);
  }
}
