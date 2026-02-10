import { Component, HostListener } from '@angular/core';
import { Router } from '@angular/router';
import { ProfilePicture } from 'src/app/core/models/profile-picture.model';
import { AuthService } from 'src/app/core/service/auth.service';
import { UserProfileService } from 'src/app/core/service/user-profile.service';

@Component({
  selector: 'app-navbar',
  templateUrl: './navbar.component.html',
  styleUrls: ['./navbar.component.css']
})
export class NavbarComponent {
  user !: string;

  isCollapsed: boolean = true;
  collapseHeight !: string; // Inicialmente la altura es 0
  openShow: boolean = false;
  openDropDown: boolean = false;
  closeDropDown: boolean = true;
  userDetails !: any;

  profilePicture !: string;
  public hasLoaded: boolean = false;

  constructor(public authService: AuthService, private router: Router, private userProfileService: UserProfileService) { }

  ngOnInit(): void {
    this.hasLoaded = this.userProfileService.isProfileImageLoaded;
    // this.authService.userDetails$.subscribe(userDetails => {
    //   if (userDetails) {
    //     this.userDetails = userDetails;
    //     this.getProfilePicture(this.userDetails.email);
    //   } else {
    //     // Manejar el caso en el que userDetails es null
    //     // console.error("userDetails es null");
    //     console.log("Usuario no encontrado")
    //   }
    // });
  }


  // getProfilePicture(email: string) {
  //   this.authService.obtenerFotoDePerfil(email).subscribe(
  //     (response: ProfilePicture) => {
  //       this.profilePicture = response.imagen_perfil;
  //     },
  //     (error) => {
  //       //console.log("Error 2: ", error);
  //       localStorage.removeItem("userDetails");
  //       setTimeout(() => {
  //         window.location.reload();
  //       }, 200);
  //     }
  //   )
  // }

  onLoad() {
    this.hasLoaded = true;
    this.userProfileService.setProfileImageLoaded(true);
  }

  toggleCollapse(): void {
    this.isCollapsed = !this.isCollapsed;
    this.collapseHeight = 'auto';
  }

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

  logout() {
    this.authService.logout().subscribe({
      next: () => {
        this.router.navigate(['/login']);
      },
      error: () => {
        // Fallback en caso de error en el logout
        this.authService.clearSession();
        this.router.navigate(['/login']);
      }
    });
  }
}
