import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { render, screen } from '@testing-library/react';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { fetchHistory, fetchStats } from '../../api/client';
import { UserProfile } from '../../types';
import { ProfileView } from './ProfileView';

vi.mock('../../api/client', () => ({
  fetchHistory: vi.fn(),
  fetchStats: vi.fn(),
}));

const user: UserProfile = {
  id: 'user-1',
  username: 'speedster',
  email: 'speedster@example.com',
  createdAt: '2026-01-01T00:00:00Z',
};

beforeEach(() => {
  vi.mocked(fetchStats).mockResolvedValue({
    totalTests: 3,
    totalTimeSeconds: 120,
    averageWpm: 54.6,
    averageAccuracy: 97.4,
    personalBests: [],
    weakKeys: [],
  });
  vi.mocked(fetchHistory).mockResolvedValue({
    content: [],
    totalPages: 0,
    number: 0,
  });
});

function renderProfile() {
  const queryClient = new QueryClient({
    defaultOptions: { queries: { retry: false } },
  });
  return render(
    <QueryClientProvider client={queryClient}>
      <ProfileView user={user} />
    </QueryClientProvider>
  );
}

describe('ProfileView', () => {
  it('renders account statistics and the empty history state', async () => {
    renderProfile();

    expect(await screen.findByText('No tests recorded yet.')).toBeInTheDocument();
    expect(screen.getByText('speedster')).toBeInTheDocument();
    expect(screen.getByText('55')).toBeInTheDocument();
    expect(screen.getByText('97%')).toBeInTheDocument();
    expect(screen.getByText('Complete a test to set your first PB.')).toBeInTheDocument();
  });
});
