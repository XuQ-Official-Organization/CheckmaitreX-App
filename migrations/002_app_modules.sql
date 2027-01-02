-- CheckmaîtréX Application Modules Schema
-- Run after 001_initial_schema.sql
-- This adds tables for notifications, profile journey, highlights, ratings, puzzles, games, streaks, search, and assistant

-- ============================================
-- NOTIFICATIONS
-- ============================================

CREATE TABLE IF NOT EXISTS notifications (
    id TEXT PRIMARY KEY,
    user_id TEXT NOT NULL REFERENCES "user"(id) ON DELETE CASCADE,
    category TEXT NOT NULL,
    title TEXT NOT NULL,
    message TEXT NOT NULL,
    icon_key TEXT NOT NULL, -- Maps to frontend icon (e.g., 'Swords', 'Users', 'Trophy')
    destination TEXT NOT NULL, -- Internal route (e.g., '/play', '/profile')
    read BOOLEAN NOT NULL DEFAULT FALSE,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    expires_at TIMESTAMPTZ NOT NULL DEFAULT (NOW() + INTERVAL '30 days')
);

CREATE INDEX IF NOT EXISTS idx_notifications_user_id ON notifications(user_id);
CREATE INDEX IF NOT EXISTS idx_notifications_read ON notifications(user_id, read) WHERE read = FALSE;
CREATE INDEX IF NOT EXISTS idx_notifications_created_at ON notifications(created_at);
CREATE INDEX IF NOT EXISTS idx_notifications_expires ON notifications(expires_at);

