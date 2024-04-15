import { Component, HostListener } from '@angular/core';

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

  toggleCollapse(): void {
    console.log("Hizo click")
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

}
