import { AuthConfig } from 'angular-oauth2-oidc';

export const authCodeFlowConfig: AuthConfig = {
  // Url of the Identity Provider
  issuer: 'http://localhost:8081/realms/lar-sso',

  // URL of the SPA to redirect the user to after login
  redirectUri: window.location.origin + '/auth-callback',

  // The SPA's id. The SPA is registerd with this id at the auth-server
  clientId: 'lar-client',

  // Just needed if your auth server demands a secret. In general, this
  // is a sign that the auth server is not configured with SPAs in mind
  // and it's better to use a public client.
  // dummyClientSecret: 'secret',

  responseType: 'code',

  // set the scope for the permissions the client should request
  // The first four are defined by OIDC.
  // Important: Request offline_access to get a refresh token
  // The api scope is a usecase specific one
  scope: 'openid profile email offline_access',

  showDebugInformation: true,
  requireHttps: false, // Important for localhost
};
