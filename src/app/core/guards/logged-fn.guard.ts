import { inject } from '@angular/core';
import { CanActivateFn, Router } from '@angular/router';
import { AuthService } from '../service/auth.service';

export const loggedGuardFn: CanActivateFn = () => {
  const userService = inject(AuthService);
  const router = inject(Router);

  if (userService.currentUser()) {
    router.navigate(['/']);
    return false;
  }
  return true;
};
