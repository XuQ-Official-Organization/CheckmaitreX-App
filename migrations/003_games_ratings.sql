-- CheckmaîtréX Module Backends Schema (games / ratings / admin audit)
-- Additive only: creates new tables and indexes. No drops, no alterations of
-- existing tables. Intended to run after 001_initial_schema.sql and 002_app_modules.sql.
-- NOT applied by this branch; the owner applies after Neon reconciliation.

-- ============================================
-- CHESS RATINGS (Elo-style, per user)
-- ============================================

-- One row per user. Base rating 1500 when a row is first created.
CREATE TABLE IF NOT EXISTS cmx_ratings (
    user_id TEXT PRIMARY KEY REFERENCES "user"(id) ON DELETE CASCADE,
    rating INTEGER NOT NULL DEFAULT 1500,
    games_played INTEGER NOT NULL DEFAULT 0,
    wins INTEGER NOT NULL DEFAULT 0,
    losses INTEGER NOT NULL DEFAULT 0,
    draws INTEGER NOT NULL DEFAULT 0,
    highest_rating INTEGER NOT NULL DEFAULT 1500,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_cmx_ratings_rating ON cmx_ratings(rating DESC);
CREATE INDEX IF NOT EXISTS idx_cmx_ratings_user_id ON cmx_ratings(user_id);

-- Immutable history of every rating change triggered by a finished game.
CREATE TABLE IF NOT EXISTS cmx_rating_history (
    id TEXT PRIMARY KEY,
    user_id TEXT NOT NULL REFERENCES "user"(id) ON DELETE CASCADE,
    game_id TEXT REFERENCES games(id) ON DELETE SET NULL,
    time_control TEXT NOT NULL,
    rating_before INTEGER NOT NULL,
    rating_after INTEGER NOT NULL,
    change INTEGER NOT NULL,
    result TEXT NOT NULL, -- 'win', 'loss', 'draw' from the perspective of user_id
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_cmx_rating_history_user_id ON cmx_rating_history(user_id);
CREATE INDEX IF NOT EXISTS idx_cmx_rating_history_created_at ON cmx_rating_history(created_at DESC);
CREATE INDEX IF NOT EXISTS idx_cmx_rating_history_game_id ON cmx_rating_history(game_id);

CREATE OR REPLACE FUNCTION update_cmx_ratings_updated_at()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = NOW();
    RETURN NEW;
END;
$$ language 'plpgsql';

DROP TRIGGER IF EXISTS update_cmx_ratings_updated_at ON cmx_ratings;
CREATE TRIGGER update_cmx_ratings_updated_at BEFORE UPDATE ON cmx_ratings
    FOR EACH ROW EXECUTE FUNCTION update_cmx_ratings_updated_at();

-- ============================================
-- ADMIN AUDIT LOG
-- ============================================

-- Immutable append-only log of privileged admin actions.
CREATE TABLE IF NOT EXISTS admin_audit_log (
    id TEXT PRIMARY KEY,
    admin_user_id TEXT NOT NULL REFERENCES "user"(id) ON DELETE CASCADE,
    target_user_id TEXT REFERENCES "user"(id) ON DELETE SET NULL,
    action TEXT NOT NULL, -- e.g. 'role_change', 'user_view', 'stats_view'
    details JSONB, -- context for the action (never passwords or secrets)
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_admin_audit_log_admin_user_id ON admin_audit_log(admin_user_id);
CREATE INDEX IF NOT EXISTS idx_admin_audit_log_created_at ON admin_audit_log(created_at DESC);
CREATE INDEX IF NOT EXISTS idx_admin_audit_log_action ON admin_audit_log(action);
