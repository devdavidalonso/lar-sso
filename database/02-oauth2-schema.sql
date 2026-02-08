-- This is a simplified schema for fosite.
-- In a real-world scenario, you would use fosite's own SQL migration tools.

CREATE TABLE IF NOT EXISTS oauth2_clients (
    id VARCHAR(255) NOT NULL PRIMARY KEY,
    secret_hash TEXT NOT NULL,
    redirect_uris TEXT NOT NULL, -- Comma-separated
    grant_types TEXT NOT NULL, -- Comma-separated
    response_types TEXT NOT NULL, -- Comma-separated
    scopes TEXT NOT NULL, -- Space-separated
    public BOOLEAN NOT NULL
);

CREATE TABLE IF NOT EXISTS oauth2_auth_codes (
    signature VARCHAR(255) NOT NULL PRIMARY KEY,
    request_id VARCHAR(255) NOT NULL,
    requested_at TIMESTAMP WITH TIME ZONE NOT NULL,
    client_id VARCHAR(255) NOT NULL REFERENCES oauth2_clients(id) ON DELETE CASCADE,
    scopes TEXT NOT NULL,
    granted_scopes TEXT NOT NULL,
    form_data TEXT NOT NULL,
    session_data TEXT NOT NULL,
    active BOOLEAN NOT NULL DEFAULT TRUE
);

CREATE TABLE IF NOT EXISTS oauth2_access_tokens (
    signature VARCHAR(255) NOT NULL PRIMARY KEY,
    request_id VARCHAR(255) NOT NULL,
    client_id VARCHAR(255) NOT NULL REFERENCES oauth2_clients(id) ON DELETE CASCADE,
    scopes TEXT NOT NULL,
    granted_scopes TEXT NOT NULL,
    form_data TEXT NOT NULL,
    session_data TEXT NOT NULL,
    active BOOLEAN NOT NULL DEFAULT TRUE
);

CREATE TABLE IF NOT EXISTS oauth2_refresh_tokens (
    signature VARCHAR(255) NOT NULL PRIMARY KEY,
    request_id VARCHAR(255) NOT NULL,
    client_id VARCHAR(255) NOT NULL REFERENCES oauth2_clients(id) ON DELETE CASCADE,
    scopes TEXT NOT NULL,
    granted_scopes TEXT NOT NULL,
    form_data TEXT NOT NULL,
    session_data TEXT NOT NULL,
    active BOOLEAN NOT NULL DEFAULT TRUE
);

-- Insert the cecor client
-- The secret 'cecor-secret' should be bcrypt-hashed.
-- For now, we will insert a placeholder hash. The application logic will handle hashing.
-- A real hash for 'cecor-secret' looks like: '$2a$10$...'
INSERT INTO oauth2_clients (id, secret_hash, redirect_uris, grant_types, response_types, scopes, public)
VALUES (
    'cecor-client',
    '$2a$10$G.E34G93NB29aT55aT9s9eLd4zYj2Vz0.Vz3Vz4Vz5Vz6Vz7Vz8V', -- Placeholder for bcrypt hash of 'cecor-secret'
    'http://localhost:8081/api/v1/auth/sso/callback',
    'authorization_code,refresh_token',
    'code',
    'openid profile email',
    false
) ON CONFLICT (id) DO NOTHING;
