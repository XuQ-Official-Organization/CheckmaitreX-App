-- CMX Account Database Schema for Neon PostgreSQL
-- Version: 1.0.0
-- Description: Initial schema for CMX Account system with Better Auth integration

-- Enable UUID extension
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- ============================================================
-- Better Auth Tables (managed by Better Auth)
-- These are created automatically by Better Auth migrations
-- ============================================================

-- Better Auth User table (extended with CMX fields)
-- CREATE TABLE "user" (
--     id TEXT PRIMARY KEY,
--     email TEXT UNIQUE NOT NULL,
--     email_verified BOOLEAN DEFAULT FALSE,
--     name TEXT UNIQUE NOT NULL,  -- username
--     password_hash TEXT NOT NULL,
--     cmx_player_id TEXT UNIQUE NOT NULL,
--     account_status TEXT NOT NULL DEFAULT 'pending_verification',
--     verified_badge BOOLEAN DEFAULT FALSE,
--     created_at TIMESTAMPTZ DEFAULT NOW(),
--     updated_at TIMESTAMPTZ DEFAULT NOW()
-- );

-- Better Auth Session table
-- CREATE TABLE "session" (
--     id TEXT PRIMARY KEY,
--     user_id TEXT REFERENCES "user"(id) ON DELETE CASCADE,
--     token TEXT UNIQUE NOT NULL,
--     expires_at TIMESTAMPTZ NOT NULL,
--     ip_address TEXT,
--     user_agent TEXT,
--     created_at TIMESTAMPTZ DEFAULT NOW(),
--     updated_at TIMESTAMPTZ DEFAULT NOW()
-- );

-- Better Auth Account table (OAuth)
-- CREATE TABLE "account" (
--     id TEXT PRIMARY KEY,
--     user_id TEXT REFERENCES "user"(id) ON DELETE CASCADE,
--     provider_id TEXT NOT NULL,
--     provider_user_id TEXT NOT NULL,
--     access_token TEXT,
--     refresh_token TEXT,
--     UNIQUE(provider_id, provider_user_id)
-- );

-- Better Auth Verification Token table
-- CREATE TABLE "verification_token" (
--     id TEXT PRIMARY KEY,
--     identifier TEXT NOT NULL,
--     token TEXT UNIQUE NOT NULL,
--     expires_at TIMESTAMPTZ NOT NULL,
--     type TEXT NOT NULL,
--     UNIQUE(identifier, token)
-- );

-- ============================================================
-- CMX Application Tables
-- ============================================================

-- 1. cmx_accounts - Core account table (extends Better Auth user)
-- Uses TEXT for user_id to match Better Auth's TEXT primary key
CREATE TABLE cmx_accounts (
    user_id TEXT PRIMARY KEY REFERENCES "user"(id) ON DELETE CASCADE,
    cmx_player_id VARCHAR(20) UNIQUE NOT NULL,
    username VARCHAR(50) UNIQUE NOT NULL,
    chess_title VARCHAR(50),
    email VARCHAR(254) UNIQUE NOT NULL,
    account_status VARCHAR(30) NOT NULL DEFAULT 'pending_verification',
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    verified_badge BOOLEAN NOT NULL DEFAULT FALSE,
    country_code CHAR(2)
);

-- 2. cmx_account_identities - Provider identity mappings (non-Better-Auth providers)
-- Uses TEXT for user_id to match Better Auth's TEXT primary key
CREATE TABLE cmx_account_identities (
    identity_id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    user_id TEXT NOT NULL REFERENCES "user"(id) ON DELETE CASCADE,
    provider VARCHAR(50) NOT NULL,  -- 'google', 'chesscom', 'lichess', etc.
    provider_uid VARCHAR(255) NOT NULL,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    UNIQUE(provider, provider_uid)
);

-- 3. cmx_auth_operations - Idempotent operations tracking
-- Uses TEXT for user_id to match Better Auth's TEXT primary key
CREATE TABLE cmx_auth_operations (
    operation_id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    user_id TEXT REFERENCES "user"(id) ON DELETE SET NULL,
    operation_type VARCHAR(30) NOT NULL,  -- 'register', 'login', 'email_verify', 'password_reset', 'logout', 'logout_all'
    idempotency_key_hash VARCHAR(64) NOT NULL,
    request_fingerprint VARCHAR(255) NOT NULL,
    operation_status VARCHAR(20) NOT NULL DEFAULT 'pending',  -- pending, completed, failed, compensated
    result_reference VARCHAR(255),
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    expires_at TIMESTAMPTZ NOT NULL
);

