#!/bin/bash

# Acessa o binário kcadm.sh dentro do container
KCADM="docker compose exec -T keycloak /opt/keycloak/bin/kcadm.sh"

echo "=== Autenticando no Keycloak CLI ==="
$KCADM config credentials --server http://localhost:8080 --realm master --user admin --password admin

echo "=== Criando Grupos (CECOR, LAR-MEDIC) ==="
$KCADM create groups -r lar-sso -s name=CECOR
$KCADM create groups -r lar-sso -s name=LAR-MEDIC

echo "=== Criando Roles do Cliente lar-client (admin-cecor, admin-larmedic) ==="
# Obter ID do cliente lar-client
CLIENT_ID=$($KCADM get clients -r lar-sso -q clientId=lar-client --fields id --format csv --noquotes)

if [ -z "$CLIENT_ID" ]; then
    echo "Erro: Cliente lar-client não encontrado!"
    exit 1
fi

$KCADM create clients/$CLIENT_ID/roles -r lar-sso -s name=admin-cecor -s description="Administrador do CECOR"
$KCADM create clients/$CLIENT_ID/roles -r lar-sso -s name=admin-larmedic -s description="Administrador do LAR-MEDIC"

echo "=== Configurando Service Account do lar-client ==="
# A Service Account precisa de permissão para gerenciar usuários (realm-management)
# 1. Obter ID do usuário de serviço (service-account-lar-client)
# SERVICE_USER_ID=$($KCADM get clients/$CLIENT_ID/service-account-user -r lar-sso --fields id --format csv --noquotes)
# Nota: O comando acima falhará se serviceAccountsEnabled não estiver true.

# Vamos garantir que Service Accounts estejam habilitadas
$KCADM update clients/$CLIENT_ID -r lar-sso -s serviceAccountsEnabled=true

# Recupere o ID do usuário de serviço novamente
SERVICE_USER_ID=$($KCADM get clients/$CLIENT_ID/service-account-user -r lar-sso --fields id --format csv --noquotes)

# 2. Obter ID do cliente realm-management
REALM_MGMT_ID=$($KCADM get clients -r lar-sso -q clientId=realm-management --fields id --format csv --noquotes)

# 3. Adicionar roles de manage-users e query-groups para a service account
$KCADM add-roles -r lar-sso --uusername service-account-lar-client --cclientid realm-management --rolename manage-users
$KCADM add-roles -r lar-sso --uusername service-account-lar-client --cclientid realm-management --rolename view-users
$KCADM add-roles -r lar-sso --uusername service-account-lar-client --cclientid realm-management --rolename query-groups

echo "=== Configuração Concluída com Sucesso! ==="
