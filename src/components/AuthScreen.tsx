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
import { isSupabaseConfigured, supabaseLogIn, supabaseSignUp } from '../lib/supabase';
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

        if (isSupabaseConfigured) {
          const supa = await supabaseSignUp(name, email, password, initialPayload);
          if (!supa.ok) {
            setError(supa.error);
            return;
          }
          setSessionUser(supa.user);
          updateSettings({ dailyQuota, onboardingCompleted: true });
          if (supa.data) hydrateFromServer(supa.data);
          onAuthenticated(supa.user);
          return;
        }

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
        const local = signUpLocal(name, email, password);
        if (!local.ok) {
          setError(local.error);
          return;
        }
        updateSettings({ dailyQuota, onboardingCompleted: true });
        onAuthenticated(local.user);
      } else {
        if (isSupabaseConfigured) {
          const supa = await supabaseLogIn(email, password);
          if (!supa.ok) {
            setError(supa.error);
            return;
          }
          setSessionUser(supa.user);
          updateSettings({ onboardingCompleted: true });
          if (supa.data) hydrateFromServer(supa.data);
          onAuthenticated(supa.user);
          return;
        }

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
        className="w-full max-w-sm rounded-2xl border p-6 space-y-6"
        style={{
          backgroundColor: 'var(--bg-card)',
          borderColor: 'var(--border-subtle)',
        }}
      >
        {/* Brand Header */}
        <div className="flex flex-col items-center text-center">
          <div className="mb-3">
            <BurningFlameLogo size="lg" />
          </div>
          <h1 className="text-2xl font-semibold">rizzup</h1>
          <p className="mt-1 text-xs" style={{ color: 'var(--text-secondary)' }}>
            stop overthinking, start connecting
          </p>
        </div>

        {/* Mode Switch */}
        <div
          className="grid grid-cols-2 rounded-xl p-1 border"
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
            className="rounded-lg py-2 text-xs font-semibold transition-colors"
            style={{
              backgroundColor: mode === 'signup' ? 'var(--bg-card-hover)' : 'transparent',
              color: mode === 'signup' ? 'var(--text-primary)' : 'var(--text-muted)',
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
            className="rounded-lg py-2 text-xs font-semibold transition-colors"
            style={{
              backgroundColor: mode === 'login' ? 'var(--bg-card-hover)' : 'transparent',
              color: mode === 'login' ? 'var(--text-primary)' : 'var(--text-muted)',
            }}
          >
            log in
          </button>
        </div>

        {/* Form */}
        <form onSubmit={handleSubmit} className="space-y-4">
          {error && (
            <div
              className="rounded-lg border px-3 py-2 text-xs font-medium"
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
              <label htmlFor="auth-name" className="text-xs font-medium block" style={{ color: 'var(--text-secondary)' }}>
                name
              </label>
              <div className="relative">
                <User
                  className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2"
                  strokeWidth={1.75}
                  style={{ color: 'var(--text-muted)' }}
                />
                <input
                  id="auth-name"
                  type="text"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="David"
                  required
                  className="w-full rounded-lg border py-2.5 pl-9 pr-3 text-sm"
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
            <label htmlFor="auth-email" className="text-xs font-medium block" style={{ color: 'var(--text-secondary)' }}>
              email
            </label>
            <div className="relative">
              <Mail
                className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2"
                strokeWidth={1.75}
                style={{ color: 'var(--text-muted)' }}
              />
              <input
                id="auth-email"
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="you@example.com"
                required
                className="w-full rounded-lg border py-2.5 pl-9 pr-3 text-sm"
                style={{
                  backgroundColor: 'var(--bg-input)',
                  borderColor: 'var(--border-subtle)',
                  color: 'var(--text-primary)',
                }}
              />
            </div>
          </div>

          <div className="space-y-1.5">
            <label htmlFor="auth-password" className="text-xs font-medium block" style={{ color: 'var(--text-secondary)' }}>
              password
            </label>
            <div className="relative">
              <Lock
                className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2"
                strokeWidth={1.75}
                style={{ color: 'var(--text-muted)' }}
              />
              <input
                id="auth-password"
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="min 6 characters"
                required
                minLength={isSupabaseConfigured ? 6 : 4}
                className="w-full rounded-lg border py-2.5 pl-9 pr-3 text-sm"
                style={{
                  backgroundColor: 'var(--bg-input)',
                  borderColor: 'var(--border-subtle)',
                  color: 'var(--text-primary)',
                }}
              />
            </div>
          </div>

          {mode === 'signup' && (
            <div className="space-y-2 pt-1">
              <div className="flex items-center justify-between text-xs">
                <span className="font-medium" style={{ color: 'var(--text-secondary)' }}>
                  daily quota
                </span>
                <span className="font-semibold tabular-nums" style={{ color: 'var(--accent-primary)' }}>
                  {dailyQuota} / day
                </span>
              </div>
              <div className="grid grid-cols-4 gap-2">
                {[1, 2, 3, 5].map((n) => (
                  <button
                    key={n}
                    type="button"
                    onClick={() => setDailyQuota(n)}
                    className="rounded-lg border py-2 text-xs font-semibold tabular-nums transition-colors"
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
            className="flex w-full items-center justify-center gap-2 rounded-xl py-3 text-sm font-semibold text-white transition-colors hover:opacity-95 active:scale-[0.99] disabled:opacity-60"
            style={{ backgroundColor: 'var(--accent-primary)' }}
          >
            {loading ? 'please wait' : mode === 'signup' ? 'create account' : 'log in'}
            <ArrowRight className="h-4 w-4" strokeWidth={1.75} />
          </button>
        </form>

        <div className="pt-1 text-center">
          <button
            type="button"
            onClick={handleGuest}
            className="text-xs font-medium transition-colors hover:underline"
            style={{ color: 'var(--text-secondary)' }}
          >
            continue as guest
          </button>
        </div>
      </div>
    </div>
  );
}
