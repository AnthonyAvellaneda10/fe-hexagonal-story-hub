import { Component } from '@angular/core';
import { Router } from '@angular/router';
import { AlertService } from 'src/app/core/service/alert.service';

@Component({
  selector: 'app-error-page',
  templateUrl: './error-page.component.html',
  styleUrls: ['./error-page.component.css']
})
export class ErrorPageComponent {

  message !: string;

  constructor( private alertService: AlertService, private router: Router ) { }
  
  ngOnInit(): void {
    this.alertService.getMessageError().subscribe(message => {
      this.message = message;
    });
  }

  isHomePage(): boolean {
    // Verificar si la ruta actual es la página principal "/"
    return this.router.url === '/';
  }
}
