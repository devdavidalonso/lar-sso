import { Injectable } from '@angular/core';
import { OAuthService } from 'angular-oauth2-oidc';
import { authCodeFlowConfig } from '../sso.config';

@Injectable({
  providedIn: 'root'
})
export class SsoService {

  constructor(private oauthService: OAuthService) {
    // Configuration moved to AppComponent to avoid circular dependency
  }

  configure() {
    this.oauthService.configure(authCodeFlowConfig);
    this.oauthService.loadDiscoveryDocumentAndTryLogin().then(() => {
      console.log('SSO: Discovery document loaded and login attempted');
    }).catch(err => {
      console.error('SSO: Failed to load discovery document', err);
    });
  }

  login() {
    console.log('SSO: Login requested');
    this.oauthService.initCodeFlow();
  }

  logout() {
    this.oauthService.logOut();
  }

  getToken(): string | null {
    return this.oauthService.getAccessToken();
  }

  isLoggedIn(): boolean {
    return this.oauthService.hasValidIdToken() && this.oauthService.hasValidAccessToken();
  }
}
