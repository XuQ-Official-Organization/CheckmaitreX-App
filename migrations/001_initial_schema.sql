-- CheckmaîtréX Database Schema
-- Based on auth-api implementation (Better Auth style with CMX extensions)
-- Run this against Neon PostgreSQL database

-- Enable UUID extension
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- ============================================
-- BETTER AUTH STYLE TABLES
-- ============================================

-- Users table
CREATE TABLE IF NOT EXISTS "user" (
    id TEXT PRIMARY KEY,
    name TEXT NOT NULL,
    email TEXT NOT NULL UNIQUE,
    "emailVerified" BOOLEAN NOT NULL DEFAULT FALSE,
    username TEXT UNIQUE,
    "cmxPlayerId" TEXT UNIQUE,
    "accountStatus" TEXT NOT NULL DEFAULT 'pending_verification',
    "verifiedBadge" BOOLEAN NOT NULL DEFAULT FALSE,
    role TEXT NOT NULL DEFAULT 'user',
    "usernameChangedAt" TIMESTAMPTZ,
    "firstNameChangedAt" TIMESTAMPTZ,
    "lastNameChangedAt" TIMESTAMPTZ,
    "createdAt" TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    "updatedAt" TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Accounts table (for credentials, OAuth, etc.)
CREATE TABLE IF NOT EXISTS account (
    id TEXT PRIMARY KEY,
    "accountId" TEXT NOT NULL,
    "providerId" TEXT NOT NULL,
    "userId" TEXT NOT NULL REFERENCES "user"(id) ON DELETE CASCADE,
    password TEXT, -- For email/password provider
    "createdAt" TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    "updatedAt" TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    UNIQUE("providerId", "accountId")
);

-- Sessions table
CREATE TABLE IF NOT EXISTS session (
    id TEXT PRIMARY KEY,
    "userId" TEXT NOT NULL REFERENCES "user"(id) ON DELETE CASCADE,
    token TEXT NOT NULL UNIQUE,
    "expiresAt" TIMESTAMPTZ NOT NULL,
    "createdAt" TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    "updatedAt" TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Verification table (for email verification, password reset, pending registrations)
CREATE TABLE IF NOT EXISTS verification (
    id TEXT PRIMARY KEY,
    identifier TEXT NOT NULL, -- email
    value TEXT NOT NULL, -- token or JSON data
    "expiresAt" TIMESTAMPTZ NOT NULL,
    "createdAt" TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    "updatedAt" TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- ============================================
-- CMX-SPECIFIC TABLES
-- ============================================

-- CMX Accounts table (extends user with chess-specific data)
CREATE TABLE IF NOT EXISTS cmx_accounts (
    user_id TEXT PRIMARY KEY REFERENCES "user"(id) ON DELETE CASCADE,
    cmx_player_id TEXT NOT NULL UNIQUE,
    username TEXT NOT NULL UNIQUE,
    email TEXT NOT NULL UNIQUE,
    first_name TEXT,
    last_name TEXT,
    password_hash TEXT, -- Legacy support
    account_status TEXT NOT NULL DEFAULT 'pending_verification',
    verified_badge BOOLEAN NOT NULL DEFAULT FALSE,
    country_code TEXT,
    last_login TIMESTAMPTZ,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- CMX Sessions table (legacy - used by api/ routes)
CREATE TABLE IF NOT EXISTS cmx_sessions (
    id SERIAL PRIMARY KEY,
    session_token TEXT NOT NULL UNIQUE,
    refresh_token TEXT NOT NULL UNIQUE,
    user_id TEXT NOT NULL, -- References cmx_accounts.user_id
    expires_at TIMESTAMPTZ NOT NULL,
    refresh_expires_at TIMESTAMPTZ NOT NULL,
    revoked BOOLEAN NOT NULL DEFAULT FALSE,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- ============================================
-- INDEXES
-- ============================================

-- User indexes
CREATE INDEX IF NOT EXISTS idx_user_email ON "user"(email);
CREATE INDEX IF NOT EXISTS idx_user_username ON "user"(username);
CREATE INDEX IF NOT EXISTS idx_user_cmx_player_id ON "user"("cmxPlayerId");

-- Account indexes
CREATE INDEX IF NOT EXISTS idx_account_user_id ON account("userId");
CREATE INDEX IF NOT EXISTS idx_account_provider ON account("providerId", "accountId");

-- Session indexes
CREATE INDEX IF NOT EXISTS idx_session_user_id ON session("userId");
CREATE INDEX IF NOT EXISTS idx_session_token ON session(token);
CREATE INDEX IF NOT EXISTS idx_session_expires ON session("expiresAt");

-- Verification indexes
CREATE INDEX IF NOT EXISTS idx_verification_identifier ON verification(identifier);
CREATE INDEX IF NOT EXISTS idx_verification_expires ON verification("expiresAt");

-- CMX Accounts indexes
CREATE INDEX IF NOT EXISTS idx_cmx_accounts_email ON cmx_accounts(email);
CREATE INDEX IF NOT EXISTS idx_cmx_accounts_username ON cmx_accounts(username);
CREATE INDEX IF NOT EXISTS idx_cmx_accounts_cmx_player_id ON cmx_accounts(cmx_player_id);

-- CMX Sessions indexes
CREATE INDEX IF NOT EXISTS idx_cmx_sessions_session_token ON cmx_sessions(session_token);
CREATE INDEX IF NOT EXISTS idx_cmx_sessions_refresh_token ON cmx_sessions(refresh_token);
CREATE INDEX IF NOT EXISTS idx_cmx_sessions_user_id ON cmx_sessions(user_id);
CREATE INDEX IF NOT EXISTS idx_cmx_sessions_expires ON cmx_sessions(expires_at);

-- ============================================
-- UPDATED_AT TRIGGERS
-- ============================================

CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
    NEW."updatedAt" = NOW();
    RETURN NEW;
END;
$$ language 'plpgsql';

DROP TRIGGER IF EXISTS update_user_updated_at ON "user";
CREATE TRIGGER update_user_updated_at BEFORE UPDATE ON "user"
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

DROP TRIGGER IF EXISTS update_account_updated_at ON account;
CREATE TRIGGER update_account_updated_at BEFORE UPDATE ON account
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

DROP TRIGGER IF EXISTS update_session_updated_at ON session;
CREATE TRIGGER update_session_updated_at BEFORE UPDATE ON session
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

DROP TRIGGER IF EXISTS update_verification_updated_at ON verification;
CREATE TRIGGER update_verification_updated_at BEFORE UPDATE ON verification
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE OR REPLACE FUNCTION update_cmx_accounts_updated_at()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = NOW();
    RETURN NEW;
END;
$$ language 'plpgsql';

DROP TRIGGER IF EXISTS update_cmx_accounts_updated_at ON cmx_accounts;
CREATE TRIGGER update_cmx_accounts_updated_at BEFORE UPDATE ON cmx_accounts
    FOR EACH ROW EXECUTE FUNCTION update_cmx_accounts_updated_at();

DROP TRIGGER IF EXISTS update_cmx_sessions_updated_at ON cmx_sessions;
CREATE TRIGGER update_cmx_sessions_updated_at BEFORE UPDATE ON cmx_sessions
    FOR EACH ROW EXECUTE FUNCTION update_cmx_accounts_updated_at();
-- Ensure first_name/last_name columns exist on already-deployed cmx_accounts
ALTER TABLE cmx_accounts ADD COLUMN IF NOT EXISTS first_name TEXT;
ALTER TABLE cmx_accounts ADD COLUMN IF NOT EXISTS last_name TEXT;

-- Ensure change-cooldown columns exist on already-deployed "user" table
ALTER TABLE "user" ADD COLUMN IF NOT EXISTS "usernameChangedAt" TIMESTAMPTZ;
ALTER TABLE "user" ADD COLUMN IF NOT EXISTS "firstNameChangedAt" TIMESTAMPTZ;
ALTER TABLE "user" ADD COLUMN IF NOT EXISTS "lastNameChangedAt" TIMESTAMPTZ;
