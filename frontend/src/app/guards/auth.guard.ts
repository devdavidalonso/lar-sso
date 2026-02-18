import { inject } from '@angular/core';
import { CanActivateFn } from '@angular/router';
import { AuthService } from '../services/auth.service';
import { SsoService } from '../services/sso.service';

export const authGuard: CanActivateFn = (route, state) => {
  const authService = inject(AuthService);
  const ssoService = inject(SsoService);

  if (authService.isLoggedIn() || ssoService.isLoggedIn()) {
    return true;
  }

  // Not logged in - initiate SSO login flow
  ssoService.login();
  return false;
};
