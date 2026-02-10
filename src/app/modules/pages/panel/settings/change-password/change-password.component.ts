import { Component, OnInit } from '@angular/core';
import { FormBuilder, FormControl, Validators } from '@angular/forms';
import { UpdatePasswordUser } from 'src/app/core/models/update-password-user.model';
import { AuthService } from 'src/app/core/service/auth.service';
import { MenuStateService } from 'src/app/core/service/menu-state.service';
import { HotToastService } from '@ngneat/hot-toast';
import { PasswordValidators } from 'src/app/shared/validators/custom-validators';
import { PasswordVisibilityMixin } from 'src/app/shared/mixins/password-visibility.mixin';

@Component({
  selector: 'app-change-password',
  templateUrl: './change-password.component.html',
  styleUrls: ['./change-password.component.css']
})
export class ChangePasswordComponent extends PasswordVisibilityMixin implements OnInit {
  updateProgress: boolean = false;

  formResetPassword = this.formBuilder.group({
    'currentPassword': ['', [Validators.required, PasswordValidators.customPasswordValidator]],
    'newPassword': ['', [Validators.required, PasswordValidators.customPasswordValidator]],
  });

  constructor(
    private readonly menuStateService: MenuStateService,
    private readonly formBuilder: FormBuilder,
    private readonly authService: AuthService,
    private readonly toast: HotToastService
  ) {
    super();
  }

  ngOnInit(): void {
    this.menuStateService.setActiveMenuItem('projects-accordion');
  }

  get currentPassword(): FormControl {
    return this.formResetPassword.get('currentPassword') as FormControl;
  }

  get newPassword(): FormControl {
    return this.formResetPassword.get('newPassword') as FormControl;
  }

  resetPassword(): void {
    const current_password = this.formResetPassword.value.currentPassword || '';
    const new_password = this.formResetPassword.value.newPassword || '';

    const updatePasswordUser: UpdatePasswordUser = {
      current_password,
      new_password
    };

    this.updateProgress = true;

    this.authService.updatePassword(updatePasswordUser).subscribe({
      next: (response) => {
        setTimeout(() => {
          this.updateProgress = false;
        }, response.duration);

        this.toast.success(response.message, {
          duration: response.duration,
          position: 'top-right'
        });

        this.formResetPassword.reset();
      },
      error: (error) => {
        this.toast.error(error.error.message, {
          duration: error.error.duration,
          position: 'top-right'
        });

        setTimeout(() => {
          this.updateProgress = false;
        }, error.error.duration);
      }
    });
  }

  resetForm(): void {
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
}

