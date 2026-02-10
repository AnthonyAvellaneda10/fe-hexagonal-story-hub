import { Component, OnInit } from '@angular/core';
import { AlertService } from 'src/app/core/service/alert.service';

@Component({
  selector: 'app-alert',
  templateUrl: './alert.component.html',
  styleUrls: ['./alert.component.css']
})
export class AlertComponent implements OnInit {

  message: string = '';
  showAlert: boolean = false;
  fadeOut: boolean = false;

  constructor( private readonly alertService: AlertService ) { }

  ngOnInit(): void {
    this.alertService.getMessage().subscribe(message => {
      this.message = message;
      this.showAlert = true; // Mostrar la alerta
      this.fadeOut = false; // Ocultar la alerta antes de mostrarla
      // setTimeout(() => {
      //   this.fadeOut = true; // Ocultar la alerta después de 5 segundos
      // }, 5000);
    });
  }

  closeAlert() {
    this.fadeOut = true;
  }

}
