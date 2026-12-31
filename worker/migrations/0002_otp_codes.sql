-- CMX email-verification OTPs
-- Run after 0001_initial_schema.sql. The worker also runs CREATE TABLE IF NOT
-- EXISTS lazily so a fresh deploy is self-healing.

CREATE TABLE IF NOT EXISTS cmx_otp_codes (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id TEXT NOT NULL REFERENCES "user"(id) ON DELETE CASCADE,
    email TEXT NOT NULL,
    code_hash TEXT NOT NULL,
    purpose TEXT NOT NULL DEFAULT 'email_verification',
    attempts INTEGER NOT NULL DEFAULT 0,
    expires_at TIMESTAMPTZ NOT NULL,
    consumed_at TIMESTAMPTZ,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_cmx_otp_user_lookup
    ON cmx_otp_codes (user_id, purpose, consumed_at, created_at DESC);

CREATE INDEX IF NOT EXISTS idx_cmx_otp_email_lookup
    ON cmx_otp_codes (email, purpose, consumed_at, created_at DESC);
