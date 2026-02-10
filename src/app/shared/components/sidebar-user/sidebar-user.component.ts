import { Component, Input, OnInit } from '@angular/core';
import { MenuStateService } from 'src/app/core/service/menu-state.service';

@Component({
  selector: 'app-sidebar-user',
  templateUrl: './sidebar-user.component.html',
  styleUrls: ['./sidebar-user.component.css']
})
export class SidebarUserComponent implements OnInit {
  @Input() breadcrumb1!: string;
  @Input() breadcrumb2!: string;

  constructor( private readonly menuStateService: MenuStateService ) {}

  activeAccordion: string | null = null;
  isIconsOpen = false;

  isMobileSidebarOpen = false;

  ngOnInit() {
    this.menuStateService.activeMenuItem$.subscribe(activeMenuItem => {
      this.activeAccordion = activeMenuItem;
    });
  }

  toggleSidebar() {

    this.isMobileSidebarOpen = !this.isMobileSidebarOpen;
  }

  toggleAccordion(id: string) {
    if (this.activeAccordion === id) {
      this.menuStateService.setActiveMenuItem(null);
    } else {
      this.menuStateService.setActiveMenuItem(id);
    }
  }

}