-- Trigger for updated_at (not needed for notifications as they're immutable)

-- ============================================
-- PUZZLE PROGRESS & STATISTICS
-- ============================================

CREATE TABLE IF NOT EXISTS puzzle_regions (
    id TEXT PRIMARY KEY, -- e.g., 'region-01'
    name TEXT NOT NULL,
    description TEXT,
    unlock_order INTEGER NOT NULL DEFAULT 0,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS puzzle_areas (
    id TEXT PRIMARY KEY, -- e.g., 'region-01-area-01'
    region_id TEXT NOT NULL REFERENCES puzzle_regions(id) ON DELETE CASCADE,
    name TEXT NOT NULL,
    theme TEXT NOT NULL, -- Maps to theme category
    difficulty INTEGER NOT NULL DEFAULT 1, -- 1-10
    unlock_order INTEGER NOT NULL DEFAULT 0,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS puzzle_themes (
    id TEXT PRIMARY KEY, -- e.g., 'checkmate', 'fork', 'pin'
    name TEXT NOT NULL,
    description TEXT,
    category TEXT NOT NULL, -- tactical, strategic, endgame, etc.
    icon_key TEXT,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS puzzles (
    id TEXT PRIMARY KEY,
    area_id TEXT NOT NULL REFERENCES puzzle_areas(id) ON DELETE CASCADE,
    theme_id TEXT NOT NULL REFERENCES puzzle_themes(id) ON DELETE CASCADE,
    fen TEXT NOT NULL,
    solution TEXT NOT NULL, -- JSON array of moves
    difficulty INTEGER NOT NULL DEFAULT 1, -- 1-10
    rating INTEGER NOT NULL DEFAULT 1000, -- Estimated puzzle rating
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS user_puzzle_progress (
    user_id TEXT NOT NULL REFERENCES "user"(id) ON DELETE CASCADE,
    puzzle_id TEXT NOT NULL REFERENCES puzzles(id) ON DELETE CASCADE,
    solved BOOLEAN NOT NULL DEFAULT FALSE,
    attempts INTEGER NOT NULL DEFAULT 0,
    best_time_ms INTEGER, -- Best solve time in milliseconds
    first_solved_at TIMESTAMPTZ,
    last_attempt_at TIMESTAMPTZ,
    PRIMARY KEY (user_id, puzzle_id)
);

CREATE TABLE IF NOT EXISTS user_puzzle_stats (
    user_id TEXT PRIMARY KEY REFERENCES "user"(id) ON DELETE CASCADE,
    total_solved INTEGER NOT NULL DEFAULT 0,
    total_attempts INTEGER NOT NULL DEFAULT 0,
    current_streak INTEGER NOT NULL DEFAULT 0,
    longest_streak INTEGER NOT NULL DEFAULT 0,
    streak_last_date DATE, -- Last date a puzzle was solved
    streak_frozen BOOLEAN NOT NULL DEFAULT FALSE,
    streak_freeze_count INTEGER NOT NULL DEFAULT 0,
    daily_puzzle_solved BOOLEAN NOT NULL DEFAULT FALSE,
    daily_puzzle_date DATE, -- Date of last daily puzzle
    puzzle_rush_best INTEGER NOT NULL DEFAULT 0, -- Best puzzle rush score
    puzzle_storm_best INTEGER NOT NULL DEFAULT 0, -- Best puzzle storm score
    battle_rating INTEGER NOT NULL DEFAULT 1000, -- Puzzle battle rating
    turbo_rating INTEGER NOT NULL DEFAULT 1000, -- Puzzle turbo rating
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_puzzles_area_id ON puzzles(area_id);
CREATE INDEX IF NOT EXISTS idx_puzzles_theme_id ON puzzles(theme_id);
CREATE INDEX IF NOT EXISTS idx_puzzles_rating ON puzzles(rating);
CREATE INDEX IF NOT EXISTS idx_user_puzzle_progress_user_id ON user_puzzle_progress(user_id);
CREATE INDEX IF NOT EXISTS idx_user_puzzle_progress_solved ON user_puzzle_progress(user_id, solved) WHERE solved = TRUE;

CREATE OR REPLACE FUNCTION update_user_puzzle_stats_updated_at()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = NOW();
    RETURN NEW;
END;
$$ language 'plpgsql';

DROP TRIGGER IF EXISTS update_user_puzzle_stats_updated_at ON user_puzzle_stats;
CREATE TRIGGER update_user_puzzle_stats_updated_at BEFORE UPDATE ON user_puzzle_stats
    FOR EACH ROW EXECUTE FUNCTION update_user_puzzle_stats_updated_at();

-- ============================================
-- GAME RECORDS
-- ============================================

CREATE TABLE IF NOT EXISTS games (
    id TEXT PRIMARY KEY,
    white_user_id TEXT REFERENCES "user"(id) ON DELETE SET NULL,
    black_user_id TEXT REFERENCES "user"(id) ON DELETE SET NULL,
    white_username TEXT,
    black_username TEXT,
    white_rating INTEGER,
    black_rating INTEGER,
    white_rating_change INTEGER,
    black_rating_change INTEGER,
    time_control TEXT NOT NULL, -- 'bullet', 'blitz', 'rapid', 'classical', 'daily'
    initial_time INTEGER NOT NULL, -- Base time in seconds
    increment INTEGER NOT NULL DEFAULT 0, -- Increment in seconds
    mode TEXT NOT NULL DEFAULT 'standard', -- 'standard', 'chess960', 'king_of_the_hill', 'three_check', 'crazyhouse', 'atomic', 'horde', 'racing_kings', 'antichess'
    status TEXT NOT NULL DEFAULT 'in_progress', -- 'in_progress', 'completed', 'abandoned', 'draw_agreed'
    result TEXT, -- 'white', 'black', 'draw'
    termination TEXT, -- 'checkmate', 'resignation', 'timeout', 'stalemate', 'insufficient_material', 'threefold_repetition', 'fifty_move_rule', 'agreement'
    pgn TEXT NOT NULL, -- Full PGN
    fen TEXT NOT NULL, -- Final position FEN
    started_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    completed_at TIMESTAMPTZ,
    moves_count INTEGER NOT NULL DEFAULT 0
);

CREATE TABLE IF NOT EXISTS user_game_stats (
    user_id TEXT PRIMARY KEY REFERENCES "user"(id) ON DELETE CASCADE,
    -- Per time control stats
    bullet_rating INTEGER NOT NULL DEFAULT 1000,
    bullet_games INTEGER NOT NULL DEFAULT 0,
    bullet_wins INTEGER NOT NULL DEFAULT 0,
    bullet_losses INTEGER NOT NULL DEFAULT 0,
    bullet_draws INTEGER NOT NULL DEFAULT 0,
    blitz_rating INTEGER NOT NULL DEFAULT 1000,
    blitz_games INTEGER NOT NULL DEFAULT 0,
    blitz_wins INTEGER NOT NULL DEFAULT 0,
    blitz_losses INTEGER NOT NULL DEFAULT 0,
    blitz_draws INTEGER NOT NULL DEFAULT 0,
    rapid_rating INTEGER NOT NULL DEFAULT 1000,
    rapid_games INTEGER NOT NULL DEFAULT 0,
    rapid_wins INTEGER NOT NULL DEFAULT 0,
    rapid_losses INTEGER NOT NULL DEFAULT 0,
    rapid_draws INTEGER NOT NULL DEFAULT 0,
    classical_rating INTEGER NOT NULL DEFAULT 1000,
    classical_games INTEGER NOT NULL DEFAULT 0,
    classical_wins INTEGER NOT NULL DEFAULT 0,
    classical_losses INTEGER NOT NULL DEFAULT 0,
    classical_draws INTEGER NOT NULL DEFAULT 0,
    daily_rating INTEGER NOT NULL DEFAULT 1000,
    daily_games INTEGER NOT NULL DEFAULT 0,
    daily_wins INTEGER NOT NULL DEFAULT 0,
    daily_losses INTEGER NOT NULL DEFAULT 0,
    daily_draws INTEGER NOT NULL DEFAULT 0,
    -- Overall
    total_games INTEGER NOT NULL DEFAULT 0,
    total_wins INTEGER NOT NULL DEFAULT 0,
    total_losses INTEGER NOT NULL DEFAULT 0,
    total_draws INTEGER NOT NULL DEFAULT 0,
    highest_rating INTEGER NOT NULL DEFAULT 1000,
    highest_rating_format TEXT,
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_games_white_user_id ON games(white_user_id);
CREATE INDEX IF NOT EXISTS idx_games_black_user_id ON games(black_user_id);
CREATE INDEX IF NOT EXISTS idx_games_status ON games(status);
CREATE INDEX IF NOT EXISTS idx_games_time_control ON games(time_control);
CREATE INDEX IF NOT EXISTS idx_games_completed_at ON games(completed_at);
CREATE INDEX IF NOT EXISTS idx_games_mode ON games(mode);

CREATE OR REPLACE FUNCTION update_user_game_stats_updated_at()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = NOW();
    RETURN NEW;
END;
$$ language 'plpgsql';

DROP TRIGGER IF EXISTS update_user_game_stats_updated_at ON user_game_stats;
CREATE TRIGGER update_user_game_stats_updated_at BEFORE UPDATE ON user_game_stats
    FOR EACH ROW EXECUTE FUNCTION update_user_game_stats_updated_at();

-- ============================================
-- STREAK TRACKING
-- ============================================

CREATE TABLE IF NOT EXISTS user_streaks (
    user_id TEXT PRIMARY KEY REFERENCES "user"(id) ON DELETE CASCADE,
    current_streak INTEGER NOT NULL DEFAULT 0,
    longest_streak INTEGER NOT NULL DEFAULT 0,
    last_activity_date DATE,
    streak_type TEXT NOT NULL DEFAULT 'daily', -- 'daily', 'puzzle', 'game', 'lesson'
    freeze_count INTEGER NOT NULL DEFAULT 0,
    max_freezes INTEGER NOT NULL DEFAULT 3,
    freeze_used_dates DATE[], -- Dates when freeze was used
    total_active_days INTEGER NOT NULL DEFAULT 0,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE OR REPLACE FUNCTION update_user_streaks_updated_at()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = NOW();
    RETURN NEW;
END;
$$ language 'plpgsql';

DROP TRIGGER IF EXISTS update_user_streaks_updated_at ON user_streaks;
CREATE TRIGGER update_user_streaks_updated_at BEFORE UPDATE ON user_streaks
    FOR EACH ROW EXECUTE FUNCTION update_user_streaks_updated_at();

-- ============================================
-- LEARNING/COURSES
-- ============================================

CREATE TABLE IF NOT EXISTS courses (
    id TEXT PRIMARY KEY,
    title TEXT NOT NULL,
    description TEXT,
    level TEXT NOT NULL, -- 'beginner', 'intermediate', 'advanced', 'master'
    category TEXT NOT NULL, -- 'openings', 'endgames', 'tactics', 'strategy', 'history'
    estimated_duration_minutes INTEGER,
    thumbnail_url TEXT,
    published BOOLEAN NOT NULL DEFAULT FALSE,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS lessons (
    id TEXT PRIMARY KEY,
    course_id TEXT NOT NULL REFERENCES courses(id) ON DELETE CASCADE,
    title TEXT NOT NULL,
    description TEXT,
    content_type TEXT NOT NULL, -- 'video', 'interactive', 'reading', 'quiz'
    content_data JSONB NOT NULL, -- Flexible content structure
    order_index INTEGER NOT NULL DEFAULT 0,
    estimated_duration_minutes INTEGER,
    xp_reward INTEGER NOT NULL DEFAULT 10,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS user_lesson_progress (
    user_id TEXT NOT NULL REFERENCES "user"(id) ON DELETE CASCADE,
    lesson_id TEXT NOT NULL REFERENCES lessons(id) ON DELETE CASCADE,
    completed BOOLEAN NOT NULL DEFAULT FALSE,
    progress_percent INTEGER NOT NULL DEFAULT 0,
    score INTEGER, -- For quizzes
    started_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    completed_at TIMESTAMPTZ,
    PRIMARY KEY (user_id, lesson_id)
);

CREATE TABLE IF NOT EXISTS user_course_progress (
    user_id TEXT NOT NULL REFERENCES "user"(id) ON DELETE CASCADE,
    course_id TEXT NOT NULL REFERENCES courses(id) ON DELETE CASCADE,
    enrolled_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    completed_at TIMESTAMPTZ,
    progress_percent INTEGER NOT NULL DEFAULT 0,
    PRIMARY KEY (user_id, course_id)
);

CREATE INDEX IF NOT EXISTS idx_lessons_course_id ON lessons(course_id);
CREATE INDEX IF NOT EXISTS idx_user_lesson_progress_user_id ON user_lesson_progress(user_id);
CREATE INDEX IF NOT EXISTS idx_user_course_progress_user_id ON user_course_progress(user_id);

CREATE OR REPLACE FUNCTION update_courses_updated_at()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = NOW();
    RETURN NEW;
END;
$$ language 'plpgsql';

DROP TRIGGER IF EXISTS update_courses_updated_at ON courses;
CREATE TRIGGER update_courses_updated_at BEFORE UPDATE ON courses
    FOR EACH ROW EXECUTE FUNCTION update_courses_updated_at();

CREATE OR REPLACE FUNCTION update_lessons_updated_at()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = NOW();
    RETURN NEW;
END;
$$ language 'plpgsql';

DROP TRIGGER IF EXISTS update_lessons_updated_at ON lessons;
CREATE TRIGGER update_lessons_updated_at BEFORE UPDATE ON lessons
    FOR EACH ROW EXECUTE FUNCTION update_lessons_updated_at();

-- ============================================
-- WATCH/STREAMS
-- ============================================

CREATE TABLE IF NOT EXISTS streams (
    id TEXT PRIMARY KEY,
    title TEXT NOT NULL,
    description TEXT,
    streamer_user_id TEXT REFERENCES "user"(id) ON DELETE SET NULL,
    streamer_name TEXT NOT NULL,
    thumbnail_url TEXT,
    is_live BOOLEAN NOT NULL DEFAULT FALSE,
    viewer_count INTEGER NOT NULL DEFAULT 0,
    category TEXT, -- 'tournament', 'analysis', 'casual', 'educational'
    tags TEXT[],
    started_at TIMESTAMPTZ,
    ended_at TIMESTAMPTZ,
    scheduled_at TIMESTAMPTZ,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS videos (
    id TEXT PRIMARY KEY,
    title TEXT NOT NULL,
    description TEXT,
    creator_user_id TEXT REFERENCES "user"(id) ON DELETE SET NULL,
    creator_name TEXT NOT NULL,
    thumbnail_url TEXT,
    video_url TEXT NOT NULL,
    duration_seconds INTEGER NOT NULL DEFAULT 0,
    view_count INTEGER NOT NULL DEFAULT 0,
    category TEXT, -- 'tournament', 'analysis', 'educational', 'entertainment'
    tags TEXT[],
    published_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_streams_is_live ON streams(is_live) WHERE is_live = TRUE;
CREATE INDEX IF NOT EXISTS idx_streams_scheduled_at ON streams(scheduled_at);
CREATE INDEX IF NOT EXISTS idx_videos_published_at ON videos(published_at);
CREATE INDEX IF NOT EXISTS idx_videos_category ON videos(category);

CREATE OR REPLACE FUNCTION update_streams_updated_at()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = NOW();
    RETURN NEW;
END;
$$ language 'plpgsql';

DROP TRIGGER IF EXISTS update_streams_updated_at ON streams;
CREATE TRIGGER update_streams_updated_at BEFORE UPDATE ON streams
    FOR EACH ROW EXECUTE FUNCTION update_streams_updated_at();

CREATE OR REPLACE FUNCTION update_videos_updated_at()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = NOW();
    RETURN NEW;
END;
$$ language 'plpgsql';

DROP TRIGGER IF EXISTS update_videos_updated_at ON videos;
CREATE TRIGGER update_videos_updated_at BEFORE UPDATE ON videos
    FOR EACH ROW EXECUTE FUNCTION update_videos_updated_at();

-- ============================================
-- TOURNAMENTS
-- ============================================

CREATE TABLE IF NOT EXISTS tournaments (
    id TEXT PRIMARY KEY,
    name TEXT NOT NULL,
    description TEXT,
    format TEXT NOT NULL, -- 'swiss', 'round_robin', 'knockout', 'arena'
    time_control TEXT NOT NULL, -- 'bullet', 'blitz', 'rapid', 'classical'
    mode TEXT NOT NULL DEFAULT 'standard',
    max_players INTEGER,
    min_rating INTEGER,
    max_rating INTEGER,
    entry_fee INTEGER NOT NULL DEFAULT 0, -- In platform currency
    prize_pool INTEGER NOT NULL DEFAULT 0,
    status TEXT NOT NULL DEFAULT 'upcoming', -- 'upcoming', 'registration', 'live', 'completed', 'cancelled'
    start_at TIMESTAMPTZ NOT NULL,
    end_at TIMESTAMPTZ,
    registration_open_at TIMESTAMPTZ,
    registration_close_at TIMESTAMPTZ,
    created_by TEXT REFERENCES "user"(id) ON DELETE SET NULL,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS tournament_registrations (
    id TEXT PRIMARY KEY,
    tournament_id TEXT NOT NULL REFERENCES tournaments(id) ON DELETE CASCADE,
    user_id TEXT NOT NULL REFERENCES "user"(id) ON DELETE CASCADE,
    registered_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    seed_rating INTEGER,
    paired BOOLEAN NOT NULL DEFAULT FALSE,
    UNIQUE(tournament_id, user_id)
);

CREATE INDEX IF NOT EXISTS idx_tournaments_status ON tournaments(status);
CREATE INDEX IF NOT EXISTS idx_tournaments_start_at ON tournaments(start_at);
CREATE INDEX IF NOT EXISTS idx_tournament_registrations_tournament_id ON tournament_registrations(tournament_id);
CREATE INDEX IF NOT EXISTS idx_tournament_registrations_user_id ON tournament_registrations(user_id);

CREATE OR REPLACE FUNCTION update_tournaments_updated_at()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = NOW();
    RETURN NEW;
END;
$$ language 'plpgsql';

DROP TRIGGER IF EXISTS update_tournaments_updated_at ON tournaments;
CREATE TRIGGER update_tournaments_updated_at BEFORE UPDATE ON tournaments
    FOR EACH ROW EXECUTE FUNCTION update_tournaments_updated_at();

-- ============================================
-- CALENDAR EVENTS
-- ============================================

CREATE TABLE IF NOT EXISTS calendar_events (
    id TEXT PRIMARY KEY,
    title TEXT NOT NULL,
    description TEXT,
    event_type TEXT NOT NULL, -- 'tournament', 'stream', 'maintenance', 'announcement', 'holiday'
    start_at TIMESTAMPTZ NOT NULL,
    end_at TIMESTAMPTZ,
    all_day BOOLEAN NOT NULL DEFAULT FALSE,
    location TEXT, -- Physical or virtual location
    url TEXT, -- Link to event details
    color TEXT, -- Hex color for UI
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_calendar_events_start_at ON calendar_events(start_at);
CREATE INDEX IF NOT EXISTS idx_calendar_events_event_type ON calendar_events(event_type);

CREATE OR REPLACE FUNCTION update_calendar_events_updated_at()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = NOW();
    RETURN NEW;
END;
$$ language 'plpgsql';

DROP TRIGGER IF EXISTS update_calendar_events_updated_at ON calendar_events;
CREATE TRIGGER update_calendar_events_updated_at BEFORE UPDATE ON calendar_events
    FOR EACH ROW EXECUTE FUNCTION update_calendar_events_updated_at();

-- ============================================
-- RANKINGS/LEADERBOARDS
-- ============================================

CREATE TABLE IF NOT EXISTS rankings (
    id TEXT PRIMARY KEY,
    user_id TEXT NOT NULL REFERENCES "user"(id) ON DELETE CASCADE,
    username TEXT NOT NULL,
    time_control TEXT NOT NULL, -- 'bullet', 'blitz', 'rapid', 'classical', 'daily'
    rating INTEGER NOT NULL,
    games_played INTEGER NOT NULL DEFAULT 0,
    wins INTEGER NOT NULL DEFAULT 0,
    losses INTEGER NOT NULL DEFAULT 0,
    draws INTEGER NOT NULL DEFAULT 0,
    rank INTEGER, -- Calculated rank
    percentile NUMERIC(5,2), -- Top X%
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    UNIQUE(user_id, time_control)
);

CREATE INDEX IF NOT EXISTS idx_rankings_time_control_rating ON rankings(time_control, rating DESC);
CREATE INDEX IF NOT EXISTS idx_rankings_user_id ON rankings(user_id);

CREATE OR REPLACE FUNCTION update_rankings_updated_at()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = NOW();
    RETURN NEW;
END;
$$ language 'plpgsql';

DROP TRIGGER IF EXISTS update_rankings_updated_at ON rankings;
CREATE TRIGGER update_rankings_updated_at BEFORE UPDATE ON rankings
    FOR EACH ROW EXECUTE FUNCTION update_rankings_updated_at();

-- ============================================
-- HIGHLIGHTS/ACHIEVEMENTS
-- ============================================

CREATE TABLE IF NOT EXISTS achievements (
    id TEXT PRIMARY KEY,
    name TEXT NOT NULL UNIQUE,
    description TEXT NOT NULL,
    rarity TEXT NOT NULL, -- 'common', 'rare', 'epic', 'legendary'
    category TEXT NOT NULL, -- 'games', 'puzzles', 'lessons', 'streaks', 'tournaments', 'social'
    icon_key TEXT,
    criteria JSONB NOT NULL, -- Structured criteria for unlocking
    xp_reward INTEGER NOT NULL DEFAULT 0,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS user_achievements (
    user_id TEXT NOT NULL REFERENCES "user"(id) ON DELETE CASCADE,
    achievement_id TEXT NOT NULL REFERENCES achievements(id) ON DELETE CASCADE,
    unlocked_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    progress JSONB, -- For tracking partial progress
    PRIMARY KEY (user_id, achievement_id)
);

CREATE INDEX IF NOT EXISTS idx_user_achievements_user_id ON user_achievements(user_id);
CREATE INDEX IF NOT EXISTS idx_user_achievements_unlocked_at ON user_achievements(unlocked_at);

-- ============================================
-- FRIENDS/SOCIAL
-- ============================================

CREATE TABLE IF NOT EXISTS friendships (
    id TEXT PRIMARY KEY,
    requester_id TEXT NOT NULL REFERENCES "user"(id) ON DELETE CASCADE,
    addressee_id TEXT NOT NULL REFERENCES "user"(id) ON DELETE CASCADE,
    status TEXT NOT NULL DEFAULT 'pending', -- 'pending', 'accepted', 'blocked', 'declined'
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    UNIQUE(requester_id, addressee_id)
);

CREATE INDEX IF NOT EXISTS idx_friendships_requester_id ON friendships(requester_id);
CREATE INDEX IF NOT EXISTS idx_friendships_addressee_id ON friendships(addressee_id);
CREATE INDEX IF NOT EXISTS idx_friendships_status ON friendships(status);

CREATE OR REPLACE FUNCTION update_friendships_updated_at()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = NOW();
    RETURN NEW;
END;
$$ language 'plpgsql';

DROP TRIGGER IF EXISTS update_friendships_updated_at ON friendships;
CREATE TRIGGER update_friendships_updated_at BEFORE UPDATE ON friendships
    FOR EACH ROW EXECUTE FUNCTION update_friendships_updated_at();

-- ============================================
-- SEARCH INDEX (for full-text search)
-- ============================================

CREATE TABLE IF NOT EXISTS search_index (
    id TEXT PRIMARY KEY,
    entity_type TEXT NOT NULL, -- 'user', 'game', 'puzzle', 'course', 'video', 'tournament'
    entity_id TEXT NOT NULL,
    title TEXT NOT NULL,
    content TEXT, -- Searchable content
    metadata JSONB, -- Additional filters
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    UNIQUE(entity_type, entity_id)
);

CREATE INDEX IF NOT EXISTS idx_search_index_entity_type ON search_index(entity_type);
CREATE INDEX IF NOT EXISTS idx_search_index_content ON search_index USING GIN (to_tsvector('english', title || ' ' || COALESCE(content, '')));

-- ============================================
-- DAILY PUZZLES
-- ============================================

CREATE TABLE IF NOT EXISTS daily_puzzles (
    date DATE PRIMARY KEY,
    puzzle_id TEXT NOT NULL REFERENCES puzzles(id) ON DELETE CASCADE,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- ============================================
-- HIGHLIGHTS
-- ============================================

CREATE TABLE IF NOT EXISTS highlights (
    id TEXT PRIMARY KEY,
    title TEXT NOT NULL,
    description TEXT,
    image_url TEXT,
    link_url TEXT,
    category TEXT,
    featured BOOLEAN NOT NULL DEFAULT FALSE,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_highlights_created_at ON highlights(created_at);
CREATE INDEX IF NOT EXISTS idx_highlights_featured ON highlights(featured) WHERE featured = TRUE;

CREATE OR REPLACE FUNCTION update_highlights_updated_at()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = NOW();
    RETURN NEW;
END;
$$ language 'plpgsql';

DROP TRIGGER IF EXISTS update_highlights_updated_at ON highlights;
CREATE TRIGGER update_highlights_updated_at BEFORE UPDATE ON highlights
    FOR EACH ROW EXECUTE FUNCTION update_highlights_updated_at();

-- ============================================
-- NEWS
-- ============================================

CREATE TABLE IF NOT EXISTS news (
    id TEXT PRIMARY KEY,
    title TEXT NOT NULL,
    content TEXT,
    summary TEXT,
    image_url TEXT,
    link_url TEXT,
    category TEXT,
    featured BOOLEAN NOT NULL DEFAULT FALSE,
    published_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_news_published_at ON news(published_at);
CREATE INDEX IF NOT EXISTS idx_news_featured ON news(featured) WHERE featured = TRUE;
CREATE INDEX IF NOT EXISTS idx_news_category ON news(category);

CREATE OR REPLACE FUNCTION update_news_updated_at()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = NOW();
    RETURN NEW;
END;
$$ language 'plpgsql';

DROP TRIGGER IF EXISTS update_news_updated_at ON news;
CREATE TRIGGER update_news_updated_at BEFORE UPDATE ON news
    FOR EACH ROW EXECUTE FUNCTION update_news_updated_at();