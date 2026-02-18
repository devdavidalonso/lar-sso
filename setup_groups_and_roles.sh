#!/bin/bash

# Script to configure Keycloak groups, client roles, and scoped admin users
# This enables multi-tenant administration where each admin can only manage their own system's users

KEYCLOAK_URL="http://localhost:8081"
REALM="lar-sso"
ADMIN_USER="admin"
ADMIN_PASSWORD="admin"
CLIENT_ID="lar-client"

echo "=========================================="
echo "Keycloak Groups and Roles Setup"
echo "=========================================="
echo ""

# Function to get admin token
get_admin_token() {
    echo "🔑 Obtaining admin token..."
    TOKEN_RESPONSE=$(curl -s -X POST "${KEYCLOAK_URL}/realms/master/protocol/openid-connect/token" \
        -H "Content-Type: application/x-www-form-urlencoded" \
        -d "username=${ADMIN_USER}" \
        -d "password=${ADMIN_PASSWORD}" \
        -d "grant_type=password" \
        -d "client_id=admin-cli")
    
    ADMIN_TOKEN=$(echo "$TOKEN_RESPONSE" | jq -r '.access_token // empty')
    
    if [ -z "$ADMIN_TOKEN" ]; then
        echo "❌ Failed to obtain admin token"
        echo "Response: $TOKEN_RESPONSE"
        exit 1
    fi
    echo "✅ Admin token obtained"
}

# Function to create group
create_group() {
    local GROUP_NAME=$1
    echo "📁 Creating group: $GROUP_NAME..."
    
    HTTP_CODE=$(curl -s -w "%{http_code}" -o /dev/null -X POST "${KEYCLOAK_URL}/admin/realms/${REALM}/groups" \
        -H "Authorization: Bearer ${ADMIN_TOKEN}" \
        -H "Content-Type: application/json" \
        -d "{\"name\": \"${GROUP_NAME}\"}")
    
    if [ "$HTTP_CODE" -eq 201 ]; then
        echo "✅ Group '$GROUP_NAME' created successfully"
    elif [ "$HTTP_CODE" -eq 409 ]; then
        echo "⚠️  Group '$GROUP_NAME' already exists"
    else
        echo "❌ Failed to create group '$GROUP_NAME' (HTTP $HTTP_CODE)"
    fi
}

# Function to get group ID
get_group_id() {
    local GROUP_NAME=$1
    
    GROUPS=$(curl -s -X GET "${KEYCLOAK_URL}/admin/realms/${REALM}/groups" \
        -H "Authorization: Bearer ${ADMIN_TOKEN}")
    
    GROUP_ID=$(echo "$GROUPS" | jq -r ".[] | select(.name==\"${GROUP_NAME}\") | .id // empty")
    echo "$GROUP_ID"
}

# Function to get client UUID
get_client_uuid() {
    echo "🔍 Finding client UUID for '${CLIENT_ID}'..."
    
    CLIENTS=$(curl -s -X GET "${KEYCLOAK_URL}/admin/realms/${REALM}/clients?clientId=${CLIENT_ID}" \
        -H "Authorization: Bearer ${ADMIN_TOKEN}")
    
    CLIENT_UUID=$(echo "$CLIENTS" | jq -r ".[0].id // empty")
    
    if [ -z "$CLIENT_UUID" ]; then
        echo "❌ Client '${CLIENT_ID}' not found"
        exit 1
    fi
    echo "✅ Client UUID: $CLIENT_UUID"
    echo "$CLIENT_UUID"
}

# Function to create client role
create_client_role() {
    local CLIENT_UUID=$1
    local ROLE_NAME=$2
    local ROLE_DESC=$3
    
    echo "🎭 Creating client role: $ROLE_NAME..."
    
    HTTP_CODE=$(curl -s -w "%{http_code}" -o /dev/null -X POST "${KEYCLOAK_URL}/admin/realms/${REALM}/clients/${CLIENT_UUID}/roles" \
        -H "Authorization: Bearer ${ADMIN_TOKEN}" \
        -H "Content-Type: application/json" \
        -d "{\"name\": \"${ROLE_NAME}\", \"description\": \"${ROLE_DESC}\"}")
    
    if [ "$HTTP_CODE" -eq 201 ]; then
        echo "✅ Client role '$ROLE_NAME' created successfully"
    elif [ "$HTTP_CODE" -eq 409 ]; then
        echo "⚠️  Client role '$ROLE_NAME' already exists"
    else
        echo "❌ Failed to create client role '$ROLE_NAME' (HTTP $HTTP_CODE)"
    fi
}

# Function to create user
create_user() {
    local USERNAME=$1
    local PASSWORD=$2
    local FIRST_NAME=$3
    local LAST_NAME=$4
    
    echo "👤 Creating user: $USERNAME..."
    
    HTTP_CODE=$(curl -s -w "%{http_code}" -o /dev/null -X POST "${KEYCLOAK_URL}/admin/realms/${REALM}/users" \
        -H "Authorization: Bearer ${ADMIN_TOKEN}" \
        -H "Content-Type: application/json" \
        -d "{
            \"username\": \"${USERNAME}\",
            \"firstName\": \"${FIRST_NAME}\",
            \"lastName\": \"${LAST_NAME}\",
            \"enabled\": true,
            \"emailVerified\": true,
            \"credentials\": [{
                \"type\": \"password\",
                \"value\": \"${PASSWORD}\",
                \"temporary\": false
            }]
        }")
    
    if [ "$HTTP_CODE" -eq 201 ]; then
        echo "✅ User '$USERNAME' created successfully"
    elif [ "$HTTP_CODE" -eq 409 ]; then
        echo "⚠️  User '$USERNAME' already exists"
    else
        echo "❌ Failed to create user '$USERNAME' (HTTP $HTTP_CODE)"
    fi
}

