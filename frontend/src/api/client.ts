import { supabase } from '../lib/supabase';
import {
  AuthResponse,
  CaretStyle,
  KeyStatDelta,
  LeaderboardResponse,
  PersonalBestDto,
  SoundProfile,
  SubmitResultResponse,
  TestResultDto,
  UserProfile,
  UserSettings,
  UserStatsDto,
  WpmSample,
} from '../types';

const DEFAULT_SETTINGS: UserSettings = {
  theme: 'obsidian_mint',
  customThemeJson: null,
  fontFamily: 'JetBrains Mono',
  fontSize: 24,
  caretStyle: 'line',
  smoothCaret: true,
  soundProfile: 'off',
  showLiveWpm: true,
  blindMode: false,
};

function requireSupabase() {
  if (!supabase) {
    throw new Error('Supabase is not configured. Set VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY.');
  }
  return supabase;
}

async function requireAuthUser() {
  const client = requireSupabase();
  const { data, error } = await client.auth.getUser();
  if (error || !data.user) {
    throw new Error(error?.message ?? 'Not authenticated');
  }
  return { client, authUser: data.user };
}

function mapSettingsRow(row: Record<string, unknown> | null): UserSettings {
  if (!row) return DEFAULT_SETTINGS;
  return {
    theme: (row.theme as string) ?? DEFAULT_SETTINGS.theme,
    customThemeJson: (row.custom_theme_json as Record<string, string> | null) ?? null,
    fontFamily: (row.font_family as string) ?? DEFAULT_SETTINGS.fontFamily,
    fontSize: Number(row.font_size ?? DEFAULT_SETTINGS.fontSize),
    caretStyle: (row.caret_style as CaretStyle) ?? DEFAULT_SETTINGS.caretStyle,
    smoothCaret: Boolean(row.smooth_caret ?? DEFAULT_SETTINGS.smoothCaret),
    soundProfile: (row.sound_profile as SoundProfile) ?? DEFAULT_SETTINGS.soundProfile,
    showLiveWpm: Boolean(row.show_live_wpm ?? DEFAULT_SETTINGS.showLiveWpm),
    blindMode: Boolean(row.blind_mode ?? DEFAULT_SETTINGS.blindMode),
  };
}

function mapTestResultRow(row: Record<string, unknown>): TestResultDto {
  return {
    id: String(row.id),
    mode: String(row.mode),
    modeConfig: String(row.mode_config),
    language: String(row.language),
    punctuation: Boolean(row.punctuation),
    numbers: Boolean(row.numbers),
    wpm: Number(row.wpm),
    rawWpm: Number(row.raw_wpm),
    accuracy: Number(row.accuracy),
    consistency: Number(row.consistency),
    charCorrect: Number(row.char_correct),
    charIncorrect: Number(row.char_incorrect),
    charExtra: Number(row.char_extra),
    charMissed: Number(row.char_missed),
    durationSeconds: Number(row.duration_seconds),
    wpmTimeline: Array.isArray(row.wpm_timeline) ? (row.wpm_timeline as WpmSample[]) : [],
    createdAt: String(row.created_at),
  };
}

/**
 * Retained as a no-op helper for session lifecycle callers;
 * @supabase/supabase-js manages the active Bearer token automatically.
 */
export function setAccessToken(_token: string | null) {
  // Managed internally by Supabase client
}

export async function fetchMe(): Promise<AuthResponse> {
  const { client, authUser } = await requireAuthUser();

  const [{ data: userRow, error: userErr }, { data: settingsRow, error: settingsErr }] =
    await Promise.all([
      client.from('users').select('id, username, email, created_at').eq('id', authUser.id).single(),
      client.from('user_settings').select('*').eq('user_id', authUser.id).maybeSingle(),
    ]);

  if (userErr) throw new Error(userErr.message);
  if (settingsErr) throw new Error(settingsErr.message);

  const user: UserProfile = {
    id: String(userRow.id),
    username: String(userRow.username),
    email: String(userRow.email),
    createdAt: String(userRow.created_at),
  };

  return {
    user,
    settings: mapSettingsRow(settingsRow as Record<string, unknown> | null),
  };
}

export async function fetchSettings(): Promise<UserSettings> {
  const { client, authUser } = await requireAuthUser();
  const { data, error } = await client
    .from('user_settings')
    .select('*')
    .eq('user_id', authUser.id)
    .maybeSingle();

  if (error) throw new Error(error.message);
  return mapSettingsRow(data as Record<string, unknown> | null);
}

export async function saveSettings(settings: UserSettings): Promise<UserSettings> {
  const { client, authUser } = await requireAuthUser();
  const { data, error } = await client
    .from('user_settings')
    .upsert(
      {
        user_id: authUser.id,
        theme: settings.theme,
        custom_theme_json: settings.customThemeJson,
        font_family: settings.fontFamily,
        font_size: settings.fontSize,
        caret_style: settings.caretStyle,
        smooth_caret: settings.smoothCaret,
        sound_profile: settings.soundProfile,
        show_live_wpm: settings.showLiveWpm,
        blind_mode: settings.blindMode,
        updated_at: new Date().toISOString(),
      },
      { onConflict: 'user_id' }
    )
    .select('*')
    .single();

  if (error) throw new Error(error.message);
  return mapSettingsRow(data as Record<string, unknown>);
}

