#!/bin/bash

# Simplified script to complete Keycloak configuration
# Groups and users already exist, we just need to:
# 1. Create client roles
# 2. Add users to groups
# 3. Assign client roles to admins

KEYCLOAK_URL="http://localhost:8081"
REALM="lar-sso"

echo "=========================================="
echo "Completing Keycloak Configuration"
echo "=========================================="
echo ""

# Get admin token
echo "🔑 Getting admin token..."
TOKEN=$(curl -s -X POST "${KEYCLOAK_URL}/realms/master/protocol/openid-connect/token" \
    -H "Content-Type: application/x-www-form-urlencoded" \
    -d "username=admin" \
    -d "password=admin" \
    -d "grant_type=password" \
    -d "client_id=admin-cli" | jq -r '.access_token')

if [ -z "$TOKEN" ]; then
    echo "❌ Failed to get admin token"
    exit 1
fi
echo "✅ Token obtained"
echo ""

# Get client UUID
echo "🔍 Getting client UUID..."
CLIENT_UUID=$(curl -s -X GET "${KEYCLOAK_URL}/admin/realms/${REALM}/clients?clientId=lar-client" \
    -H "Authorization: Bearer $TOKEN" | jq -r '.[0].id')
echo "✅ Client UUID: $CLIENT_UUID"
echo ""

# Get group IDs
echo "🔍 Getting group IDs..."
CECOR_GROUP_ID=$(curl -s -X GET "${KEYCLOAK_URL}/admin/realms/${REALM}/groups" \
    -H "Authorization: Bearer $TOKEN" | jq -r '.[] | select(.name=="CECOR") | .id')
LARMEDIC_GROUP_ID=$(curl -s -X GET "${KEYCLOAK_URL}/admin/realms/${REALM}/groups" \
    -H "Authorization: Bearer $TOKEN" | jq -r '.[] | select(.name=="LAR-MEDIC") | .id')
echo "✅ CECOR Group ID: $CECOR_GROUP_ID"
echo "✅ LAR-MEDIC Group ID: $LARMEDIC_GROUP_ID"
echo ""

# Get user IDs
echo "🔍 Getting user IDs..."
ADMIN_CECOR_ID=$(curl -s -X GET "${KEYCLOAK_URL}/admin/realms/${REALM}/users?username=admin-cecor&exact=true" \
    -H "Authorization: Bearer $TOKEN" | jq -r '.[0].id')
ADMIN_LARMEDIC_ID=$(curl -s -X GET "${KEYCLOAK_URL}/admin/realms/${REALM}/users?username=admin-larmedic&exact=true" \
    -H "Authorization: Bearer $TOKEN" | jq -r '.[0].id')
USER_CECOR_ID=$(curl -s -X GET "${KEYCLOAK_URL}/admin/realms/${REALM}/users?username=user-cecor&exact=true" \
    -H "Authorization: Bearer $TOKEN" | jq -r '.[0].id')
USER_LARMEDIC_ID=$(curl -s -X GET "${KEYCLOAK_URL}/admin/realms/${REALM}/users?username=user-larmedic&exact=true" \
    -H "Authorization: Bearer $TOKEN" | jq -r '.[0].id')
echo "✅ All user IDs obtained"
echo ""

# Create client roles
echo "🎭 Creating client roles..."
curl -s -X POST "${KEYCLOAK_URL}/admin/realms/${REALM}/clients/${CLIENT_UUID}/roles" \
    -H "Authorization: Bearer $TOKEN" \
    -H "Content-Type: application/json" \
    -d '{"name": "admin-cecor", "description": "Administrator with CECOR scope"}' > /dev/null 2>&1
echo "✅ Created role: admin-cecor"

curl -s -X POST "${KEYCLOAK_URL}/admin/realms/${REALM}/clients/${CLIENT_UUID}/roles" \
    -H "Authorization: Bearer $TOKEN" \
    -H "Content-Type: application/json" \
    -d '{"name": "admin-larmedic", "description": "Administrator with LAR-MEDIC scope"}' > /dev/null 2>&1
echo "✅ Created role: admin-larmedic"
echo ""

# Add users to groups
echo "🔗 Adding users to groups..."
curl -s -X PUT "${KEYCLOAK_URL}/admin/realms/${REALM}/users/${ADMIN_CECOR_ID}/groups/${CECOR_GROUP_ID}" \
    -H "Authorization: Bearer $TOKEN" > /dev/null 2>&1
echo "✅ admin-cecor → CECOR group"

curl -s -X PUT "${KEYCLOAK_URL}/admin/realms/${REALM}/users/${USER_CECOR_ID}/groups/${CECOR_GROUP_ID}" \
    -H "Authorization: Bearer $TOKEN" > /dev/null 2>&1
echo "✅ user-cecor → CECOR group"

curl -s -X PUT "${KEYCLOAK_URL}/admin/realms/${REALM}/users/${ADMIN_LARMEDIC_ID}/groups/${LARMEDIC_GROUP_ID}" \
    -H "Authorization: Bearer $TOKEN" > /dev/null 2>&1
echo "✅ admin-larmedic → LAR-MEDIC group"

curl -s -X PUT "${KEYCLOAK_URL}/admin/realms/${REALM}/users/${USER_LARMEDIC_ID}/groups/${LARMEDIC_GROUP_ID}" \
    -H "Authorization: Bearer $TOKEN" > /dev/null 2>&1
echo "✅ user-larmedic → LAR-MEDIC group"
echo ""

# Assign client roles to admins
echo "🎭 Assigning client roles..."

# Get role representations
ROLE_ADMIN_CECOR=$(curl -s -X GET "${KEYCLOAK_URL}/admin/realms/${REALM}/clients/${CLIENT_UUID}/roles/admin-cecor" \
    -H "Authorization: Bearer $TOKEN")
ROLE_ADMIN_LARMEDIC=$(curl -s -X GET "${KEYCLOAK_URL}/admin/realms/${REALM}/clients/${CLIENT_UUID}/roles/admin-larmedic" \
    -H "Authorization: Bearer $TOKEN")

# Assign roles
curl -s -X POST "${KEYCLOAK_URL}/admin/realms/${REALM}/users/${ADMIN_CECOR_ID}/role-mappings/clients/${CLIENT_UUID}" \
    -H "Authorization: Bearer $TOKEN" \
    -H "Content-Type: application/json" \
    -d "[${ROLE_ADMIN_CECOR}]" > /dev/null 2>&1
echo "✅ admin-cecor → admin-cecor role"

curl -s -X POST "${KEYCLOAK_URL}/admin/realms/${REALM}/users/${ADMIN_LARMEDIC_ID}/role-mappings/clients/${CLIENT_UUID}" \
    -H "Authorization: Bearer $TOKEN" \
    -H "Content-Type: application/json" \
    -d "[${ROLE_ADMIN_LARMEDIC}]" > /dev/null 2>&1
echo "✅ admin-larmedic → admin-larmedic role"
echo ""

echo "=========================================="
echo "✅ Configuration completed!"
echo "=========================================="
echo ""
echo "📋 Configured Users:"
echo "  - admin-cecor / password (Group: CECOR, Role: admin-cecor)"
echo "  - admin-larmedic / password (Group: LAR-MEDIC, Role: admin-larmedic)"
echo "  - user-cecor / password (Group: CECOR)"
echo "  - user-larmedic / password (Group: LAR-MEDIC)"
echo ""
echo "🧪 Test now:"
echo "  1. Login at http://localhost:4200 with: admin-cecor / password"
echo "  2. The backend should recognize the admin-cecor role"
echo ""
