import { Component, OnInit } from '@angular/core';
import { Router } from '@angular/router';
import { AlertService } from 'src/app/core/service/alert.service';

@Component({
  selector: 'app-error-page',
  templateUrl: './error-page.component.html',
  styleUrls: ['./error-page.component.css']
})
export class ErrorPageComponent implements OnInit {

  message !: string;
  userDetails !: any;

  constructor( 
    private readonly alertService: AlertService, 
    private readonly router: Router,
  ) { }

  ngOnInit(): void {
    this.alertService.getMessageError().subscribe(message => {
      this.message = message;
    });
  }

  isHomePage(): boolean {
    return this.router.url === '/';
  }
}
