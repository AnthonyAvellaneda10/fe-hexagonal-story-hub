import { Component, ElementRef, HostListener } from '@angular/core';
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
  
  constructor( private userProfileService: UserProfileService ) { }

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
    this.userProfileService.currentProfileImage.subscribe(imageUrl => {
      this.profileImageUrl = imageUrl;
    });
  }

  onLoad() {
    setTimeout(() => {
      this.hasLoaded = true;
    }, 650);
  }

}
