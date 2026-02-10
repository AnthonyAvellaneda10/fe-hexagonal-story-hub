import { Component, OnInit } from '@angular/core';
import { FormBuilder, FormControl, Validators } from '@angular/forms';
import { Router } from '@angular/router';
import { Login } from 'src/app/core/models/login.model';
import { AlertService } from 'src/app/core/service/alert.service';
import { AuthService } from 'src/app/core/service/auth.service';
import { BodyClassService } from 'src/app/core/service/body-class.service';
import { PasswordValidators, EmailValidators } from 'src/app/shared/validators/custom-validators';
import { SVG_ICONS } from 'src/app/shared/constants/svg-icons.constants';

@Component({
  selector: 'app-login',
  templateUrl: './login.component.html',
  styleUrls: ['./login.component.css']
})
export class LoginComponent implements OnInit {
  loginInProgress: boolean = false;
  readonly mailIcon = SVG_ICONS.MAIL;

  formLogin = this.formBuilder.group({
    email: [
      '',
      [
        Validators.required,
        Validators.pattern('^[a-zñáéíóú0-9._%+-]+@[a-zñáéíóú0-9.-]+\\.[a-z]{2,4}$'),
        EmailValidators.emailValidator
      ]
    ],
    password: ['', [Validators.required, PasswordValidators.customPasswordValidator]]
  });

  constructor(
    private readonly alertService: AlertService,
    private readonly formBuilder: FormBuilder,
    private readonly authService: AuthService,
    private readonly router: Router,
    private readonly bodyClassService: BodyClassService
  ) {}

  ngOnInit(): void {
    this.bodyClassService.addClass('relative');
    this.bodyClassService.addClass('min-h-screen');
  }

  get email(): FormControl {
    return this.formLogin.get('email') as FormControl;
  }

  get password(): FormControl {
    return this.formLogin.get('password') as FormControl;
  }

  login(): void {
    this.loginInProgress = true;
    const credentials: Login = this.formLogin.value as Login;

    this.authService.login(credentials).subscribe({
      next: () => {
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
}
