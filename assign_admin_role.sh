#!/bin/bash

# Acessa o binário kcadm.sh
KCADM="docker compose exec -T keycloak /opt/keycloak/bin/kcadm.sh"

echo "=== Autenticando ==="
$KCADM config credentials --server http://localhost:8080 --realm master --user admin --password admin

echo "=== Atribuindo role admin-cecor ao usuário 'admin' ==="

# 1. Obter ID do cliente lar-client
CLIENT_ID=$($KCADM get clients -r lar-sso -q clientId=lar-client --fields id --format csv --noquotes)

if [ -z "$CLIENT_ID" ]; then
    echo "Erro: Cliente lar-client não encontrado!"
    exit 1
fi

# 2. Obter ID do usuário 'admin' no realm lar-sso
USER_ID=$($KCADM get users -r lar-sso -q username=admin --fields id --format csv --noquotes)

if [ -z "$USER_ID" ]; then
    echo "Erro: Usuário 'admin' não encontrado!"
    exit 1
fi

# 3. Adicionar a role (client-level)
$KCADM add-roles -r lar-sso --uusername admin --cclientid lar-client --rolename admin-cecor

echo "=== Sucesso! Usuário 'admin' agora é um Gestor do CECOR. ==="
echo "Faça logout e login novamente no portal para testar."
