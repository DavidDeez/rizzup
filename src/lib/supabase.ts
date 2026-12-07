import { createClient, type SupabaseClient } from '@supabase/supabase-js';
import type { AppData } from '../types/models';
import type { AuthUser } from './auth';

const supabaseUrl =
  import.meta.env.VITE_SUPABASE_URL || 'https://rmenbmvzquvzcfjbipoe.supabase.co';
const supabaseKey =
  import.meta.env.VITE_SUPABASE_ANON_KEY ||
  'sb_publishable_Ed_uSMX2D39XY206bsgybg_0ClA0YUf';

export const isSupabaseConfigured = Boolean(supabaseUrl && supabaseKey);

export const supabase: SupabaseClient | null = isSupabaseConfigured
  ? createClient(supabaseUrl, supabaseKey)
  : null;

function mapSupabaseUser(user: {
  id: string;
  email?: string;
  created_at?: string;
  user_metadata?: Record<string, unknown>;
}): AuthUser {
  const metaName = typeof user.user_metadata?.name === 'string' ? user.user_metadata.name : '';
  return {
    id: user.id,
    name: metaName || (user.email ? user.email.split('@')[0] : 'User'),
    email: user.email || '',
    createdAt: user.created_at || new Date().toISOString(),
  };
}

export async function supabaseGetSessionUser(): Promise<AuthUser | null> {
  if (!supabase) return null;
  try {
    const { data, error } = await supabase.auth.getSession();
    if (error || !data.session?.user) return null;
    return mapSupabaseUser(data.session.user);
  } catch {
    return null;
  }
}

export async function supabaseSignUp(
  name: string,
  email: string,
  password: string,
  initialData?: AppData
): Promise<
  | { ok: true; user: AuthUser; data: AppData | null; needsEmailConfirm?: boolean }
  | { ok: false; error: string }
> {
  if (!supabase) return { ok: false, error: 'Supabase is not configured.' };

  const cleanName = name.trim();
  const cleanEmail = email.trim().toLowerCase();

  if (!cleanName) return { ok: false, error: 'Please enter your name.' };
  if (!cleanEmail || !cleanEmail.includes('@')) {
    return { ok: false, error: 'Please enter a valid email address.' };
  }
  if (password.length < 6) {
    return { ok: false, error: 'Password must be at least 6 characters.' };
  }

  const { data, error } = await supabase.auth.signUp({
    email: cleanEmail,
    password,
    options: {
      data: { name: cleanName },
    },
  });

  if (error) {
    return { ok: false, error: error.message };
  }

  if (!data.user) {
    return { ok: false, error: 'Could not create account.' };
  }

  const authUser = mapSupabaseUser(data.user);

  // Supabase returns session=null when "Confirm email" is enabled on the project
  if (!data.session) {
    return { ok: true, user: authUser, data: initialData || null, needsEmailConfirm: true };
  }

  if (initialData) {
    await supabaseSaveData(authUser.id, initialData);
  }

  return { ok: true, user: authUser, data: initialData || null };
}

export async function supabaseLogIn(
  email: string,
  password: string
): Promise<
  | { ok: true; user: AuthUser; data: AppData | null }
  | { ok: false; error: string }
> {
  if (!supabase) return { ok: false, error: 'Supabase is not configured.' };

  const cleanEmail = email.trim().toLowerCase();
  if (!cleanEmail || !password) {
    return { ok: false, error: 'Please enter both email and password.' };
  }

  const { data, error } = await supabase.auth.signInWithPassword({
    email: cleanEmail,
    password,
  });

  if (error) {
    return { ok: false, error: error.message };
  }

  if (!data.user) {
    return { ok: false, error: 'Invalid email or password.' };
  }

  const authUser = mapSupabaseUser(data.user);
  const savedData = await supabaseFetchData(authUser.id);
  return { ok: true, user: authUser, data: savedData };
}

export async function supabaseLogOut(): Promise<void> {
  if (!supabase) return;
  try {
    await supabase.auth.signOut();
  } catch {
    // ignore
  }
}

export async function supabaseResetPassword(
  email: string
): Promise<{ ok: true } | { ok: false; error: string }> {
  if (!supabase) return { ok: false, error: 'Supabase is not configured.' };
  const cleanEmail = email.trim().toLowerCase();
  if (!cleanEmail || !cleanEmail.includes('@')) {
    return { ok: false, error: 'Enter your email address first.' };
  }
  const { error } = await supabase.auth.resetPasswordForEmail(cleanEmail, {
    redirectTo: window.location.origin,
  });
  if (error) return { ok: false, error: error.message };
  return { ok: true };
}

export async function supabaseFetchData(userId: string): Promise<AppData | null> {
  if (!supabase || !userId) return null;
  try {
    const { data, error } = await supabase
      .from('user_app_data')
      .select('data')
      .eq('user_id', userId)
      .maybeSingle();

    if (error || !data?.data) return null;
    return data.data as AppData;
  } catch {
    return null;
  }
}

export async function supabaseSaveData(userId: string, appData: AppData): Promise<boolean> {
  if (!supabase || !userId) return false;
  try {
    const { error } = await supabase.from('user_app_data').upsert(
      {
        user_id: userId,
        data: appData,
        updated_at: new Date().toISOString(),
      },
      { onConflict: 'user_id' }
    );
    return !error;
  } catch {
    return false;
  }
}
