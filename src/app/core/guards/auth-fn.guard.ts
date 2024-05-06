import { inject } from "@angular/core";
import { CanActivateFn, Router } from "@angular/router";
import { AuthService } from "../service/auth.service";

export const authGuardFn: CanActivateFn = () => {
  const userService = inject(AuthService);
  const routerService = inject(Router);

  const userDetails = userService.getUserDetails(); // Método hipotético para obtener detalles del usuario del servicio


  if (!userDetails) {
    routerService.navigate(['/login']);
    return false;
  }
  return true;
}