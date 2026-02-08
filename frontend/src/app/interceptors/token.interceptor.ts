import { Injectable, Injector } from '@angular/core';
import {
  HttpRequest,
  HttpHandler,
  HttpEvent,
  HttpInterceptor
} from '@angular/common/http';
import { Observable } from 'rxjs';
import { AuthService } from '../services/auth.service';
import { SsoService } from '../services/sso.service';

@Injectable()
@Injectable()
export class TokenInterceptor implements HttpInterceptor {

  private authService?: AuthService;
  private ssoService?: SsoService;

  constructor(private injector: Injector) { }

  intercept(request: HttpRequest<unknown>, next: HttpHandler): Observable<HttpEvent<unknown>> {
    if (!this.authService) {
      this.authService = this.injector.get(AuthService);
    }
    if (!this.ssoService) {
      this.ssoService = this.injector.get(SsoService);
    }

    let token = this.ssoService.getToken();
    if (!token) {
      token = this.authService.getToken();
    }

    if (token) {
      request = request.clone({
        setHeaders: {
          Authorization: `Bearer ${token}`
        }
      });
    }
    return next.handle(request);
  }
}
