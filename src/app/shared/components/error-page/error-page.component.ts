import { Component } from '@angular/core';
import { Router } from '@angular/router';
import { AlertService } from 'src/app/core/service/alert.service';
import { AuthService } from 'src/app/core/service/auth.service';

@Component({
  selector: 'app-error-page',
  templateUrl: './error-page.component.html',
  styleUrls: ['./error-page.component.css']
})
export class ErrorPageComponent {

  message !: string;
  userDetails !: any;

  constructor( private alertService: AlertService, private router: Router, private authService: AuthService ) { }
  
  ngOnInit(): void {
    this.alertService.getMessageError().subscribe(message => {
      this.message = message;
    });

    // this.authService.userDetails$.subscribe(userDetails => {
    //   if (userDetails) {
    //     this.userDetails = userDetails;
    //   } else {
    //     // Manejar el caso en el que userDetails es null
    //     // console.error("userDetails es null");
    //     this.userDetails = null;
    //   }
    // });
  }

  isHomePage(): boolean {
    // Verificar si la ruta actual es la página principal "/"
    return this.router.url === '/';
  }
}
