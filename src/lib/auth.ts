import { setAuthToken } from './api';

export interface AuthUser {
  id: string;
  name: string;
  email: string;
  isGuest?: boolean;
  createdAt: string;
}

interface StoredAccount {
  id: string;
  name: string;
  email: string;
  password: string;
  createdAt: string;
}

const ACCOUNTS_KEY = 'rizzup_accounts_v1';
const SESSION_KEY = 'rizzup_session_v1';

function loadAccounts(): StoredAccount[] {
  try {
    const raw = localStorage.getItem(ACCOUNTS_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

function saveAccounts(accounts: StoredAccount[]) {
  try {
    localStorage.setItem(ACCOUNTS_KEY, JSON.stringify(accounts));
  } catch (err) {
    console.error('Failed to save accounts:', err);
  }
}

export function getCurrentUser(): AuthUser | null {
  try {
    const raw = localStorage.getItem(SESSION_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as AuthUser;
    if (!parsed || !parsed.id) return null;
    return parsed;
  } catch {
    return null;
  }
}

export function setSessionUser(user: AuthUser | null) {
  try {
    if (!user) {
      localStorage.removeItem(SESSION_KEY);
    } else {
      localStorage.setItem(SESSION_KEY, JSON.stringify(user));
    }
  } catch (err) {
    console.error('Failed to persist session:', err);
  }
}

function setSession(user: AuthUser | null) {
  setSessionUser(user);
}

export function signUpLocal(
  name: string,
  email: string,
  password: string
): { ok: true; user: AuthUser } | { ok: false; error: string } {
  const cleanName = name.trim();
  const cleanEmail = email.trim().toLowerCase();

  if (!cleanName) return { ok: false, error: 'Please enter your name.' };
  if (!cleanEmail || !cleanEmail.includes('@')) {
    return { ok: false, error: 'Please enter a valid email address.' };
  }
  if (password.length < 4) {
    return { ok: false, error: 'Password must be at least 4 characters.' };
  }

  const accounts = loadAccounts();
  if (accounts.some((a) => a.email === cleanEmail)) {
    return { ok: false, error: 'An account with this email already exists. Try logging in.' };
  }

  const newAccount: StoredAccount = {
    id: `usr_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 7)}`,
    name: cleanName,
    email: cleanEmail,
    password,
    createdAt: new Date().toISOString(),
  };

  saveAccounts([...accounts, newAccount]);

  const sessionUser: AuthUser = {
    id: newAccount.id,
    name: newAccount.name,
    email: newAccount.email,
    createdAt: newAccount.createdAt,
  };
  setSession(sessionUser);
  return { ok: true, user: sessionUser };
}

export function logInLocal(
  email: string,
  password: string
): { ok: true; user: AuthUser } | { ok: false; error: string } {
  const cleanEmail = email.trim().toLowerCase();
  if (!cleanEmail) return { ok: false, error: 'Please enter your email.' };
  if (!password) return { ok: false, error: 'Please enter your password.' };

  const accounts = loadAccounts();
  const match = accounts.find((a) => a.email === cleanEmail);
  if (!match || match.password !== password) {
    return { ok: false, error: 'Invalid email or password.' };
  }

  const sessionUser: AuthUser = {
    id: match.id,
    name: match.name,
    email: match.email,
    createdAt: match.createdAt,
  };
  setSession(sessionUser);
  return { ok: true, user: sessionUser };
}

export function continueAsGuest(): AuthUser {
  const guest: AuthUser = {
    id: 'guest_local',
    name: 'Guest',
    email: 'Local device only',
    isGuest: true,
    createdAt: new Date().toISOString(),
  };
  setSession(guest);
  return guest;
}

export function logOutLocal() {
  setSession(null);
  setAuthToken(null);
}
