#!/bin/bash

# Acessa o binário kcadm.sh
KCADM="docker compose exec -T keycloak /opt/keycloak/bin/kcadm.sh"

echo "=== Autenticando ==="
$KCADM config credentials --server http://localhost:8080 --realm master --user admin --password admin

echo "=== Concedendo e.g. manage-users para service-account-cecor-backend ==="

# 1. Recuperar ID do usuario de serviço do cecor-backend
# Primeiro obtemos o ID do cliente
CLIENT_ID=$($KCADM get clients -r lar-sso -q clientId=cecor-backend --fields id --format csv --noquotes)

if [ -z "$CLIENT_ID" ]; then
    echo "Erro: Cliente cecor-backend não encontrado!"
    exit 1
fi

# Recuperar User ID da Service Account
SA_USER_ID=$($KCADM get clients/$CLIENT_ID/service-account-user -r lar-sso --fields id --format csv --noquotes)

if [ -z "$SA_USER_ID" ]; then
    echo "Erro: Service Account user não encontrado para cecor-backend (verifique se serviceAccountsEnabled=true)"
    exit 1
fi

echo "Service Account User ID: $SA_USER_ID"

# 2. Adicionar roles de realm-management
$KCADM add-roles -r lar-sso --uusername service-account-cecor-backend --cclientid realm-management --rolename manage-users
$KCADM add-roles -r lar-sso --uusername service-account-cecor-backend --cclientid realm-management --rolename view-users
$KCADM add-roles -r lar-sso --uusername service-account-cecor-backend --cclientid realm-management --rolename query-groups

echo "=== Permissões atualizadas para cecor-backend! ==="
