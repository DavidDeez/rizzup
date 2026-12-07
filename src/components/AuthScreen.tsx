import { useState } from 'react';
import { ArrowRight, Lock, Mail, User } from 'lucide-react';
import {
  continueAsGuest,
  logInLocal,
  setSessionUser,
  signUpLocal,
  type AuthUser,
} from '../lib/auth';
import { apiLogIn, apiSignUp } from '../lib/api';
import { useApp } from '../context/AppContext';
import { BurningFlameLogo } from './BurningFlameLogo';

interface AuthScreenProps {
  onAuthenticated: (user: AuthUser) => void;
}

export function AuthScreen({ onAuthenticated }: AuthScreenProps) {
  const { data, updateSettings, hydrateFromServer } = useApp();
  const [mode, setMode] = useState<'login' | 'signup'>('signup');
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [dailyQuota, setDailyQuota] = useState(2);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      if (mode === 'signup') {
        const initialPayload = {
          ...data,
          settings: { ...data.settings, dailyQuota, onboardingCompleted: true },
        };
        const remote = await apiSignUp(name, email, password, initialPayload);
        if (remote.ok) {
          setSessionUser(remote.user);
          updateSettings({ dailyQuota, onboardingCompleted: true });
          if (remote.data) hydrateFromServer(remote.data);
          onAuthenticated(remote.user);
          return;
        }
        if (!remote.networkError) {
          setError(remote.error);
          return;
        }
        // Offline / local fallback if backend server isn't running
        const local = signUpLocal(name, email, password);
        if (!local.ok) {
          setError(local.error);
          return;
        }
        updateSettings({ dailyQuota, onboardingCompleted: true });
        onAuthenticated(local.user);
      } else {
        const remote = await apiLogIn(email, password);
        if (remote.ok) {
          setSessionUser(remote.user);
          updateSettings({ onboardingCompleted: true });
          if (remote.data) hydrateFromServer(remote.data);
          onAuthenticated(remote.user);
          return;
        }
        if (!remote.networkError) {
          setError(remote.error);
          return;
        }
        // Offline / local fallback
        const local = logInLocal(email, password);
        if (!local.ok) {
          setError(local.error);
          return;
        }
        updateSettings({ onboardingCompleted: true });
        onAuthenticated(local.user);
      }
    } finally {
      setLoading(false);
    }
  };

  const handleGuest = () => {
    const guest = continueAsGuest();
    updateSettings({ onboardingCompleted: true });
    onAuthenticated(guest);
  };

  return (
    <div
      className="min-h-screen flex items-center justify-center p-4"
      style={{ backgroundColor: 'var(--bg-primary)' }}
    >
      <div
        className="w-full max-w-sm rounded-3xl border p-6 shadow-2xl space-y-6"
        style={{
          backgroundColor: 'var(--bg-card)',
          borderColor: 'var(--border-subtle)',
        }}
      >
        {/* Perpetually Burning Brand Header */}
        <div className="flex flex-col items-center text-center">
          <div className="mb-3">
            <BurningFlameLogo size="lg" />
          </div>
          <h1 className="text-3xl font-extrabold tracking-wide">rizzup</h1>
          <p className="mt-1 text-xs" style={{ color: 'var(--text-secondary)' }}>
            Stop overthinking. Start connecting.
          </p>
        </div>

        {/* Mode Switch */}
        <div
          className="grid grid-cols-2 rounded-2xl p-1 border"
          style={{
            backgroundColor: 'var(--bg-input)',
            borderColor: 'var(--border-subtle)',
          }}
        >
          <button
            type="button"
            onClick={() => {
              setMode('signup');
              setError('');
            }}
            className="rounded-xl py-2 text-xs font-bold transition-colors"
            style={{
              backgroundColor: mode === 'signup' ? 'var(--accent-primary)' : 'transparent',
              color: mode === 'signup' ? '#ffffff' : 'var(--text-secondary)',
            }}
          >
            sign up
          </button>
          <button
            type="button"
            onClick={() => {
              setMode('login');
              setError('');
            }}
            className="rounded-xl py-2 text-xs font-bold transition-colors"
            style={{
              backgroundColor: mode === 'login' ? 'var(--accent-primary)' : 'transparent',
              color: mode === 'login' ? '#ffffff' : 'var(--text-secondary)',
            }}
          >
            log in
          </button>
        </div>

        {/* Form */}
        <form onSubmit={handleSubmit} className="space-y-3.5">
          {error && (
            <div
              className="rounded-xl border px-3 py-2 text-xs font-medium"
              style={{
                backgroundColor: 'var(--danger-soft)',
                borderColor: 'var(--danger)',
                color: 'var(--danger)',
              }}
            >
              {error}
            </div>
          )}

          {mode === 'signup' && (
            <div className="space-y-1.5">
              <label htmlFor="auth-name" className="text-xs font-semibold block" style={{ color: 'var(--text-secondary)' }}>
                your name
              </label>
              <div className="relative">
                <User
                  className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2"
                  style={{ color: 'var(--text-muted)' }}
                />
                <input
                  id="auth-name"
                  type="text"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="David"
                  required
                  className="w-full rounded-xl border py-2.5 pl-10 pr-3.5 text-sm"
                  style={{
                    backgroundColor: 'var(--bg-input)',
                    borderColor: 'var(--border-subtle)',
                    color: 'var(--text-primary)',
                  }}
                />
              </div>
            </div>
          )}

          <div className="space-y-1.5">
            <label htmlFor="auth-email" className="text-xs font-semibold block" style={{ color: 'var(--text-secondary)' }}>
              email
            </label>
            <div className="relative">
              <Mail
                className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2"
                style={{ color: 'var(--text-muted)' }}
              />
              <input
                id="auth-email"
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="you@example.com"
                required
                className="w-full rounded-xl border py-2.5 pl-10 pr-3.5 text-sm"
                style={{
                  backgroundColor: 'var(--bg-input)',
                  borderColor: 'var(--border-subtle)',
                  color: 'var(--text-primary)',
                }}
              />
            </div>
          </div>

          <div className="space-y-1.5">
            <label htmlFor="auth-password" className="text-xs font-semibold block" style={{ color: 'var(--text-secondary)' }}>
              password
            </label>
            <div className="relative">
              <Lock
                className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2"
                style={{ color: 'var(--text-muted)' }}
              />
              <input
                id="auth-password"
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••"
                required
                minLength={4}
                className="w-full rounded-xl border py-2.5 pl-10 pr-3.5 text-sm"
                style={{
                  backgroundColor: 'var(--bg-input)',
                  borderColor: 'var(--border-subtle)',
                  color: 'var(--text-primary)',
                }}
              />
            </div>
          </div>

          {mode === 'signup' && (
            <div className="space-y-1.5 pt-1">
              <div className="flex items-center justify-between text-xs">
                <span className="font-semibold" style={{ color: 'var(--text-secondary)' }}>
                  daily quota
                </span>
                <span className="font-bold" style={{ color: 'var(--accent-primary)' }}>
                  {dailyQuota} / day
                </span>
              </div>
              <div className="grid grid-cols-4 gap-1.5">
                {[1, 2, 3, 5].map((n) => (
                  <button
                    key={n}
                    type="button"
                    onClick={() => setDailyQuota(n)}
                    className="rounded-xl border py-1.5 text-xs font-bold transition-colors"
                    style={{
                      backgroundColor: dailyQuota === n ? 'var(--accent-soft)' : 'var(--bg-input)',
                      borderColor:
                        dailyQuota === n ? 'var(--accent-primary)' : 'var(--border-subtle)',
                      color: dailyQuota === n ? 'var(--accent-primary)' : 'var(--text-secondary)',
                    }}
                  >
                    {n}
                  </button>
                ))}
              </div>
            </div>
          )}

          <button
            type="submit"
            disabled={loading}
            className="mt-2 flex w-full items-center justify-center gap-2 rounded-2xl py-3.5 text-sm font-extrabold text-white shadow-lg transition-transform active:scale-[0.99] disabled:opacity-60"
            style={{
              background: 'linear-gradient(135deg, #F97316, #EA580C)',
              boxShadow: '0 8px 24px rgba(249, 115, 22, 0.35)',
            }}
          >
            {loading ? 'please wait...' : mode === 'signup' ? 'create account' : 'log in'}
            <ArrowRight className="h-4 w-4" />
          </button>
        </form>

        <div className="pt-1 text-center space-y-2">
          <button
            type="button"
            onClick={handleGuest}
            className="text-xs font-semibold hover:underline"
            style={{ color: 'var(--text-secondary)' }}
          >
            continue as guest
          </button>
          <p className="text-[11px]" style={{ color: 'var(--text-muted)' }}>
            Synced securely with your RIZZUP account.
          </p>
        </div>
      </div>
    </div>
  );
}
