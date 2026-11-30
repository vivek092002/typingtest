import React, { useEffect, useRef, useState } from 'react';
import { X } from 'lucide-react';
import { toast } from 'sonner';
import { fetchMe, setAccessToken } from '../../api/client';
import { supabase } from '../../lib/supabase';
import { AuthResponse } from '../../types';

interface AuthModalProps {
  open: boolean;
  onClose: () => void;
  onSuccess: (auth: AuthResponse) => void;
}

export function AuthModal({ open, onClose, onSuccess }: AuthModalProps) {
  const [tab, setTab] = useState<'login' | 'register'>('login');
  const [username, setUsername] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const dialogRef = useRef<HTMLDivElement>(null);
  const emailInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (!open) return;
    const previouslyFocused = document.activeElement instanceof HTMLElement
      ? document.activeElement
      : null;
    emailInputRef.current?.focus();
    return () => previouslyFocused?.focus();
  }, [open]);

  if (!open) return null;

  const handleDialogKeyDown = (e: React.KeyboardEvent<HTMLDivElement>) => {
    if (e.key === 'Escape') {
      e.preventDefault();
      e.stopPropagation();
      onClose();
      return;
    }

    if (e.key !== 'Tab') return;
    const focusable = Array.from(
      dialogRef.current?.querySelectorAll<HTMLElement>(
        'button:not([disabled]), input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])'
      ) ?? []
    );
    const first = focusable[0];
    const last = focusable[focusable.length - 1];

    if (e.shiftKey && document.activeElement === first) {
      e.preventDefault();
      last?.focus();
    } else if (!e.shiftKey && document.activeElement === last) {
      e.preventDefault();
      first?.focus();
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!supabase) {
      toast.error('Authentication is not configured. Set the Supabase frontend environment variables.');
      return;
    }
    setLoading(true);
    try {
      const { data, error } = tab === 'register'
        ? await supabase.auth.signUp({
            email,
            password,
            options: { data: { user_name: username } },
          })
        : await supabase.auth.signInWithPassword({ email, password });
      if (error) throw error;

      if (!data.session) {
        toast.success('Account created. Check your email to confirm your address.');
        onClose();
        return;
      }

      setAccessToken(data.session.access_token);
      const auth = await fetchMe();
      onSuccess(auth);
      toast.success(tab === 'register' ? 'Account created!' : `Welcome back, ${auth.user.username}`);
      onClose();
    } catch (err: unknown) {
      const msg =
        (err as { message?: string; response?: { data?: { message?: string } } })?.response?.data?.message ??
        (err as { message?: string })?.message ??
        'Authentication failed';
      toast.error(msg);
    } finally {
      setLoading(false);
    }
  };

  const handleGoogleSignIn = async () => {
    if (!supabase) {
      toast.error('Authentication is not configured. Set the Supabase frontend environment variables.');
      return;
    }
    try {
      const { error } = await supabase.auth.signInWithOAuth({
        provider: 'google',
        options: { redirectTo: window.location.origin },
      });
      if (error) toast.error(error.message);
    } catch (err: unknown) {
      toast.error(err instanceof Error ? err.message : 'Google sign-in failed');
    }
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="auth-dialog-title"
      ref={dialogRef}
      onKeyDown={handleDialogKeyDown}
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4"
    >
      <div className="w-full max-w-md bg-[var(--sub-alt-color)] border-4 border-[var(--text-color)] p-6 shadow-[10px_10px_0_var(--main-color)]">
        <h2 id="auth-dialog-title" className="sr-only">Account access</h2>
        <div className="flex items-center justify-between mb-5">
          <div className="flex gap-4 text-sm font-medium">
            <button
              type="button"
              onClick={() => setTab('login')}
              className={`pb-1 border-b-2 transition-colors cursor-pointer ${
                tab === 'login'
                  ? 'border-[var(--main-color)] text-[var(--main-color)]'
                  : 'border-transparent text-[var(--sub-color)]'
              }`}
            >
              Sign In
            </button>
            <button
              type="button"
              onClick={() => setTab('register')}
              className={`pb-1 border-b-2 transition-colors cursor-pointer ${
                tab === 'register'
                  ? 'border-[var(--main-color)] text-[var(--main-color)]'
                  : 'border-transparent text-[var(--sub-color)]'
              }`}
            >
              Create Account
            </button>
          </div>
          <button
            type="button"
            aria-label="Close sign-in dialog"
            onClick={onClose}
            className="p-1 text-[var(--sub-color)] hover:text-[var(--text-color)] cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <form
          aria-label={tab === 'register' ? 'Create account' : 'Sign in'}
          onSubmit={handleSubmit}
          className="flex flex-col gap-3.5"
        >
          {tab === 'register' && (
            <input
              ref={emailInputRef}
              type="text"
              required
              minLength={3}
              maxLength={32}
              aria-label="Username"
              placeholder="Username (letters, numbers, _)"
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              className="w-full px-3.5 py-2.5 rounded-lg bg-[var(--bg-color)] text-[var(--text-color)] text-sm placeholder:text-[var(--sub-color)] focus:outline-none focus:ring-1 focus:ring-[var(--main-color)]"
            />
          )}
          <input
            ref={emailInputRef}
            type="email"
            required
            aria-label="Email address"
            placeholder="Email address"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            className="w-full px-3.5 py-2.5 rounded-lg bg-[var(--bg-color)] text-[var(--text-color)] text-sm placeholder:text-[var(--sub-color)] focus:outline-none focus:ring-1 focus:ring-[var(--main-color)]"
          />
          <input
            type="password"
            required
            minLength={8}
            aria-label="Password"
            placeholder="Password (min 8 characters)"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            className="w-full px-3.5 py-2.5 rounded-lg bg-[var(--bg-color)] text-[var(--text-color)] text-sm placeholder:text-[var(--sub-color)] focus:outline-none focus:ring-1 focus:ring-[var(--main-color)]"
          />

          <button
            type="submit"
            disabled={loading}
            className="mt-2 w-full py-2.5 rounded-lg bg-[var(--main-color)] text-[var(--bg-color)] text-sm font-semibold hover:opacity-90 disabled:opacity-50 transition-opacity cursor-pointer"
          >
            {loading ? 'Please wait...' : tab === 'register' ? 'Register' : 'Sign In'}
          </button>
        </form>
        <div className="my-4 flex items-center gap-3 text-xs text-[var(--sub-color)]">
          <span className="h-px flex-1 bg-[var(--sub-color)]/40" />
          or
          <span className="h-px flex-1 bg-[var(--sub-color)]/40" />
        </div>
        <button
          type="button"
          onClick={handleGoogleSignIn}
          className="w-full border-2 border-[var(--text-color)] py-2.5 text-sm font-semibold text-[var(--text-color)] hover:bg-[var(--text-color)] hover:text-[var(--bg-color)] cursor-pointer"
        >
          Continue with Google
        </button>
      </div>
    </div>
  );
}