# Function to get user ID
get_user_id() {
    local USERNAME=$1
    
    USERS=$(curl -s -X GET "${KEYCLOAK_URL}/admin/realms/${REALM}/users?username=${USERNAME}&exact=true" \
        -H "Authorization: Bearer ${ADMIN_TOKEN}")
    
    USER_ID=$(echo "$USERS" | jq -r ".[0].id // empty")
    echo "$USER_ID"
}

# Function to add user to group
add_user_to_group() {
    local USERNAME=$1
    local GROUP_NAME=$2
    
    echo "🔗 Adding user '$USERNAME' to group '$GROUP_NAME'..."
    
    USER_ID=$(get_user_id "$USERNAME")
    GROUP_ID=$(get_group_id "$GROUP_NAME")
    
    if [ -z "$USER_ID" ] || [ -z "$GROUP_ID" ]; then
        echo "❌ Failed to find user or group (USER_ID=$USER_ID, GROUP_ID=$GROUP_ID)"
        return
    fi
    
    HTTP_CODE=$(curl -s -w "%{http_code}" -o /dev/null -X PUT "${KEYCLOAK_URL}/admin/realms/${REALM}/users/${USER_ID}/groups/${GROUP_ID}" \
        -H "Authorization: Bearer ${ADMIN_TOKEN}")
    
    if [ "$HTTP_CODE" -eq 204 ]; then
        echo "✅ User '$USERNAME' added to group '$GROUP_NAME'"
    else
        echo "❌ Failed to add user to group (HTTP $HTTP_CODE)"
    fi
}

# Function to assign client role to user
assign_client_role() {
    local USERNAME=$1
    local CLIENT_UUID=$2
    local ROLE_NAME=$3
    
    echo "🎭 Assigning client role '$ROLE_NAME' to user '$USERNAME'..."
    
    USER_ID=$(get_user_id "$USERNAME")
    
    if [ -z "$USER_ID" ]; then
        echo "❌ User not found"
        return
    fi
    
    # Get role representation
    ROLE=$(curl -s -X GET "${KEYCLOAK_URL}/admin/realms/${REALM}/clients/${CLIENT_UUID}/roles/${ROLE_NAME}" \
        -H "Authorization: Bearer ${ADMIN_TOKEN}")
    
    # Assign role
    HTTP_CODE=$(curl -s -w "%{http_code}" -o /dev/null -X POST "${KEYCLOAK_URL}/admin/realms/${REALM}/users/${USER_ID}/role-mappings/clients/${CLIENT_UUID}" \
        -H "Authorization: Bearer ${ADMIN_TOKEN}" \
        -H "Content-Type: application/json" \
        -d "[${ROLE}]")
    
    if [ "$HTTP_CODE" -eq 204 ]; then
        echo "✅ Client role '$ROLE_NAME' assigned to '$USERNAME'"
    else
        echo "❌ Failed to assign client role (HTTP $HTTP_CODE)"
    fi
}

# Main execution
echo "Step 1: Getting admin token"
get_admin_token
echo ""

echo "Step 2: Creating groups"
create_group "CECOR"
create_group "LAR-MEDIC"
echo ""

echo "Step 3: Getting client UUID"
CLIENT_UUID=$(get_client_uuid)
echo ""

echo "Step 4: Creating client roles"
create_client_role "$CLIENT_UUID" "admin-cecor" "Administrator with CECOR scope"
create_client_role "$CLIENT_UUID" "admin-larmedic" "Administrator with LAR-MEDIC scope"
echo ""

echo "Step 5: Creating admin users"
create_user "admin-cecor" "password" "Admin" "CECOR"
create_user "admin-larmedic" "password" "Admin" "LAR-MEDIC"
echo ""

echo "Step 6: Creating test users"
create_user "user-cecor" "password" "User" "CECOR"
create_user "user-larmedic" "password" "User" "LAR-MEDIC"
echo ""

echo "Step 7: Adding users to groups"
add_user_to_group "admin-cecor" "CECOR"
add_user_to_group "user-cecor" "CECOR"
add_user_to_group "admin-larmedic" "LAR-MEDIC"
add_user_to_group "user-larmedic" "LAR-MEDIC"
echo ""

echo "Step 8: Assigning client roles to admins"
assign_client_role "admin-cecor" "$CLIENT_UUID" "admin-cecor"
assign_client_role "admin-larmedic" "$CLIENT_UUID" "admin-larmedic"
echo ""

echo "=========================================="
echo "✅ Setup completed successfully!"
echo "=========================================="
echo ""
echo "📋 Created Users:"
echo "  - admin-cecor / password (Group: CECOR, Role: admin-cecor)"
echo "  - admin-larmedic / password (Group: LAR-MEDIC, Role: admin-larmedic)"
echo "  - user-cecor / password (Group: CECOR)"
echo "  - user-larmedic / password (Group: LAR-MEDIC)"
echo ""
echo "🧪 Test the setup:"
echo "  1. Login at http://localhost:4200 with admin-cecor"
echo "  2. Call GET /api/users - should only see CECOR users"
echo ""
