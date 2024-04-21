import { Component } from '@angular/core';
import { UserProfile } from 'src/app/core/models/user-profile.model';
import { UserProfileService } from 'src/app/core/service/user-profile.service';

@Component({
  selector: 'app-user',
  templateUrl: './user.component.html',
  styleUrls: ['./user.component.css']
})
export class UserComponent {

  userProfile !: UserProfile;

  constructor( private userProfileService: UserProfileService ) { }

  ngOnInit(): void {
    // Agregar clases de Tailwind CSS al body
    document.body.classList.add('relative', 'min-h-screen', 'pb-60');

    this.obtenerBlogsDelUsuario('anthony');
  }

  obtenerBlogsDelUsuario(username: string): void {
    this.userProfileService.obtenerPerfilDelUsuario(username).subscribe(
      (response) => {
        console.log("Blogs:", response);
        this.userProfile = response;
      },
      (error) => {
        console.error('Error al obtener los blogs:', error.error);
      }
    );
  }

}
