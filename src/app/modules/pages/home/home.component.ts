import { Component } from '@angular/core';
import { Alert } from 'src/app/core/models/alert.model';
import { GetAllBlogs } from 'src/app/core/models/get-all-blogs.model';
import { BlogService } from 'src/app/core/service/blog.service';

@Component({
  selector: 'app-home',
  templateUrl: './home.component.html',
  styleUrls: ['./home.component.css']
})
export class HomeComponent {

  blogs: GetAllBlogs[] = [];
  alerta: Alert | null = null;

  constructor( private blogService: BlogService ) {}

  ngOnInit(): void {

    this.obtenerTodosLosBlogs();
  }

  obtenerTodosLosBlogs(): void {
    this.blogService.obtenerTodosLosBlogs().subscribe(
      (response: GetAllBlogs[] | Alert) => {
        if ('id_toast' in response) {
          // Si la respuesta es un objeto Alert
          this.alerta = response as Alert;
        } else {
          // Si la respuesta son los blogs
          this.blogs = response as GetAllBlogs[];
        }
      },
      (error) => {

        console.log("error: ", error)
        if(error === "Error 0: undefined") {
          console.log("error 0: Mostrar error de servidor ")
        } else {
          console.error('Error al obtener los blogs:', error);

        }

        
      }
    );
  }
}
