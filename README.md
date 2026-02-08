# Lar SSO

Sistema de Single Sign-On (SSO) com Backend em Go, Frontend em Angular e Keycloak como Identity Provider.

## Tecnologias

*   **Backend**: Go (Gin, go-oidc)
*   **Frontend**: Angular 17
*   **Auth**: Keycloak 23
*   **Database**: MySQL 8.0
*   **Infra**: Docker & Docker Compose

## Pré-requisitos

*   Docker
*   Docker Compose

## Como Executar

1.  **Limpar volumes antigos** (Recomendado se você trocou de banco recentemente):
    ```bash
    docker-compose down -v
    ```

2.  **Subir a aplicação**:
    ```bash
    docker-compose up --build
    ```

    *Aguarde alguns minutos na primeira execução para o Keycloak e o MySQL inicializarem.*

## Acessando a Aplicação

*   **Frontend**: [http://localhost:4200](http://localhost:4200)
*   **Keycloak Admin**: [http://localhost:8081](http://localhost:8081)
    *   Usuário: `admin`
    *   Senha: `admin`
*   **Backend API**: [http://localhost:8080](http://localhost:8080)

## Credenciais de Teste (Keycloak)

O sistema já cria um usuário padrão na inicialização:
*   **Usuário**: `user` / **Senha**: `password` (Role: user)
*   **Usuário**: `administrador` / **Senha**: `password` (Role: Administrador)
*   **Usuário**: `gestor` / **Senha**: `password` (Role: Gestor)
*   **Usuário**: `professor` / **Senha**: `password` (Role: Professor)
*   **Usuário**: `aluno` / **Senha**: `password` (Role: Aluno)
*   **Usuário**: `responsavel` / **Senha**: `password` (Role: Responsável)

## Desenvolvimento

### Estrutura de Pastas
*   `/backend`: Código fonte da API Go.
*   `/frontend`: Código fonte da aplicação Angular.
*   `/database`: Scripts de inicialização do banco de dados.
