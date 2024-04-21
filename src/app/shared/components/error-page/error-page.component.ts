import { Component } from '@angular/core';
import { AlertService } from 'src/app/core/service/alert.service';

@Component({
  selector: 'app-error-page',
  templateUrl: './error-page.component.html',
  styleUrls: ['./error-page.component.css']
})
export class ErrorPageComponent {

  message !: string;

  constructor( private alertService: AlertService ) { }
  
  ngOnInit(): void {
    this.alertService.getMessageError().subscribe(message => {
      this.message = message;
    });
  }
}