export async function submitTestResult(payload: {
  mode: string;
  modeConfig: string;
  language: string;
  punctuation: boolean;
  numbers: boolean;
  wpm: number;
  rawWpm: number;
  accuracy: number;
  consistency: number;
  charCorrect: number;
  charIncorrect: number;
  charExtra: number;
  charMissed: number;
  durationSeconds: number;
  wpmTimeline: WpmSample[];
  keyStats: KeyStatDelta[];
}): Promise<SubmitResultResponse> {
  const client = requireSupabase();
  const { data, error } = await client.rpc('submit_test_result', {
    p_mode: payload.mode,
    p_mode_config: payload.modeConfig,
    p_language: payload.language,
    p_punctuation: payload.punctuation,
    p_numbers: payload.numbers,
    p_wpm: payload.wpm,
    p_raw_wpm: payload.rawWpm,
    p_accuracy: payload.accuracy,
    p_consistency: payload.consistency,
    p_char_correct: payload.charCorrect,
    p_char_incorrect: payload.charIncorrect,
    p_char_extra: payload.charExtra,
    p_char_missed: payload.charMissed,
    p_duration_seconds: payload.durationSeconds,
    p_wpm_timeline: payload.wpmTimeline,
    p_key_stats: payload.keyStats,
  });

  if (error) throw new Error(error.message);
  return data as SubmitResultResponse;
}

export async function fetchStats(): Promise<UserStatsDto> {
  const { client, authUser } = await requireAuthUser();

  const [resultsRes, pbsRes, keysRes] = await Promise.all([
    client
      .from('test_results')
      .select('wpm, accuracy, duration_seconds')
      .eq('user_id', authUser.id),
    client
      .from('personal_bests')
      .select('mode, mode_config, language, punctuation, numbers, wpm, accuracy, achieved_at')
      .eq('user_id', authUser.id)
      .order('wpm', { ascending: false }),
    client
      .from('key_analytics')
      .select('key_char, total_hits, total_misses, avg_latency_ms')
      .eq('user_id', authUser.id)
      .order('total_misses', { ascending: false })
      .limit(10),
  ]);

  if (resultsRes.error) throw new Error(resultsRes.error.message);
  if (pbsRes.error) throw new Error(pbsRes.error.message);
  if (keysRes.error) throw new Error(keysRes.error.message);

  const rows = resultsRes.data ?? [];
  const totalTests = rows.length;
  const totalTimeSeconds = rows.reduce((sum, r) => sum + Number(r.duration_seconds ?? 0), 0);
  const averageWpm =
    totalTests > 0
      ? Number((rows.reduce((sum, r) => sum + Number(r.wpm ?? 0), 0) / totalTests).toFixed(2))
      : 0;
  const averageAccuracy =
    totalTests > 0
      ? Number((rows.reduce((sum, r) => sum + Number(r.accuracy ?? 0), 0) / totalTests).toFixed(2))
      : 0;

  const personalBests: PersonalBestDto[] = (pbsRes.data ?? []).map((pb) => ({
    mode: String(pb.mode),
    modeConfig: String(pb.mode_config),
    language: String(pb.language),
    punctuation: Boolean(pb.punctuation),
    numbers: Boolean(pb.numbers),
    wpm: Number(pb.wpm),
    accuracy: Number(pb.accuracy),
    achievedAt: String(pb.achieved_at),
  }));

  const weakKeys: KeyStatDelta[] = (keysRes.data ?? []).map((k) => ({
    keyChar: String(k.key_char),
    hits: Number(k.total_hits),
    misses: Number(k.total_misses),
    avgLatencyMs: Number(k.avg_latency_ms),
  }));

  return {
    totalTests,
    totalTimeSeconds,
    averageWpm,
    averageAccuracy,
    personalBests,
    weakKeys,
  };
}

export async function fetchHistory(page = 0, size = 15): Promise<{
  content: TestResultDto[];
  totalPages: number;
  number: number;
}> {
  const { client, authUser } = await requireAuthUser();
  const safeSize = Math.min(size, 50);
  const from = page * safeSize;
  const to = from + safeSize - 1;

  const { data, count, error } = await client
    .from('test_results')
    .select('*', { count: 'exact' })
    .eq('user_id', authUser.id)
    .order('created_at', { ascending: false })
    .range(from, to);

  if (error) throw new Error(error.message);

  const totalCount = count ?? 0;
  return {
    content: (data ?? []).map((row) => mapTestResultRow(row as Record<string, unknown>)),
    totalPages: Math.max(1, Math.ceil(totalCount / safeSize)),
    number: page,
  };
}

export async function fetchLeaderboard(params: {
  mode: string;
  modeConfig: string;
  language: string;
}): Promise<LeaderboardResponse> {
  const client = requireSupabase();
  const { data, error } = await client
    .from('personal_bests')
    .select('wpm, accuracy, achieved_at, users(username)')
    .eq('mode', params.mode)
    .eq('mode_config', params.modeConfig)
    .eq('language', params.language)
    .eq('punctuation', false)
    .eq('numbers', false)
    .order('wpm', { ascending: false })
    .limit(50);

  if (error) throw new Error(error.message);

  const entries = (data ?? []).map((row, idx) => {
    const userObj = row.users as unknown as { username?: string } | null;
    return {
      rank: idx + 1,
      username: userObj?.username ?? 'anonymous',
      wpm: Number(row.wpm),
      accuracy: Number(row.accuracy),
      achievedAt: String(row.achieved_at),
    };
  });

  return {
    mode: params.mode,
    modeConfig: params.modeConfig,
    language: params.language,
    entries,
  };
}
