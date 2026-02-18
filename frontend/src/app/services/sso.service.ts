import { Injectable } from '@angular/core';
import { OAuthService } from 'angular-oauth2-oidc';
import { authCodeFlowConfig } from '../sso.config';

@Injectable({
  providedIn: 'root'
})
export class SsoService {

  constructor(private readonly oauthService: OAuthService) {
    // Configuration moved to AppComponent to avoid circular dependency
  }

  configure() {
    this.oauthService.configure(authCodeFlowConfig);
    // Use loadDiscoveryDocumentAndTryLogin to process callback if returning from Keycloak
    // This won't redirect automatically on first visit
    this.oauthService.loadDiscoveryDocumentAndTryLogin().then(loggedIn => {
      console.log('SSO: Initialized, logged in:', loggedIn);
    }).catch(err => {
      console.error('SSO: Initialization failed', err);
    });
  }

  login() {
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
