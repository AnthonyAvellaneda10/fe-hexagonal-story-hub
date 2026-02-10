import { Component, HostListener } from '@angular/core';
import { Router } from '@angular/router';
import { AuthService } from 'src/app/core/service/auth.service';
import { UserProfileService } from 'src/app/core/service/user-profile.service';

@Component({
    template: ''
})
export abstract class BaseDropdownComponent {
    openShow: boolean = false;
    openDropDown: boolean = false;
    closeDropDown: boolean = true;
    hasLoaded: boolean = false;

    constructor(
        protected readonly authService: AuthService,
        protected readonly router: Router,
        protected readonly userProfileService: UserProfileService
    ) { }

    toggleMenu(): void {
        this.openShow = !this.openShow;
        this.openDropDown = !this.openDropDown;
        this.closeDropDown = !this.closeDropDown;
    }

    @HostListener('document:click', ['$event'])
    onDocumentClick(event: MouseEvent): void {
        const target = event.target as HTMLElement;
        if (target && !target.closest('.hs-dropdown')) {
            this.closeMenu();
        }
    }

    @HostListener('window:scroll', ['$event'])
    onWindowScroll(event: Event): void {
        this.closeMenu();
    }

    onLoad(): void {
        this.hasLoaded = true;
        this.userProfileService.setProfileImageLoaded(true);
    }

    logout(): void {
        this.authService.logout().subscribe({
            next: () => {
                this.router.navigate(['/login']);
            },
            error: () => {
                // Fallback: clear session locally even if server fails
                this.authService.clearSession();
                this.router.navigate(['/login']);
            }
        });
    }

    protected closeMenu(): void {
        this.openShow = false;
        this.openDropDown = false;
        this.closeDropDown = true;
    }

    protected initializeProfileImageState(): void {
        this.hasLoaded = this.userProfileService.isProfileImageLoaded;
    }
}
