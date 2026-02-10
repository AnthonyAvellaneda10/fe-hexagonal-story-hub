import { Component, OnInit } from '@angular/core';
import { FormBuilder, FormControl, Validators } from '@angular/forms';
import { Router } from '@angular/router';
import { Register } from 'src/app/core/models/register.model';
import { AlertService } from 'src/app/core/service/alert.service';
import { AuthService } from 'src/app/core/service/auth.service';
import { BodyClassService } from 'src/app/core/service/body-class.service';
import { PasswordValidators, NameValidators, EmailValidators } from 'src/app/shared/validators/custom-validators';
import { SVG_ICONS } from 'src/app/shared/constants/svg-icons.constants';

@Component({
  selector: 'app-register',
  templateUrl: './register.component.html',
  styleUrls: ['./register.component.css']
})
export class RegisterComponent implements OnInit {
  registerInProgress: boolean = false;
  readonly mailIcon = SVG_ICONS.MAIL;
  readonly userIcon = SVG_ICONS.USER;

  formRegister = this.formBuilder.group({
    fullName: ['', [Validators.required, NameValidators.customNameValidator]],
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
    private readonly bodyClassService: BodyClassService,
    private readonly formBuilder: FormBuilder,
    private readonly authService: AuthService,
    private readonly router: Router,
    private readonly alertService: AlertService
  ) {}

  ngOnInit(): void {
    this.bodyClassService.addClass('relative');
    this.bodyClassService.addClass('min-h-screen');
  }

  get fullName(): FormControl {
    return this.formRegister.get('fullName') as FormControl;
  }

  get email(): FormControl {
    return this.formRegister.get('email') as FormControl;
  }

  get password(): FormControl {
    return this.formRegister.get('password') as FormControl;
  }

  register(): void {
    this.registerInProgress = true;

    const registerUser: Register = {
      nombreCompleto: this.formRegister.value.fullName || '',
      email: this.formRegister.value.email || '',
      contraseña: this.formRegister.value.password || ''
    };

    this.authService.register(registerUser).subscribe({
      next: (response) => {
        this.alertService.sendToast(response);

        setTimeout(() => {
          this.registerInProgress = false;
        }, response.duration);

        setTimeout(() => {
          this.router.navigate(['/login']);
        }, response.duration + 100);

        this.formRegister.reset();
      },
      error: (error) => {
        const toast =
          error.status === 0
            ? {
                idToast: Date.now(),
                message: 'No hay conexión con el servidor',
                duration: 5000,
                type: 'danger',
                statusCode: 0,
                user_response: null
              }
            : error.error;

        this.alertService.sendToast(toast);

        setTimeout(() => {
          this.registerInProgress = false;
        }, toast.duration);
      }
    });
  }
}
