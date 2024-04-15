import { Component } from '@angular/core';
import { MenuStateService } from 'src/app/core/service/menu-state.service';

@Component({
  selector: 'app-change-password',
  templateUrl: './change-password.component.html',
  styleUrls: ['./change-password.component.css']
})
export class ChangePasswordComponent {
  constructor( private menuStateService: MenuStateService ) {}

  ngOnInit() {
    this.menuStateService.setActiveMenuItem('projects-accordion'); // Ajusta esto según el ID del menú activo
  }

}
