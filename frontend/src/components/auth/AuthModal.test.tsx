import { fireEvent, render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { fetchMe, setAccessToken } from '../../api/client';
import { AuthResponse } from '../../types';
import { AuthModal } from './AuthModal';

const supabaseMocks = vi.hoisted(() => ({
  signInWithPassword: vi.fn(),
  signUp: vi.fn(),
  signInWithOAuth: vi.fn(),
}));

vi.mock('../../api/client', () => ({
  fetchMe: vi.fn(),
  setAccessToken: vi.fn(),
}));

vi.mock('../../lib/supabase', () => ({
  supabase: { auth: supabaseMocks },
}));

vi.mock('sonner', () => ({
  toast: { success: vi.fn(), error: vi.fn(), info: vi.fn() },
}));

const authResponse: AuthResponse = {
  user: { id: '1', username: 'tester', email: 'test@example.com', createdAt: '2026-01-01' },
  settings: {
    theme: 'obsidian_mint',
    customThemeJson: null,
    fontFamily: 'JetBrains Mono',
    fontSize: 24,
    caretStyle: 'line',
    smoothCaret: true,
    soundProfile: 'off',
    showLiveWpm: true,
    blindMode: false,
  },
};

beforeEach(() => {
  vi.clearAllMocks();
  vi.mocked(fetchMe).mockResolvedValue(authResponse);
  supabaseMocks.signInWithPassword.mockResolvedValue({
    data: { session: { access_token: 'supabase-token' } },
    error: null,
  });
  supabaseMocks.signUp.mockResolvedValue({
    data: { session: { access_token: 'supabase-token' } },
    error: null,
  });
  supabaseMocks.signInWithOAuth.mockResolvedValue({ error: null });
});

describe('AuthModal', () => {
  it('submits sign-in credentials and reports success accessibly', async () => {
    const user = userEvent.setup();
    const onSuccess = vi.fn();
    const onClose = vi.fn();
    render(<AuthModal open onSuccess={onSuccess} onClose={onClose} />);

    expect(screen.getByRole('dialog', { name: 'Account access' })).toHaveAttribute('aria-modal', 'true');
    expect(screen.getByLabelText('Email address')).toHaveFocus();
    await user.type(screen.getByRole('textbox', { name: 'Email address' }), 'test@example.com');
    await user.type(screen.getByLabelText('Password'), 'passphrase');
    await user.click(
      within(screen.getByRole('form', { name: 'Sign in' })).getByRole('button', { name: 'Sign In' })
    );

    expect(supabaseMocks.signInWithPassword).toHaveBeenCalledWith({
      email: 'test@example.com',
      password: 'passphrase',
    });
    expect(setAccessToken).toHaveBeenCalledWith('supabase-token');
    expect(fetchMe).toHaveBeenCalledOnce();
    expect(onSuccess).toHaveBeenCalledWith(authResponse);
    expect(onClose).toHaveBeenCalledOnce();
  });

  it('switches to registration and submits all required fields', async () => {
    const user = userEvent.setup();
    const onSuccess = vi.fn();
    render(<AuthModal open onSuccess={onSuccess} onClose={vi.fn()} />);

    await user.click(screen.getByRole('button', { name: 'Create Account' }));
    await user.type(screen.getByRole('textbox', { name: 'Username' }), 'tester');
    await user.type(screen.getByRole('textbox', { name: 'Email address' }), 'test@example.com');
    await user.type(screen.getByLabelText('Password'), 'passphrase');
    await user.click(screen.getByRole('button', { name: 'Register' }));

    expect(supabaseMocks.signUp).toHaveBeenCalledWith({
      email: 'test@example.com',
      password: 'passphrase',
      options: { data: { user_name: 'tester' } },
    });
    expect(onSuccess).toHaveBeenCalledWith(authResponse);
  });

  it('closes without submitting when the close button is activated', () => {
    const onClose = vi.fn();
    render(<AuthModal open onSuccess={vi.fn()} onClose={onClose} />);

    fireEvent.click(screen.getByRole('button', { name: 'Close sign-in dialog' }));

    expect(onClose).toHaveBeenCalledOnce();
  });

  it('keeps keyboard focus within the dialog and closes on Escape', () => {
    const onClose = vi.fn();
    render(<AuthModal open onSuccess={vi.fn()} onClose={onClose} />);
    const signInButtons = screen.getAllByRole('button', { name: 'Sign In' });
    const googleButton = screen.getByRole('button', { name: 'Continue with Google' });
    googleButton.focus();
    fireEvent.keyDown(googleButton, { key: 'Tab' });
    expect(signInButtons[0]).toHaveFocus();

    fireEvent.keyDown(screen.getByRole('dialog', { name: 'Account access' }), {
      key: 'Escape',
      bubbles: true,
    });
    expect(onClose).toHaveBeenCalledOnce();
  });

  it('starts Google OAuth with the current page as its redirect URL', async () => {
    const user = userEvent.setup();
    render(<AuthModal open onSuccess={vi.fn()} onClose={vi.fn()} />);

    await user.click(screen.getByRole('button', { name: 'Continue with Google' }));

    expect(supabaseMocks.signInWithOAuth).toHaveBeenCalledWith({
      provider: 'google',
      options: { redirectTo: window.location.origin },
    });
  });
});
