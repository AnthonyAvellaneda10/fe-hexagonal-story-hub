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
  eyeIcon: boolean = false;
  // Declara una variable para el contador de toasts
  toastCounter: number = 0;
  loginInProgress: boolean = false;

  constructor(private alertService: AlertService, private formBuilder: FormBuilder, private authService: AuthService, private router: Router, private bodyClassService: BodyClassService) {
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

    if (value.length >= 6 && value.length < 10) {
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
    this.loginInProgress = true;
    const credentials: Login = this.formLogin.value as Login;

    this.authService.login(credentials).subscribe({
      next: (response) => {
        // En un flujo real limpio, el backend no debería devolver metadata de UI (Toast)
        // pero podemos mostrar un mensaje de éxito localmente.
        this.alertService.sendToast({
          idToast: Date.now(),
          message: '¡Bienvenido de nuevo!',
          duration: 3000,
          type: 'success',
          statusCode: 200,
          user_response: null
        });

        setTimeout(() => {
          this.loginInProgress = false;
          this.router.navigate(['/']);
        }, 1500);

        this.formLogin.reset();
      },
      error: (error) => {
        this.loginInProgress = false;
        const errorMessage = error.error?.message || 'Error al iniciar sesión. Por favor, intente de nuevo.';

        this.alertService.sendToast({
          idToast: Date.now(),
          message: errorMessage,
          duration: 5000,
          type: 'danger',
          statusCode: error.status || 500,
          user_response: null
        });
      }
    });
  }

  togglePasswordVisibility(): void {
    this.passwordFieldType = this.passwordFieldType === 'password' ? 'text' : 'password'; // Cambiar entre 'password' y 'text'
    this.eyeIcon = !this.eyeIcon;
  }

}
