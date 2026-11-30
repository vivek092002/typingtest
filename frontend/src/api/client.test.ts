import { afterEach, describe, expect, it, vi } from 'vitest';
import {
  apiClient,
  fetchLeaderboard,
  setAccessToken,
  submitTestResult,
} from './client';

const originalAdapter = apiClient.defaults.adapter;

afterEach(() => {
  apiClient.defaults.adapter = originalAdapter;
  setAccessToken(null);
});

function installAdapter(data: unknown) {
  const adapter = vi.fn(async (config) => ({
    data,
    status: 200,
    statusText: 'OK',
    headers: {},
    config,
  }));
  apiClient.defaults.adapter = adapter;
  return adapter;
}

describe('API client', () => {
  it('attaches the active Supabase bearer token to API requests', async () => {
    const adapter = installAdapter({ entries: [] });
    setAccessToken('supabase-token');

    await fetchLeaderboard({ mode: 'time', modeConfig: '15', language: 'english' });

    const config = adapter.mock.calls[0][0];
    expect(config.headers.get('Authorization')).toBe('Bearer supabase-token');
    expect(config.params).toEqual({ mode: 'time', modeConfig: '15', language: 'english' });
  });

  it('posts completed test results to the results endpoint', async () => {
    const response = { result: { id: 'result-1' }, isNewPersonalBest: false, previousBestWpm: null };
    const adapter = installAdapter(response);
    const payload = {
      mode: 'words',
      modeConfig: '10',
      language: 'english',
      punctuation: false,
      numbers: false,
      wpm: 45,
      rawWpm: 50,
      accuracy: 90,
      consistency: 95,
      charCorrect: 15,
      charIncorrect: 2,
      charExtra: 0,
      charMissed: 0,
      durationSeconds: 4,
      wpmTimeline: [],
      keyStats: [],
    };

    await expect(submitTestResult(payload)).resolves.toEqual(response);

    expect(adapter.mock.calls[0][0].url).toBe('/results');
    expect(JSON.parse(adapter.mock.calls[0][0].data)).toEqual(payload);
  });
});
