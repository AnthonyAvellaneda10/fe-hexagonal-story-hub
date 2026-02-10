import { Component } from '@angular/core';
import { AbstractControl, FormBuilder, FormControl, ValidationErrors, Validators } from '@angular/forms';
import { UpdatePasswordUser } from 'src/app/core/models/update-password-user.model';
import { AuthService } from 'src/app/core/service/auth.service';
import { MenuStateService } from 'src/app/core/service/menu-state.service';
import { HotToastService } from '@ngneat/hot-toast';

@Component({
  selector: 'app-change-password',
  templateUrl: './change-password.component.html',
  styleUrls: ['./change-password.component.css']
})
export class ChangePasswordComponent {
  passwordFieldType: string = 'password'; // Inicialmente, el tipo de campo de contraseña es 'password'
  passwordFieldTypeNew: string = 'password';
  eyeIcon: boolean = false;
  eyeIconNew: boolean = false;

  updateProgress: boolean = false;

  constructor(
    private menuStateService: MenuStateService,
    private formBuilder: FormBuilder,
    private authService: AuthService,
    private toast: HotToastService) { }

  ngOnInit() {
    this.menuStateService.setActiveMenuItem('projects-accordion'); // Ajusta esto según el ID del menú activo
  }

  formResetPassword = this.formBuilder.group({
    'currentPassword': ['', [Validators.required, this.customPasswordValidator]],
    'newPassword': ['', [Validators.required, this.customPasswordValidator]],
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

  get currentPassword() {
    return this.formResetPassword.get('currentPassword') as FormControl;
  }

  get newPassword() {
    return this.formResetPassword.get('newPassword') as FormControl;
  }

  resetPassword() {
    const current_password = this.formResetPassword.value.currentPassword || '';
    const new_password = this.formResetPassword.value.newPassword || '';

    const updatePasswordUser: UpdatePasswordUser = {
      current_password,
      new_password
    };

    this.updateProgress = true;

    this.authService.updatePassword(updatePasswordUser).subscribe(
      (response) => {
        setTimeout(() => {
          this.updateProgress = false;
        }, response.duration);

        this.toast.success(response.message, {
          duration: response.duration,
          position: 'top-right'
        });

        // Reestablecer el formulario
        this.formResetPassword.reset();
      },
      (error) => {
        this.toast.error(error.error.message, {
          duration: error.error.duration,
          position: 'top-right'
        })

        setTimeout(() => {
          this.updateProgress = false;
        }, error.error.duration);
      }
    )
  }

  resetForm() {
    this.formResetPassword.reset();
    this.formResetPassword.markAsPristine();
    this.formResetPassword.markAsUntouched();
  }

  canReset(): boolean {
    return this.currentPassword.valid && this.newPassword.valid;
  }

  passwordsMatch(): boolean {
    const currentPassword = this.formResetPassword.get('currentPassword')?.value;
    const newPassword = this.formResetPassword.get('newPassword')?.value;
    return currentPassword === newPassword;
  }

  togglePasswordVisibility(): void {
    this.passwordFieldType = this.passwordFieldType === 'password' ? 'text' : 'password'; // Cambiar entre 'password' y 'text'
    this.eyeIcon = !this.eyeIcon;
  }

  togglePasswordVisibilityNew(): void {
    this.passwordFieldTypeNew = this.passwordFieldTypeNew === 'password' ? 'text' : 'password'; // Cambiar entre 'password' y 'text'
    this.eyeIconNew = !this.eyeIconNew;
  }


}
