CREATE TABLE users (
    id UUID PRIMARY KEY,
    username VARCHAR(32) NOT NULL UNIQUE,
    email VARCHAR(255) NOT NULL UNIQUE,
    password_hash VARCHAR(255) NOT NULL,
    created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT NOW()
);

CREATE TABLE user_settings (
    user_id UUID PRIMARY KEY REFERENCES users(id) ON DELETE CASCADE,
    theme VARCHAR(50) NOT NULL DEFAULT 'serika_dark',
    custom_theme_json TEXT,
    font_family VARCHAR(50) NOT NULL DEFAULT 'JetBrains Mono',
    font_size INT NOT NULL DEFAULT 24,
    caret_style VARCHAR(20) NOT NULL DEFAULT 'line',
    smooth_caret BOOLEAN NOT NULL DEFAULT TRUE,
    sound_profile VARCHAR(30) NOT NULL DEFAULT 'off',
    show_live_wpm BOOLEAN NOT NULL DEFAULT TRUE,
    blind_mode BOOLEAN NOT NULL DEFAULT FALSE,
    updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT NOW()
);

CREATE TABLE test_results (
    id UUID PRIMARY KEY,
    user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    mode VARCHAR(20) NOT NULL,
    mode_config VARCHAR(20) NOT NULL,
    language VARCHAR(30) NOT NULL DEFAULT 'english',
    punctuation BOOLEAN NOT NULL DEFAULT FALSE,
    numbers BOOLEAN NOT NULL DEFAULT FALSE,
    wpm NUMERIC(6, 2) NOT NULL,
    raw_wpm NUMERIC(6, 2) NOT NULL,
    accuracy NUMERIC(5, 2) NOT NULL,
    consistency NUMERIC(5, 2) NOT NULL,
    char_correct INT NOT NULL,
    char_incorrect INT NOT NULL,
    char_extra INT NOT NULL,
    char_missed INT NOT NULL,
    duration_seconds INT NOT NULL,
    wpm_timeline TEXT,
    created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT NOW()
);

CREATE INDEX idx_test_results_user_created ON test_results(user_id, created_at DESC);

CREATE TABLE personal_bests (
    id UUID PRIMARY KEY,
    user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    mode VARCHAR(20) NOT NULL,
    mode_config VARCHAR(20) NOT NULL,
    language VARCHAR(30) NOT NULL DEFAULT 'english',
    punctuation BOOLEAN NOT NULL DEFAULT FALSE,
    numbers BOOLEAN NOT NULL DEFAULT FALSE,
    wpm NUMERIC(6, 2) NOT NULL,
    accuracy NUMERIC(5, 2) NOT NULL,
    best_result_id UUID REFERENCES test_results(id) ON DELETE SET NULL,
    achieved_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT NOW(),
    CONSTRAINT uq_personal_bests_scope UNIQUE (user_id, mode, mode_config, language, punctuation, numbers)
);

CREATE INDEX idx_personal_bests_leaderboard ON personal_bests(mode, mode_config, language, punctuation, numbers, wpm DESC);

CREATE TABLE key_analytics (
    user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    key_char VARCHAR(1) NOT NULL,
    total_hits INT NOT NULL DEFAULT 0,
    total_misses INT NOT NULL DEFAULT 0,
    avg_latency_ms NUMERIC(6, 2) NOT NULL DEFAULT 0,
    PRIMARY KEY (user_id, key_char)
);
