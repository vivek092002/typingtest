import React, { useState } from 'react';
import { X } from 'lucide-react';
import { toast } from 'sonner';
import { loginUser, registerUser } from '../../api/client';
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

  if (!open) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    try {
      const res =
        tab === 'register'
          ? await registerUser({ username, email, password })
          : await loginUser({ emailOrUsername: email, password });
      onSuccess(res);
      toast.success(tab === 'register' ? 'Account created!' : `Welcome back, ${res.user.username}`);
      onClose();
    } catch (err: unknown) {
      const msg =
        (err as { response?: { data?: { message?: string } } })?.response?.data?.message ??
        'Authentication failed';
      toast.error(msg);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-xs p-4">
      <div className="w-full max-w-md rounded-2xl bg-[var(--sub-alt-color)] border border-[var(--sub-color)]/30 p-6 shadow-2xl">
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
            onClick={onClose}
            className="p-1 text-[var(--sub-color)] hover:text-[var(--text-color)] cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="flex flex-col gap-3.5">
          {tab === 'register' && (
            <input
              type="text"
              required
              minLength={3}
              maxLength={32}
              placeholder="Username (letters, numbers, _)"
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              className="w-full px-3.5 py-2.5 rounded-lg bg-[var(--bg-color)] text-[var(--text-color)] text-sm placeholder:text-[var(--sub-color)] focus:outline-none focus:ring-1 focus:ring-[var(--main-color)]"
            />
          )}
          <input
            type={tab === 'register' ? 'email' : 'text'}
            required
            placeholder={tab === 'register' ? 'Email address' : 'Email or username'}
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            className="w-full px-3.5 py-2.5 rounded-lg bg-[var(--bg-color)] text-[var(--text-color)] text-sm placeholder:text-[var(--sub-color)] focus:outline-none focus:ring-1 focus:ring-[var(--main-color)]"
          />
          <input
            type="password"
            required
            minLength={8}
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
      </div>
    </div>
  );
}
