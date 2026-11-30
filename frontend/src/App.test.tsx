import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { fireEvent, render, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import App from './App';

vi.mock('./api/client', () => ({
  fetchMe: vi.fn(),
  saveSettings: vi.fn(),
  setAccessToken: vi.fn(),
  submitTestResult: vi.fn(),
}));

vi.mock('./hooks/useSound', () => ({
  useSound: () => ({ playClick: vi.fn(), playKey: vi.fn() }),
}));

function renderApp() {
  const queryClient = new QueryClient({
    defaultOptions: { queries: { retry: false } },
  });
  return render(
    <QueryClientProvider client={queryClient}>
      <App />
    </QueryClientProvider>
  );
}

describe('TypeQuest app integration', () => {
  it('renders the typing workspace and resets an active test with Tab', () => {
    renderApp();

    expect(screen.getByRole('button', { name: /KEYFLOW/i })).toBeInTheDocument();
    expect(screen.getByRole('textbox', { name: 'Typing input' })).toBeInTheDocument();
    expect(screen.getByText('ready')).toBeInTheDocument();

    fireEvent.keyDown(screen.getByRole('textbox', { name: 'Typing input' }), {
      key: 'x',
      code: 'KeyX',
    });
    expect(screen.getByText('live typing')).toBeInTheDocument();

    fireEvent.keyDown(screen.getByRole('textbox', { name: 'Typing input' }), {
      key: 'Tab',
      code: 'Tab',
    });
    expect(screen.getByText('ready')).toBeInTheDocument();
  });
});
