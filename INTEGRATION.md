# Guia de Integração SSO - Sistema CECO

Este guia descreve como integrar o sistema **CECO** com o **Lar SSO** (Keycloak) para autenticação centralizada.

## Visão Geral

O **Lar SSO** atua como o Provedor de Identidade (IdP). O **CECO** será um "Cliente" (Service Provider) que delega a autenticação para o Lar SSO.

Fluxo:
1.  Usuário acessa o CECO.
2.  CECO redireciona para o Lar SSO (Keycloak).
3.  Usuário faz login.
4.  Lar SSO redireciona de volta para o CECO com um código de autorização.
5.  CECO troca o código por tokens (Access Token, ID Token, Refresh Token).

## 1. Configuração no Keycloak

Para que o CECO possa usar o SSO, ele precisa estar registrado como um **Client** no Keycloak.

1.  Acesse o Admin Console: [http://localhost:8081](http://localhost:8081)
2.  Vá em **Clients** > **Create Client**.
3.  Configurações:
    *   **Client ID**: `ceco-frontend` (exemplo)
    *   **Client authentication**: `On` (se for backend-to-backend) ou `Off` (para SPA/Frontend como Angular/React - recomendado `Off` com PKCE)
    *   **Valid redirect URIs**: `http://localhost:SEU_PORTAL_CECO/*` (URL onde o CECO está rodando)
    *   **Web origins**: `http://localhost:SEU_PORTAL_CECO` (para CORS)

> **Nota**: O projeto atual já possui um cliente configurado chamado `lar-client` que pode ser usado como referência ou teste.

## 2. Integração Frontend (Angular)

Se o CECO for feito em Angular, utilize a biblioteca `angular-oauth2-oidc` (a mesma usada neste projeto `lar-sso`).

### Instalação
```bash
npm install angular-oauth2-oidc --save
```

### Configuração (Exemplo)
Crie um arquivo de configuração similar ao `frontend/src/app/sso.config.ts`:

```typescript
import { AuthConfig } from 'angular-oauth2-oidc';

export const authCodeFlowConfig: AuthConfig = {
  // URL do Keycloak (Lar SSO)
  issuer: 'http://localhost:8081/realms/lar-sso',

  // URL do CECO para onde voltar após login
  redirectUri: window.location.origin + '/auth-callback',

  // ID do Cliente criado no Passo 1
  clientId: 'ceco-frontend',

  responseType: 'code',
  scope: 'openid profile email offline_access',
  showDebugInformation: true,
  requireHttps: false,
};
```

### Implementação
No seu componente principal ou serviço de autenticação (veja `frontend/src/app/services/sso.service.ts`):

```typescript
constructor(private oauthService: OAuthService) {
    this.oauthService.configure(authCodeFlowConfig);
    this.oauthService.loadDiscoveryDocumentAndTryLogin();
}

login() {
    this.oauthService.initCodeFlow();
}
```

## 3. Integração Backend

O Backend do CECO deve validar o token recebido do Frontend para proteger as APIs.

### Validação do Token
O backend deve verificar a assinatura do JWT usando a chave pública do Keycloak.

*   **Issuer**: `http://localhost:8081/realms/lar-sso`
*   **JWKS URL**: `http://localhost:8081/realms/lar-sso/protocol/openid-connect/certs`

Veja o exemplo em `backend/main.go` usando a biblioteca `github.com/coreos/go-oidc/v3/oidc`.

## 4. Papéis (Roles)

Os papéis configurados (`Administrador`, `Gestor`, `Professor`, `Aluno`, `Responsável`) virão dentro do token JWT.

No backend, você pode ler as claims do token para autorizar ações:

```json
"realm_access": {
  "roles": [
    "Gestor",
    "offline_access",
    "uma_authorization"
  ]
}
```
