import { inject } from '@angular/core';
import { CanActivateFn, Router } from '@angular/router';
import { AuthService } from '../services/auth.service';
import { SsoService } from '../services/sso.service';

export const authGuard: CanActivateFn = (route, state) => {
  const authService = inject(AuthService);
  const ssoService = inject(SsoService);
  const router = inject(Router);

  if (authService.isLoggedIn() || ssoService.isLoggedIn()) {
    return true;
  }

  return router.parseUrl('/sso-login');
};

