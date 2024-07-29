import { Component, ElementRef, HostListener } from '@angular/core';
import { Router } from '@angular/router';
import { ProfilePicture } from 'src/app/core/models/profile-picture.model';
import { AuthService } from 'src/app/core/service/auth.service';
import { UserProfileService } from 'src/app/core/service/user-profile.service';

@Component({
  selector: 'app-header-user',
  templateUrl: './header-user.component.html',
  styleUrls: ['./header-user.component.css']
})
export class HeaderUserComponent {
  openShow: boolean = false;
  openDropDown: boolean = false;
  closeDropDown: boolean = true;
  profileImageUrl: string = '';
  public hasLoaded: boolean = false;

  userDetails !: any;
  emailUser !: string;
  usernameUser !: string;
  
  constructor( private userProfileService: UserProfileService, private router: Router, private authService: AuthService ) { }

  toggleMenu() {
    this.openShow = !this.openShow;
    this.openDropDown = !this.openDropDown;
    this.closeDropDown = !this.closeDropDown;
  }

  @HostListener('document:click', ['$event'])
  onDocumentClick(event: MouseEvent) {
    const target = event.target as HTMLElement;
    if (target && !target.closest('.hs-dropdown')) {
      this.openShow = false;
      this.openDropDown = false;
      this.closeDropDown = true;
    }
  }


  @HostListener('window:scroll', ['$event'])
  onWindowScroll(event: Event) {
    this.openShow = false;
    this.openDropDown = false;
    this.closeDropDown = true;
  }

  ngOnInit(): void {
    // Obtener la ruta actual
    const currentUrl = this.router.url;

    // Comprobar si la ruta actual coincide con la ruta '.../settings/edit-profile'
    if (currentUrl.includes('/settings/edit-profile')) {
      // Si coincide, utilizar el servicio UserProfileService

      this.userProfileService.currentProfileInfo.subscribe(info => {
        console.log(info);
        this.profileImageUrl = info.imageUrl;
        this.emailUser = info.email;
        this.usernameUser = info.username;
      });
    } else {
      // Si no coincide, utilizar el servicio AuthService
      this.authService.userDetails$.subscribe(userDetails => {
        if (userDetails) {
          this.userDetails = userDetails;
          this.getProfilePicture(this.userDetails.email);
        } else {
          console.log("Usuario no encontrado");
        }
      });
    }
  }

  getProfilePicture(email: string) {
    this.authService.obtenerFotoDePerfil(email).subscribe(
      (response: ProfilePicture) => {
        this.profileImageUrl = response.imagen_perfil;
      },
      (error) => {
        localStorage.removeItem('userDetails');
        setTimeout(() => {
          window.location.reload();
        }, 200);
      }
    )
  }

  onLoad() {
    setTimeout(() => {
      this.hasLoaded = true;
    }, 650);
  }

  logout() {
    localStorage.clear();
    setTimeout(() => {
      window.location.reload();
    }, 500);
  }

}
