import { beforeEach, describe, expect, it, vi } from 'vitest';

const mockRpc = vi.fn();
const mockFrom = vi.fn();
const mockGetUser = vi.fn();

vi.mock('../lib/supabase', () => ({
  supabase: {
    auth: { getUser: (...args: unknown[]) => mockGetUser(...args) },
    from: (...args: unknown[]) => mockFrom(...args),
    rpc: (...args: unknown[]) => mockRpc(...args),
  },
}));

import { fetchLeaderboard, submitTestResult } from './client';

beforeEach(() => {
  vi.clearAllMocks();
});

describe('Supabase API client', () => {
  it('fetches leaderboard entries ordered by WPM from personal_bests', async () => {
    const limitMock = vi.fn().mockResolvedValue({
      data: [
        {
          wpm: '124.50',
          accuracy: '98.20',
          achieved_at: '2026-12-20T10:00:00Z',
          users: { username: 'stark' },
        },
      ],
      error: null,
    });
    const orderMock = vi.fn(() => ({ limit: limitMock }));
    const eqNumbers = vi.fn(() => ({ order: orderMock }));
    const eqPunct = vi.fn(() => ({ eq: eqNumbers }));
    const eqLang = vi.fn(() => ({ eq: eqPunct }));
    const eqCfg = vi.fn(() => ({ eq: eqLang }));
    const eqMode = vi.fn(() => ({ eq: eqCfg }));
    const selectMock = vi.fn(() => ({ eq: eqMode }));
    mockFrom.mockReturnValue({ select: selectMock });

    const res = await fetchLeaderboard({ mode: 'time', modeConfig: '15', language: 'english' });

    expect(mockFrom).toHaveBeenCalledWith('personal_bests');
    expect(res).toEqual({
      mode: 'time',
      modeConfig: '15',
      language: 'english',
      entries: [
        {
          rank: 1,
          username: 'stark',
          wpm: 124.5,
          accuracy: 98.2,
          achievedAt: '2026-12-20T10:00:00Z',
        },
      ],
    });
  });

  it('submits completed test results via the submit_test_result RPC', async () => {
    const response = { result: { id: 'result-1' }, isNewPersonalBest: true, previousBestWpm: 90 };
    mockRpc.mockResolvedValue({ data: response, error: null });

    const payload = {
      mode: 'words',
      modeConfig: '10',
      language: 'english',
      punctuation: false,
      numbers: false,
      wpm: 105,
      rawWpm: 110,
      accuracy: 96,
      consistency: 95,
      charCorrect: 50,
      charIncorrect: 2,
      charExtra: 0,
      charMissed: 0,
      durationSeconds: 6,
      wpmTimeline: [],
      keyStats: [],
    };

    await expect(submitTestResult(payload)).resolves.toEqual(response);

    expect(mockRpc).toHaveBeenCalledWith('submit_test_result', {
      p_mode: 'words',
      p_mode_config: '10',
      p_language: 'english',
      p_punctuation: false,
      p_numbers: false,
      p_wpm: 105,
      p_raw_wpm: 110,
      p_accuracy: 96,
      p_consistency: 95,
      p_char_correct: 50,
      p_char_incorrect: 2,
      p_char_extra: 0,
      p_char_missed: 0,
      p_duration_seconds: 6,
      p_wpm_timeline: [],
      p_key_stats: [],
    });
  });
});
