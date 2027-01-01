-- CheckmaîtréX Application Modules Schema
-- Migration 002: Tables for games, puzzles, notifications, streak, search, ratings, friends, achievements
-- Run this against Neon PostgreSQL database after migration 001

-- ============================================
-- GAMES TABLES
-- ============================================

-- Chess games played by users
CREATE TABLE IF NOT EXISTS games (
    id TEXT PRIMARY KEY,
    user_id TEXT NOT NULL REFERENCES "user"(id) ON DELETE CASCADE,
    opponent_id TEXT REFERENCES "user"(id) ON DELETE SET NULL,
    opponent_name TEXT,
    fen_start TEXT NOT NULL,
    fen_end TEXT,
    pgn TEXT,
    moves JSONB, -- Array of move objects {from, to, san, timestamp}
    result TEXT, -- '1-0', '0-1', '1/2-1/2', null (in progress)
    result_reason TEXT,
    time_control TEXT, -- 'bullet', 'blitz', 'rapid', 'classical', 'daily'
    variant TEXT DEFAULT 'standard',
    rated BOOLEAN DEFAULT TRUE,
    user_color TEXT, -- 'white', 'black', null
    user_rating_before INTEGER,
    user_rating_after INTEGER,
    opponent_rating_before INTEGER,
    opponent_rating_after INTEGER,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_games_user_id ON games(user_id);
CREATE INDEX IF NOT EXISTS idx_games_opponent_id ON games(opponent_id);
CREATE INDEX IF NOT EXISTS idx_games_created_at ON games(created_at);
CREATE INDEX IF NOT EXISTS idx_games_result ON games(result);
CREATE INDEX IF NOT EXISTS idx_games_time_control ON games(time_control);

-- ============================================
-- PUZZLE PROGRESS TABLES
-- ============================================

-- User puzzle solving progress
CREATE TABLE IF NOT EXISTS puzzle_progress (
    id TEXT PRIMARY KEY,
    user_id TEXT NOT NULL REFERENCES "user"(id) ON DELETE CASCADE,
    puzzle_id TEXT NOT NULL,
    region_id TEXT,
    area_id TEXT,
    theme_id TEXT,
    difficulty TEXT,
    solved BOOLEAN DEFAULT FALSE,
    attempts INTEGER DEFAULT 0,
    time_spent_seconds INTEGER,
    hints_used INTEGER DEFAULT 0,
    rating_before INTEGER,
    rating_after INTEGER,
    solved_at TIMESTAMPTZ,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    UNIQUE(user_id, puzzle_id)
);

CREATE INDEX IF NOT EXISTS idx_puzzle_progress_user_id ON puzzle_progress(user_id);
CREATE INDEX IF NOT EXISTS idx_puzzle_progress_puzzle_id ON puzzle_progress(puzzle_id);
CREATE INDEX IF NOT EXISTS idx_puzzle_progress_solved ON puzzle_progress(solved);

-- ============================================
-- NOTIFICATIONS TABLES
-- ============================================

-- User notifications
CREATE TABLE IF NOT EXISTS notifications (
    id TEXT PRIMARY KEY,
    user_id TEXT NOT NULL REFERENCES "user"(id) ON DELETE CASCADE,
    category TEXT NOT NULL,
    title TEXT NOT NULL,
    message TEXT NOT NULL,
    destination TEXT,
    read BOOLEAN NOT NULL DEFAULT FALSE,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    read_at TIMESTAMPTZ
);

CREATE INDEX IF NOT EXISTS idx_notifications_user_id ON notifications(user_id);
CREATE INDEX IF NOT EXISTS idx_notifications_read ON notifications(read);
CREATE INDEX IF NOT EXISTS idx_notifications_created_at ON notifications(created_at);

-- ============================================
-- STREAK TABLES
-- ============================================

-- User streak data
CREATE TABLE IF NOT EXISTS streak_data (
    user_id TEXT PRIMARY KEY REFERENCES "user"(id) ON DELETE CASCADE,
    current_streak INTEGER NOT NULL DEFAULT 0,
    longest_streak INTEGER NOT NULL DEFAULT 0,
    last_successful_action_at TIMESTAMPTZ,
    grace_period_used BOOLEAN NOT NULL DEFAULT FALSE,
    grace_period_available BOOLEAN NOT NULL DEFAULT TRUE,
    milestone_level INTEGER NOT NULL DEFAULT 0,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Streak activity history
CREATE TABLE IF NOT EXISTS streak_activity (
    id TEXT PRIMARY KEY,
    user_id TEXT NOT NULL REFERENCES "user"(id) ON DELETE CASCADE,
    action_type TEXT NOT NULL, -- 'completed_game', 'solved_puzzle', 'completed_lesson', 'completed_training'
    activity_date DATE NOT NULL,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_streak_activity_user_id ON streak_activity(user_id);
CREATE INDEX IF NOT EXISTS idx_streak_activity_date ON streak_activity(activity_date);
CREATE UNIQUE INDEX IF NOT EXISTS idx_streak_activity_unique ON streak_activity(user_id, action_type, activity_date);

-- ============================================
-- FRIENDSHIPS TABLES
-- ============================================

-- User friendships
CREATE TABLE IF NOT EXISTS friendships (
    id TEXT PRIMARY KEY,
    user_id TEXT NOT NULL REFERENCES "user"(id) ON DELETE CASCADE,
    friend_id TEXT NOT NULL REFERENCES "user"(id) ON DELETE CASCADE,
    status TEXT NOT NULL DEFAULT 'pending', -- 'pending', 'accepted', 'blocked'
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    UNIQUE(user_id, friend_id)
);

CREATE INDEX IF NOT EXISTS idx_friendships_user_id ON friendships(user_id);
CREATE INDEX IF NOT EXISTS idx_friendships_friend_id ON friendships(friend_id);
CREATE INDEX IF NOT EXISTS idx_friendships_status ON friendships(status);

-- ============================================
-- ACHIEVEMENTS TABLES
-- ============================================

-- Achievement definitions
CREATE TABLE IF NOT EXISTS achievements (
    id TEXT PRIMARY KEY,
    name TEXT NOT NULL,
    description TEXT NOT NULL,
    category TEXT NOT NULL,
    icon TEXT,
    condition_type TEXT NOT NULL,
    condition_value INTEGER NOT NULL,
    reward_points INTEGER DEFAULT 0,
    is_hidden BOOLEAN DEFAULT FALSE,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- User achievements (unlocked)
CREATE TABLE IF NOT EXISTS user_achievements (
    id TEXT PRIMARY KEY,
    user_id TEXT NOT NULL REFERENCES "user"(id) ON DELETE CASCADE,
    achievement_id TEXT NOT NULL REFERENCES achievements(id) ON DELETE CASCADE,
    unlocked_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    UNIQUE(user_id, achievement_id)
);

CREATE INDEX IF NOT EXISTS idx_user_achievements_user_id ON user_achievements(user_id);
CREATE INDEX IF NOT EXISTS idx_user_achievements_achievement_id ON user_achievements(achievement_id);

-- ============================================
-- USER RATINGS TABLES
-- ============================================

-- User ratings by time control
CREATE TABLE IF NOT EXISTS user_ratings (
    user_id TEXT PRIMARY KEY REFERENCES "user"(id) ON DELETE CASCADE,
    bullet_rating INTEGER DEFAULT 1200,
    blitz_rating INTEGER DEFAULT 1200,
    rapid_rating INTEGER DEFAULT 1200,
    classical_rating INTEGER DEFAULT 1200,
    daily_rating INTEGER DEFAULT 1200,
    puzzle_rating INTEGER DEFAULT 1200,
    games_played INTEGER DEFAULT 0,
    puzzles_solved INTEGER DEFAULT 0,
    lessons_completed INTEGER DEFAULT 0,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Rating history
CREATE TABLE IF NOT EXISTS rating_history (
    id TEXT PRIMARY KEY,
    user_id TEXT NOT NULL REFERENCES "user"(id) ON DELETE CASCADE,
    time_control TEXT NOT NULL,
    rating_before INTEGER NOT NULL,
    rating_after INTEGER NOT NULL,
    change INTEGER NOT NULL,
    game_id TEXT REFERENCES games(id) ON DELETE SET NULL,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_rating_history_user_id ON rating_history(user_id);
CREATE INDEX IF NOT EXISTS idx_rating_history_time_control ON rating_history(time_control);
CREATE INDEX IF NOT EXISTS idx_rating_history_created_at ON rating_history(created_at);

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

CREATE TRIGGER update_games_updated_at BEFORE UPDATE ON games
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_puzzle_progress_updated_at BEFORE UPDATE ON puzzle_progress
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_streak_data_updated_at BEFORE UPDATE ON streak_data
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_friendships_updated_at BEFORE UPDATE ON friendships
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_user_ratings_updated_at BEFORE UPDATE ON user_ratings
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
