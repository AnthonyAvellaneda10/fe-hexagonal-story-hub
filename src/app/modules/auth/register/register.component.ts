import { Component } from '@angular/core';
import { AbstractControl, FormBuilder, FormControl, ValidationErrors, Validators } from '@angular/forms';
import { Router } from '@angular/router';
import { Register } from 'src/app/core/models/register.model';
import { AlertService } from 'src/app/core/service/alert.service';
import { AuthService } from 'src/app/core/service/auth.service';
import { BodyClassService } from 'src/app/core/service/body-class.service';

@Component({
  selector: 'app-register',
  templateUrl: './register.component.html',
  styleUrls: ['./register.component.css']
})
export class RegisterComponent {
  passwordFieldType: string = 'password'; // Inicialmente, el tipo de campo de contraseña es 'password'
  eyeIcon : boolean = false;

  // Declara una variable para el contador de toasts
  toastCounter: number = 0;
  registerInProgress: boolean = false;

  constructor( 
    private bodyClassService: BodyClassService, 
    private formBuilder: FormBuilder, 
    private authService: AuthService, 
    private router: Router, 
    private alertService: AlertService ) {  }

  ngOnInit(): void {
    this.bodyClassService.addClass('relative');
    this.bodyClassService.addClass('min-h-screen');
  }

  formRegister = this.formBuilder.group({
    'fullName': ['', [Validators.required, this.customNameValidator]],
    'email': ['', [Validators.required, Validators.pattern('^[a-zñáéíóú0-9._%+-]+@[a-zñáéíóú0-9.-]+\\.[a-z]{2,4}$'), this.emailValidator]],
    'password': ['', [Validators.required, this.customPasswordValidator]]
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

  customNameValidator(control: AbstractControl): ValidationErrors | null {
    const value = control.value;

    if (!value) {
      return { required: true };
    }

    // Verificar si el nombre contiene caracteres no permitidos
    if (!/^[a-zA-ZÀ-ÿ\s]+$/.test(value)) {
      return { invalidCharacters: true };
    }

    // Validar la longitud del nombre
    if (value.length <= 5) {
      return { length: 'short' };
    }

    return null; // Nombre válido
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

  get fullName() {
    return this.formRegister.get('fullName') as FormControl;
  }

  get email() {
    return this.formRegister.get('email') as FormControl;
  }

  get password() {
    return this.formRegister.get('password') as FormControl;
  }

  register () {
    // Deshabilitar el botón y cambiar el mensaje mientras se inicia sesión
    this.registerInProgress = true;
    // Obtener los valores del formulario y realizar verificaciones de nulabilidad
    const fullName = this.formRegister.value.fullName || '';
    const email = this.formRegister.value.email || '';
    const password = this.formRegister.value.password || '';

    const registerUser: Register = {
      nombre_completo: fullName,
      email: email,
      contraseña: password,
    };

    this.authService.register(registerUser).subscribe(
      (response) => {

        this.alertService.sendToast(response);

        setTimeout(() => {
          this.registerInProgress = false;
        }, response.duration);

        setTimeout(() => {
          this.router.navigate(['/login'])
        }, response.duration + 100);

        // Limpiar el formulario
        this.formRegister.reset();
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
            this.registerInProgress = false;
          }, toast.duration);
        } else {
          this.alertService.sendToast(error.error); // Enviar el toast de error

          setTimeout(() => {
            this.registerInProgress = false;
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
