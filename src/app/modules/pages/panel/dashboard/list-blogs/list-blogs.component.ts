import { Component } from '@angular/core';
import { Alert } from 'src/app/core/models/alert.model';
import { ListBlogUser } from 'src/app/core/models/listBlog.model';
import { BlogService } from 'src/app/core/service/blog.service';
import { MenuStateService } from 'src/app/core/service/menu-state.service';

@Component({
  selector: 'app-list-blogs',
  templateUrl: './list-blogs.component.html',
  styleUrls: ['./list-blogs.component.css']
})
export class ListBlogsComponent {

  
  blogs: ListBlogUser[] = [];
  alerta: Alert | null = null;
  errors!: string;

  constructor( private menuStateService: MenuStateService, private blogService: BlogService ) {}

  ngOnInit(): void {
    this.menuStateService.setActiveMenuItem('account-accordion'); // Ajusta esto según el ID del menú activo

    this.obtenerBlogsDelUsuario('grettel.avellaneda.p68@gmail.com');
  }

  obtenerBlogsDelUsuario(email: string): void {
    this.blogService.obtenerBlogsDelUsuario(email).subscribe(
      (response: ListBlogUser[] | Alert) => {
        if ('id_toast' in response) {
          // Si la respuesta es un objeto Alert
          this.alerta = response as Alert;
        } else {
          // Si la respuesta son los blogs
          this.blogs = response as ListBlogUser[];
        }
      },
      (error) => {

        if (error === 'Error 404: No tienes blogs creados 🥺. Comienza a crear uno ✍🏻.'){
          this.blogs = [];
          console.error('Mensaje:', error);
          console.log("blosg:", this.blogs);
        }

        
        console.error('Error al obtener los blogs:', error);
      }
    );
  }

  editBlog(blogId: number): void {
    console.log("Editando el blog con ID:", blogId);
  }

  deleteBlog(blogId: number): void {
    console.log("Eliminado el blog con ID:", blogId);
  }
}
