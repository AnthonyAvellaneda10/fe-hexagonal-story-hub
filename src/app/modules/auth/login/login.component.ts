import { Component } from '@angular/core';
import { AbstractControl, FormBuilder, FormControl, ValidationErrors, Validators } from '@angular/forms';
import { Router } from '@angular/router';
import { Login } from 'src/app/core/models/login.model';
import { AlertService } from 'src/app/core/service/alert.service';
import { AuthService } from 'src/app/core/service/auth.service';
import { BodyClassService } from 'src/app/core/service/body-class.service';

@Component({
  selector: 'app-login',
  templateUrl: './login.component.html',
  styleUrls: ['./login.component.css']
})
export class LoginComponent {
  passwordFieldType: string = 'password'; // Inicialmente, el tipo de campo de contraseña es 'password'
  eyeIcon : boolean = false;
  // Declara una variable para el contador de toasts
  toastCounter: number = 0;
  loginInProgress: boolean = false;

  constructor( private alertService: AlertService, private formBuilder: FormBuilder, private authService: AuthService, private router: Router, private bodyClassService: BodyClassService) {
  }

  ngOnInit(): void {
    this.bodyClassService.addClass('relative');
    this.bodyClassService.addClass('min-h-screen');
  }

  formLogin = this.formBuilder.group({
    'email': ['', [Validators.required, Validators.pattern('^[a-zñáéíóú0-9._%+-]+@[a-zñáéíóú0-9.-]+\\.[a-z]{2,4}$'), this.emailValidator]],
    'password': ['', [Validators.required, this.customPasswordValidator]],
  });


  customPasswordValidator(control: AbstractControl): ValidationErrors | null {
    const value = control.value;

    if (!value) {
      return { required: true };
    }

    // Verificar si la contraseña contiene caracteres no permitidos
    if (!/^[a-zA-Z0-9À-ÿ]+$/.test(value)) {
      return { invalidCharacters: true };
    }

    if (value.length >= 1 && value.length <= 5) {
      return { length: 'short' };
    }

    if (value.length >= 6 && value.length <= 10) {
      return { length: 'medium' };
    }

    return null; // Password is valid
  }

  emailValidator(control: AbstractControl): ValidationErrors | null {
    const value: string = (control.value ?? '').toLowerCase();
  
    // Expresión regular para detectar <script> o caracteres < y >
    const pattern = /<script>|<|>/g;
  
    if (pattern.test(value)) {
      return { invalidEmail: true };
    }
    return null;
  }

  get email() {
    return this.formLogin.get('email') as FormControl;
  }

  get password() {
    return this.formLogin.get('password') as FormControl;
  }

  login() {
    // Deshabilitar el botón y cambiar el mensaje mientras se inicia sesión
    this.loginInProgress = true;
    // Obtener los valores del formulario y realizar verificaciones de nulabilidad
    const email = this.formLogin.value.email || '';
    const password = this.formLogin.value.password || '';

    const loginUser: Login = {
      email: email,
      contraseña: password,
    };

    this.authService.login(loginUser).subscribe(
      (response) => {

        this.alertService.sendToast(response);

        const userDetails = {
          id_usuario: response.userResponse?.id_usuario,
          email: response.userResponse?.email,
          username: response.userResponse?.username,
        }

        this.authService.setUserDetails(userDetails);

        setTimeout(() => {
          this.loginInProgress = false;
        }, response.duration);

        setTimeout(() => {
          this.router.navigate(['/'])
        }, response.duration + 100);

        // Limpiar el formulario
        this.formLogin.reset();
      },
      (error) => {
        if (error.status === 0) {
          const toast = {
            id_toast: this.toastCounter--,
            message: 'No hay conexión con el servidor',
            duration: 5000,
            type: 'danger',
            status_code: 0,
            userResponse: null
          }
          this.alertService.sendToast(toast);
          // Habilitar el botón después de que la alerta desaparezca
          setTimeout(() => {
            this.loginInProgress = false;
          }, toast.duration);
        } else {
          this.alertService.sendToast(error.error); // Enviar el toast de error

          setTimeout(() => {
            this.loginInProgress = false;
          }, error.error.duration);
        }
      }
    )
  }

  togglePasswordVisibility(): void {
    this.passwordFieldType = this.passwordFieldType === 'password' ? 'text' : 'password'; // Cambiar entre 'password' y 'text'
    this.eyeIcon = !this.eyeIcon;
  }

}
