# Integração Local CECOR com Keycloak (Lar SSO)

Este guia descreve como configurar o projeto **CECOR** para utilizar o Keycloak local do **Lar SSO**, evitando o uso do ambiente de produção durante o desenvolvimento.

## 1. Pré-requisitos

Certifique-se de que os containers do Keycloak e MySQL estejam rodando:

```bash
# No diretório do projeto lar-sso
make up-db
```

Verifique se o Keycloak está acessível em: [http://localhost:8081](http://localhost:8081)

## 2. Credenciais de Acesso

- **Console Admin**: [http://localhost:8081/admin](http://localhost:8081/admin)
- **Usuário**: `admin`
- **Senha**: `admin`
- **Realm**: `lar-sso`

## 3. Configuração do Cliente CECOR

O Keycloak local já possui um cliente pré-configurado para o CECOR. Utilize as seguintes credenciais no seu projeto:

| Configuração        | Valor                   |
| :------------------ | :---------------------- |
| **Client ID**       | `cecor-backend`         |
| **Client Secret**   | `cecor-staging-secret`  |
| **Auth Server URL** | `http://localhost:8081` |
| **Realm**           | `lar-sso`               |

## 4. Configuração no Projeto CECOR

### Backend (Exemplo .env)

No arquivo `.env` ou configuração do seu backend CECOR, aponte para o Keycloak local:

```env
KEYCLOAK_URL=http://localhost:8081
KEYCLOAK_REALM=lar-sso
KEYCLOAK_CLIENT_ID=cecor-backend
KEYCLOAK_CLIENT_SECRET=cecor-staging-secret
```

### Frontend (Exemplo Angular/React)

Se o frontend se comunica diretamente com o Keycloak (Flow Authorization Code com PKCE), utilize:

```typescript
export const authConfig = {
  issuer: "http://localhost:8081/realms/lar-sso",
  redirectUri: window.location.origin + "/callback",
  clientId: "cecor-backend",
  responseType: "code",
  scope: "openid profile email",
  // ... outras configurações
};
```

> **Nota**: Certifique-se de que a URL de redirecionamento (`redirectUri`) do seu frontend esteja cadastrada nas _Valid Redirect URIs_ do cliente `cecor-backend` no Keycloak. Se necessário, acesse o painel admin e adicione a URL (ex: `http://localhost:3000/*`).

## 5. Troubleshooting

- **Erro de Conexão**: Verifique se o Docker está rodando e se a porta 8081 não está em uso por outro serviço.
- **Login Inválido**: Verifique se o usuário que você está tentando logar existe no realm `lar-sso` e possui as permissões necessárias.
- **CORS Error**: Verifique as configurações de _Web Origins_ no cliente do Keycloak. Adicione `*` ou a URL específica do seu frontend para desenvolvimento.
