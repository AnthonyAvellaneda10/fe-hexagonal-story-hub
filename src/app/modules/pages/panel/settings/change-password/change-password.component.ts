import { Component } from '@angular/core';
import { AbstractControl, FormBuilder, FormControl, ValidationErrors, Validators } from '@angular/forms';
import { UpdatePasswordUser } from 'src/app/core/models/update-password-user.model';
import { AlertService } from 'src/app/core/service/alert.service';
import { AuthService } from 'src/app/core/service/auth.service';
import { MenuStateService } from 'src/app/core/service/menu-state.service';
import { UserProfileService } from 'src/app/core/service/user-profile.service';

@Component({
  selector: 'app-change-password',
  templateUrl: './change-password.component.html',
  styleUrls: ['./change-password.component.css']
})
export class ChangePasswordComponent {
  passwordFieldType: string = 'password'; // Inicialmente, el tipo de campo de contraseña es 'password'
  passwordFieldTypeNew: string = 'password';
  eyeIcon : boolean = false;
  eyeIconNew : boolean = false;

  updateProgress: boolean = false;

  email !: string;

  constructor( 
    private menuStateService: MenuStateService, 
    private formBuilder: FormBuilder, 
    private userProfileService: UserProfileService, 
    private alertService: AlertService,
    private authService: AuthService ) {}

  ngOnInit() {
    this.menuStateService.setActiveMenuItem('projects-accordion'); // Ajusta esto según el ID del menú activo

    this.authService.userDetails$.subscribe(userDetails => {
      if (userDetails) {
        this.email = userDetails.email;
      } else {
        // Manejar el caso en el que userDetails es null
        // console.error("userDetails es null");
        console.log("Usuario no encontrado")
      }
    });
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
    const currentPassword = this.formResetPassword.value.currentPassword || '';
    const newPassword = this.formResetPassword.value.newPassword || '';

    
    const updatePasswordUser: UpdatePasswordUser = {
      email: this.email,
      current_password : currentPassword,
      new_password: newPassword
    };
    
    this.updateProgress = true;

    this.userProfileService.actualizarPassword(updatePasswordUser).subscribe(
      (response) => {
        
        this.alertService.sendToast(response);

        setTimeout(() => {
          this.updateProgress = false;
        }, response.duration);

        // Reestablecer el formulario
        this.formResetPassword.reset();
      },
      (error) => {
        this.alertService.sendToast(error.error);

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
