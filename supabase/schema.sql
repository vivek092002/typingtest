-- ============================================================================
-- Keyflow Typing Website - Pure Supabase PostgreSQL Schema, RLS, Triggers & RPC
-- Run this script in your Supabase Dashboard -> SQL Editor
-- ============================================================================

-- 1. TABLES
CREATE TABLE IF NOT EXISTS public.users (
    id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
    username VARCHAR(32) NOT NULL UNIQUE,
    email VARCHAR(255) NOT NULL UNIQUE,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS public.user_settings (
    user_id UUID PRIMARY KEY REFERENCES public.users(id) ON DELETE CASCADE,
    theme VARCHAR(50) NOT NULL DEFAULT 'obsidian_mint',
    custom_theme_json JSONB,
    font_family VARCHAR(50) NOT NULL DEFAULT 'JetBrains Mono',
    font_size INT NOT NULL DEFAULT 24 CHECK (font_size BETWEEN 12 AND 48),
    caret_style VARCHAR(20) NOT NULL DEFAULT 'line',
    smooth_caret BOOLEAN NOT NULL DEFAULT TRUE,
    sound_profile VARCHAR(30) NOT NULL DEFAULT 'off',
    show_live_wpm BOOLEAN NOT NULL DEFAULT TRUE,
    blind_mode BOOLEAN NOT NULL DEFAULT FALSE,
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS public.test_results (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID NOT NULL REFERENCES public.users(id) ON DELETE CASCADE,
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
    wpm_timeline JSONB DEFAULT '[]'::jsonb,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_test_results_user_created
    ON public.test_results(user_id, created_at DESC);

CREATE TABLE IF NOT EXISTS public.personal_bests (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID NOT NULL REFERENCES public.users(id) ON DELETE CASCADE,
    mode VARCHAR(20) NOT NULL,
    mode_config VARCHAR(20) NOT NULL,
    language VARCHAR(30) NOT NULL DEFAULT 'english',
    punctuation BOOLEAN NOT NULL DEFAULT FALSE,
    numbers BOOLEAN NOT NULL DEFAULT FALSE,
    wpm NUMERIC(6, 2) NOT NULL,
    accuracy NUMERIC(5, 2) NOT NULL,
    best_result_id UUID REFERENCES public.test_results(id) ON DELETE SET NULL,
    achieved_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    CONSTRAINT uq_personal_bests_scope UNIQUE (user_id, mode, mode_config, language, punctuation, numbers)
);

CREATE INDEX IF NOT EXISTS idx_personal_bests_leaderboard
    ON public.personal_bests(mode, mode_config, language, punctuation, numbers, wpm DESC);

CREATE TABLE IF NOT EXISTS public.key_analytics (
    user_id UUID NOT NULL REFERENCES public.users(id) ON DELETE CASCADE,
    key_char VARCHAR(1) NOT NULL,
    total_hits INT NOT NULL DEFAULT 0,
    total_misses INT NOT NULL DEFAULT 0,
    avg_latency_ms NUMERIC(6, 2) NOT NULL DEFAULT 0,
    PRIMARY KEY (user_id, key_char)
);

-- 2. AUTO-PROVISION PROFILE & DEFAULT SETTINGS ON SIGNUP / GOOGLE OAUTH
CREATE OR REPLACE FUNCTION public.handle_new_auth_user()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
    raw_name TEXT;
    clean_base TEXT;
    candidate TEXT;
    suffix INT := 0;
BEGIN
    raw_name := COALESCE(
        NEW.raw_user_meta_data->>'user_name',
        NEW.raw_user_meta_data->>'full_name',
        NEW.raw_user_meta_data->>'name',
        SPLIT_PART(COALESCE(NEW.email, 'typer'), '@', 1)
    );

    clean_base := REGEXP_REPLACE(LOWER(raw_name), '[^a-z0-9_]', '', 'g');
    IF LENGTH(clean_base) < 3 THEN
        clean_base := 'typer_' || SUBSTRING(REPLACE(NEW.id::text, '-', ''), 1, 6);
    END IF;
    clean_base := LEFT(clean_base, 24);
    candidate := clean_base;

    WHILE EXISTS (SELECT 1 FROM public.users WHERE LOWER(username) = LOWER(candidate)) LOOP
        suffix := suffix + 1;
        candidate := LEFT(clean_base, 20) || '_' || suffix::text;
    END LOOP;

    INSERT INTO public.users (id, username, email)
    VALUES (NEW.id, candidate, COALESCE(NEW.email, NEW.id::text || '@supabase.local'))
    ON CONFLICT (id) DO NOTHING;

    INSERT INTO public.user_settings (user_id)
    VALUES (NEW.id)
    ON CONFLICT (user_id) DO NOTHING;

    RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS on_auth_user_created ON auth.users;
CREATE TRIGGER on_auth_user_created
    AFTER INSERT ON auth.users
    FOR EACH ROW EXECUTE FUNCTION public.handle_new_auth_user();

-- 3. ROW-LEVEL SECURITY (RLS)
ALTER TABLE public.users ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.user_settings ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.test_results ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.personal_bests ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.key_analytics ENABLE ROW LEVEL SECURITY;

-- Public read of usernames for leaderboards; users can update own username if needed
DROP POLICY IF EXISTS "Public can read usernames" ON public.users;
CREATE POLICY "Public can read usernames"
    ON public.users FOR SELECT
    USING (true);

DROP POLICY IF EXISTS "Users can manage own settings" ON public.user_settings;
CREATE POLICY "Users can manage own settings"
    ON public.user_settings FOR ALL
    USING (auth.uid() = user_id)
    WITH CHECK (auth.uid() = user_id);

DROP POLICY IF EXISTS "Users can read own results" ON public.test_results;
CREATE POLICY "Users can read own results"
    ON public.test_results FOR SELECT
    USING (auth.uid() = user_id);

DROP POLICY IF EXISTS "Users can insert own results" ON public.test_results;
CREATE POLICY "Users can insert own results"
    ON public.test_results FOR INSERT
    WITH CHECK (auth.uid() = user_id);

DROP POLICY IF EXISTS "Public can read leaderboard PBs" ON public.personal_bests;
CREATE POLICY "Public can read leaderboard PBs"
    ON public.personal_bests FOR SELECT
    USING (true);

DROP POLICY IF EXISTS "Users can read own key analytics" ON public.key_analytics;
CREATE POLICY "Users can read own key analytics"
    ON public.key_analytics FOR SELECT
    USING (auth.uid() = user_id);

-- 4. SERVER-SIDE VALIDATED RESULT SUBMISSION RPC
CREATE OR REPLACE FUNCTION public.submit_test_result(
    p_mode TEXT,
    p_mode_config TEXT,
    p_language TEXT,
    p_punctuation BOOLEAN,
    p_numbers BOOLEAN,
    p_wpm NUMERIC,
    p_raw_wpm NUMERIC,
    p_accuracy NUMERIC,
    p_consistency NUMERIC,
    p_char_correct INT,
    p_char_incorrect INT,
    p_char_extra INT,
    p_char_missed INT,
    p_duration_seconds INT,
    p_wpm_timeline JSONB DEFAULT '[]'::jsonb,
    p_key_stats JSONB DEFAULT '[]'::jsonb
)
RETURNS JSONB
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
    v_user_id UUID := auth.uid();
    v_result public.test_results%ROWTYPE;
    v_prev_pb NUMERIC(6, 2);
    v_is_new_pb BOOLEAN := FALSE;
    v_stat JSONB;
    v_key_char TEXT;
    v_hits INT;
    v_misses INT;
    v_latency NUMERIC(6, 2);
BEGIN
    IF v_user_id IS NULL THEN
        RAISE EXCEPTION 'Authentication required';
    END IF;

    -- Sanity checks
    IF p_duration_seconds <= 0 THEN
        RAISE EXCEPTION 'Duration must be positive';
    END IF;
    IF p_wpm < 0 OR p_wpm > 350 THEN
        RAISE EXCEPTION 'WPM out of valid bounds';
    END IF;
    IF p_accuracy < 0 OR p_accuracy > 100 THEN
        RAISE EXCEPTION 'Accuracy must be between 0 and 100';
    END IF;
    IF p_char_correct < 0 OR p_char_incorrect < 0 OR p_char_extra < 0 OR p_char_missed < 0 THEN
        RAISE EXCEPTION 'Character counts cannot be negative';
    END IF;

    INSERT INTO public.test_results (
        user_id, mode, mode_config, language, punctuation, numbers,
        wpm, raw_wpm, accuracy, consistency,
        char_correct, char_incorrect, char_extra, char_missed,
        duration_seconds, wpm_timeline
    )
    VALUES (
        v_user_id, p_mode, p_mode_config, COALESCE(p_language, 'english'),
        COALESCE(p_punctuation, FALSE), COALESCE(p_numbers, FALSE),
        p_wpm, p_raw_wpm, p_accuracy, p_consistency,
        p_char_correct, p_char_incorrect, p_char_extra, p_char_missed,
        p_duration_seconds, COALESCE(p_wpm_timeline, '[]'::jsonb)
    )
    RETURNING * INTO v_result;

    SELECT wpm INTO v_prev_pb
    FROM public.personal_bests
    WHERE user_id = v_user_id
      AND mode = v_result.mode
      AND mode_config = v_result.mode_config
      AND language = v_result.language
      AND punctuation = v_result.punctuation
      AND numbers = v_result.numbers;

    IF v_prev_pb IS NULL THEN
        INSERT INTO public.personal_bests (
            user_id, mode, mode_config, language, punctuation, numbers,
            wpm, accuracy, best_result_id, achieved_at
        )
        VALUES (
            v_user_id, v_result.mode, v_result.mode_config, v_result.language,
            v_result.punctuation, v_result.numbers,
            v_result.wpm, v_result.accuracy, v_result.id, NOW()
        );
        v_is_new_pb := TRUE;
    ELSIF v_result.wpm > v_prev_pb THEN
        UPDATE public.personal_bests
        SET wpm = v_result.wpm,
            accuracy = v_result.accuracy,
            best_result_id = v_result.id,
            achieved_at = NOW()
        WHERE user_id = v_user_id
          AND mode = v_result.mode
          AND mode_config = v_result.mode_config
          AND language = v_result.language
          AND punctuation = v_result.punctuation
          AND numbers = v_result.numbers;
        v_is_new_pb := TRUE;
    END IF;

    IF p_key_stats IS NOT NULL AND jsonb_typeof(p_key_stats) = 'array' THEN
        FOR v_stat IN SELECT * FROM jsonb_array_elements(p_key_stats)
        LOOP
            v_key_char := v_stat->>'keyChar';
            IF v_key_char IS NOT NULL AND LENGTH(v_key_char) = 1 THEN
                v_hits := GREATEST(0, COALESCE((v_stat->>'hits')::INT, 0));
                v_misses := GREATEST(0, COALESCE((v_stat->>'misses')::INT, 0));
                v_latency := GREATEST(0, COALESCE((v_stat->>'avgLatencyMs')::NUMERIC, 0));

                INSERT INTO public.key_analytics (user_id, key_char, total_hits, total_misses, avg_latency_ms)
                VALUES (v_user_id, v_key_char, v_hits, v_misses, v_latency)
                ON CONFLICT (user_id, key_char) DO UPDATE
                SET avg_latency_ms = CASE
                        WHEN (public.key_analytics.total_hits + public.key_analytics.total_misses + v_hits + v_misses) > 0
                        THEN ROUND(
                            (
                                public.key_analytics.avg_latency_ms * (public.key_analytics.total_hits + public.key_analytics.total_misses)
                                + v_latency * (v_hits + v_misses)
                            ) / (public.key_analytics.total_hits + public.key_analytics.total_misses + v_hits + v_misses),
                            2
                        )
                        ELSE 0
                    END,
                    total_hits = public.key_analytics.total_hits + v_hits,
                    total_misses = public.key_analytics.total_misses + v_misses;
            END IF;
        END LOOP;
    END IF;

    RETURN jsonb_build_object(
        'result', jsonb_build_object(
            'id', v_result.id,
            'mode', v_result.mode,
            'modeConfig', v_result.mode_config,
            'language', v_result.language,
            'punctuation', v_result.punctuation,
            'numbers', v_result.numbers,
            'wpm', v_result.wpm,
            'rawWpm', v_result.raw_wpm,
            'accuracy', v_result.accuracy,
            'consistency', v_result.consistency,
            'charCorrect', v_result.char_correct,
            'charIncorrect', v_result.char_incorrect,
            'charExtra', v_result.char_extra,
            'charMissed', v_result.char_missed,
            'durationSeconds', v_result.duration_seconds,
            'wpmTimeline', v_result.wpm_timeline,
            'createdAt', v_result.created_at
        ),
        'isNewPersonalBest', v_is_new_pb,
        'previousBestWpm', v_prev_pb
    );
END;
$$;
