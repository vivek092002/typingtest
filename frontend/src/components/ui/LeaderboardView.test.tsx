import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { fetchLeaderboard } from '../../api/client';
import { LeaderboardView } from './LeaderboardView';

vi.mock('../../api/client', () => ({
  fetchLeaderboard: vi.fn(),
}));

beforeEach(() => {
  vi.mocked(fetchLeaderboard).mockResolvedValue({
    mode: 'time',
    modeConfig: '15',
    language: 'english',
    entries: [
      { rank: 1, username: 'fast-typist', wpm: 81.4, accuracy: 98.6, achievedAt: '2026-01-01T00:00:00Z' },
    ],
  });
});

function renderLeaderboard() {
  const queryClient = new QueryClient({
    defaultOptions: { queries: { retry: false } },
  });
  return render(
    <QueryClientProvider client={queryClient}>
      <LeaderboardView />
    </QueryClientProvider>
  );
}

describe('LeaderboardView', () => {
  it('renders fetched records and queries the alternate time control', async () => {
    const user = userEvent.setup();
    renderLeaderboard();

    expect(await screen.findByText('fast-typist')).toBeInTheDocument();
    expect(screen.getByText('81')).toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: 'time 60s' }));

    await waitFor(() => {
      expect(fetchLeaderboard).toHaveBeenLastCalledWith({
        mode: 'time',
        modeConfig: '60',
        language: 'english',
      });
    });
  });
});
