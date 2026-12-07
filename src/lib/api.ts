import type { AppData } from '../types/models';
import type { AuthUser } from './auth';

const API_BASE = import.meta.env.VITE_API_URL || '';
const TOKEN_KEY = 'rizzup_auth_token_v1';

export function getAuthToken(): string | null {
  try {
    return localStorage.getItem(TOKEN_KEY);
  } catch {
    return null;
  }
}

export function setAuthToken(token: string | null) {
  try {
    if (!token) {
      localStorage.removeItem(TOKEN_KEY);
    } else {
      localStorage.setItem(TOKEN_KEY, token);
    }
  } catch {
    // ignore storage errors
  }
}

export async function apiSignUp(
  name: string,
  email: string,
  password: string,
  initialData?: AppData
): Promise<
  | { ok: true; user: AuthUser; token: string; data: AppData | null }
  | { ok: false; error: string; networkError?: boolean }
> {
  try {
    const res = await fetch(`${API_BASE}/api/auth/signup`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ name, email, password, initialData }),
    });
    const body = await res.json().catch(() => ({}));
    if (!res.ok) {
      if (res.status === 404 || res.status === 405) {
        return { ok: false, error: 'Backend unavailable.', networkError: true };
      }
      return { ok: false, error: body.error || 'Could not create account.' };
    }
    setAuthToken(body.token);
    return { ok: true, user: body.user, token: body.token, data: body.data || null };
  } catch {
    return { ok: false, error: 'Backend unreachable.', networkError: true };
  }
}

export async function apiLogIn(
  email: string,
  password: string
): Promise<
  | { ok: true; user: AuthUser; token: string; data: AppData | null }
  | { ok: false; error: string; networkError?: boolean }
> {
  try {
    const res = await fetch(`${API_BASE}/api/auth/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email, password }),
    });
    const body = await res.json().catch(() => ({}));
    if (!res.ok) {
      if (res.status === 404 || res.status === 405) {
        return { ok: false, error: 'Backend unavailable.', networkError: true };
      }
      return { ok: false, error: body.error || 'Invalid email or password.' };
    }
    setAuthToken(body.token);
    return { ok: true, user: body.user, token: body.token, data: body.data || null };
  } catch {
    return { ok: false, error: 'Backend unreachable.', networkError: true };
  }
}

export async function apiFetchUserData(): Promise<AppData | null> {
  const token = getAuthToken();
  if (!token) return null;
  try {
    const res = await fetch(`${API_BASE}/api/data`, {
      headers: { Authorization: `Bearer ${token}` },
    });
    if (!res.ok) return null;
    const body = await res.json().catch(() => ({}));
    return body.data || null;
  } catch {
    return null;
  }
}

export async function apiSaveUserData(data: AppData): Promise<boolean> {
  const token = getAuthToken();
  if (!token) return false;
  try {
    const res = await fetch(`${API_BASE}/api/data`, {
      method: 'PUT',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${token}`,
      },
      body: JSON.stringify({ data }),
    });
    return res.ok;
  } catch {
    return false;
  }
}