-- 4. cmx_auth_events - Audit events
-- Uses TEXT for user_id to match Better Auth's TEXT primary key
CREATE TABLE cmx_auth_events (
    event_id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    user_id TEXT REFERENCES "user"(id) ON DELETE SET NULL,
    event_type VARCHAR(30) NOT NULL,  -- 'register', 'login', 'logout', 'email_verify', 'password_reset', 'session_refresh', 'session_revoked', 'turnstile_failed', 'rate_limited'
    outcome VARCHAR(20) NOT NULL,  -- 'success', 'failure', 'partial'
    occurred_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    request_id UUID NOT NULL DEFAULT uuid_generate_v4(),
    ip_prefix_hash VARCHAR(64) NOT NULL,
    metadata_json JSONB
);

-- 5. rate_limit - Rate limiting counters
CREATE TABLE rate_limit (
    key VARCHAR(255) NOT NULL,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    PRIMARY KEY (key, created_at)
);

-- ============================================================
-- Indexes
-- ============================================================

CREATE INDEX idx_cmx_accounts_email ON cmx_accounts(email);
CREATE INDEX idx_cmx_accounts_username ON cmx_accounts(username);
CREATE INDEX idx_cmx_accounts_player_id ON cmx_accounts(cmx_player_id);
CREATE INDEX idx_cmx_account_identities_user_id ON cmx_account_identities(user_id);
CREATE INDEX idx_cmx_account_identities_provider_uid ON cmx_account_identities(provider, provider_uid);
CREATE INDEX idx_cmx_auth_operations_user_id ON cmx_auth_operations(user_id);
CREATE INDEX idx_cmx_auth_operations_idempotency_key ON cmx_auth_operations(idempotency_key_hash);
CREATE INDEX idx_cmx_auth_operations_status ON cmx_auth_operations(operation_status);
CREATE INDEX idx_cmx_auth_events_user_id ON cmx_auth_events(user_id);
CREATE INDEX idx_cmx_auth_events_type ON cmx_auth_events(event_type);
CREATE INDEX idx_cmx_auth_events_occurred_at ON cmx_auth_events(occurred_at);
CREATE INDEX idx_rate_limit_key_created ON rate_limit(key, created_at);

-- ============================================================
-- Triggers for updated_at
-- ============================================================

CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = NOW();
    RETURN NEW;
END;
$$ language 'plpgsql';

CREATE TRIGGER update_cmx_accounts_updated_at
    BEFORE UPDATE ON cmx_accounts
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_cmx_auth_operations_updated_at
    BEFORE UPDATE ON cmx_auth_operations
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

-- ============================================================
-- Helper Functions
-- ============================================================

-- Hash IP prefix for privacy-preserving audit logs
CREATE OR REPLACE FUNCTION hash_ip_prefix(ip TEXT) RETURNS TEXT AS $$
DECLARE
    prefix TEXT;
BEGIN
    IF ip LIKE '%:%' THEN
        -- IPv6: first 64 bits (first 4 groups)
        prefix := (SELECT string_agg(part, ':' ORDER BY idx) FROM (
            SELECT part, row_number() OVER () as idx FROM regexp_split_to_table(ip, ':') AS part
        ) sub WHERE idx <= 4);
    ELSE
        -- IPv4: first 2 octets
        prefix := (SELECT string_agg(part, '.' ORDER BY idx) FROM (
            SELECT part, row_number() OVER () as idx FROM regexp_split_to_table(ip, '\.') AS part
        ) sub WHERE idx <= 2);
    END IF;
    RETURN encode(sha256(prefix::bytea), 'hex');
END;
$$ LANGUAGE plpgsql IMMUTABLE;

-- Generate CMX Player ID
CREATE OR REPLACE FUNCTION generate_cmx_player_id() RETURNS TEXT AS $$
DECLARE
    chars TEXT := 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789';
    result TEXT := 'CMX-';
    i INT;
BEGIN
    FOR i IN 1..6 LOOP
        result := result || substr(chars, floor(random() * 36)::int + 1, 1);
    END LOOP;
    RETURN result;
END;
$$ LANGUAGE plpgsql VOLATILE;