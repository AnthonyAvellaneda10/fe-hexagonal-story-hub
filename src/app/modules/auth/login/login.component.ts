import { Component } from '@angular/core';

@Component({
  selector: 'app-login',
  templateUrl: './login.component.html',
  styleUrls: ['./login.component.css']
})
export class LoginComponent {
  passwordFieldType: string = 'password'; // Inicialmente, el tipo de campo de contraseña es 'password'
  eyeIcon : boolean = false;

  togglePasswordVisibility(): void {
    this.passwordFieldType = this.passwordFieldType === 'password' ? 'text' : 'password'; // Cambiar entre 'password' y 'text'
    this.eyeIcon = !this.eyeIcon;
  }

}
