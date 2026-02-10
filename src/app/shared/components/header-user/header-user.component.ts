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

  currentUser = this.authService.currentUser;

  constructor(
    private userProfileService: UserProfileService,
    private router: Router,
    private authService: AuthService
  ) { }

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
    this.hasLoaded = this.userProfileService.isProfileImageLoaded;
    // Escuchamos el estado del perfil desde UserProfileService si estamos en edición
    const currentUrl = this.router.url;
    if (currentUrl.includes('/settings/edit-profile')) {
      this.userProfileService.currentProfileInfo.subscribe(info => {
        this.profileImageUrl = info.imageUrl;
      });
    }
  }

  onLoad() {
    this.hasLoaded = true;
    this.userProfileService.setProfileImageLoaded(true);
  }

  logout() {
    this.authService.logout().subscribe({
      next: () => {
        this.router.navigate(['/login']);
      },
      error: () => {
        // Incluso si el servidor falla, limpiamos localmente
        this.authService.clearSession();
        this.router.navigate(['/login']);
      }
    });
  }

}
