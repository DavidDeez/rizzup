import { createClient, type SupabaseClient } from '@supabase/supabase-js';
import type { AppData, Approach, Person } from '../types/models';
import type { AuthUser } from './auth';
import { createInitialData, normalizeAppData } from './storage';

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

/**
 * Fetches user data from normalized tables (`user_profiles`, `people`, `approaches`).
 * Falls back transparently to legacy `user_app_data` if the normalized tables haven't been created yet.
 */
export async function supabaseFetchData(userId: string): Promise<AppData | null> {
  if (!supabase || !userId) return null;
  try {
    const [profileRes, peopleRes, approachesRes] = await Promise.all([
      supabase.from('user_profiles').select('*').eq('user_id', userId).maybeSingle(),
      supabase.from('people').select('*').eq('user_id', userId),
      supabase.from('approaches').select('*').eq('user_id', userId),
    ]);

    // If normalized tables exist and responded without relation error
    if (!profileRes.error && !peopleRes.error && !approachesRes.error) {
      if (!profileRes.data && (!peopleRes.data || peopleRes.data.length === 0) && (!approachesRes.data || approachesRes.data.length === 0)) {
        // Check legacy table once for migration
        const legacy = await supabase
          .from('user_app_data')
          .select('data')
          .eq('user_id', userId)
          .maybeSingle();
        if (!legacy.error && legacy.data?.data) {
          const normalized = normalizeAppData(legacy.data.data as Partial<AppData>);
          void supabaseSaveData(userId, normalized);
          return normalized;
        }
        return null;
      }

      const base = createInitialData();
      const people: Person[] = (peopleRes.data || []).map((row) => ({
        id: row.id,
        name: row.name,
        avatarColor: row.avatar_color,
        firstApproachedDate: row.first_approached_date,
        lastInteractionDate: row.last_interaction_date,
        whereMet: row.where_met || undefined,
        notes: row.notes || undefined,
        status: row.status,
        archived: Boolean(row.archived),
        interactions: Array.isArray(row.interactions) ? row.interactions : [],
        createdAt: row.created_at,
        updatedAt: row.updated_at,
      }));

      const approaches: Approach[] = (approachesRes.data || []).map((row) => ({
        id: row.id,
        personId: row.person_id || undefined,
        personName: row.person_name || undefined,
        timestamp: row.timestamp,
        localDate: row.local_date,
        location: row.location || undefined,
        starter: row.starter || undefined,
        notes: row.notes || undefined,
        rating: typeof row.rating === 'number' ? row.rating : undefined,
        outcome: row.outcome,
        createdAt: row.created_at,
        updatedAt: row.updated_at,
      }));

      return normalizeAppData({
        version: 1,
        settings: { ...base.settings, ...(profileRes.data?.settings || {}) },
        approaches,
        people,
        completedChallengeDates: profileRes.data?.completed_challenge_dates || [],
        celebratedDates: profileRes.data?.celebrated_dates || [],
        frozenDates: profileRes.data?.frozen_dates || [],
        lastNotifiedSlot: profileRes.data?.last_notified_slot || undefined,
        longestStreakRecord: profileRes.data?.longest_streak_record || 0,
      });
    }

    // Legacy fallback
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

/**
 * Syncs user data to normalized Postgres tables (`user_profiles`, `people`, `approaches`)
 * with diff-based row cleanup, falling back to `user_app_data` if normalized tables are not created yet.
 */
export async function supabaseSaveData(userId: string, appData: AppData): Promise<boolean> {
  if (!supabase || !userId) return false;
  try {
    const now = new Date().toISOString();

    const profileSave = await supabase.from('user_profiles').upsert(
      {
        user_id: userId,
        settings: appData.settings,
        completed_challenge_dates: appData.completedChallengeDates,
        celebrated_dates: appData.celebratedDates,
        frozen_dates: appData.frozenDates,
        last_notified_slot: appData.lastNotifiedSlot || null,
        longest_streak_record: appData.longestStreakRecord,
        updated_at: now,
      },
      { onConflict: 'user_id' }
    );

    if (!profileSave.error) {
      // Sync people rows
      const peopleRows = appData.people.map((p) => ({
        id: p.id,
        user_id: userId,
        name: p.name,
        avatar_color: p.avatarColor,
        first_approached_date: p.firstApproachedDate,
        last_interaction_date: p.lastInteractionDate,
        where_met: p.whereMet || null,
        notes: p.notes || null,
        status: p.status,
        archived: p.archived,
        interactions: p.interactions,
        created_at: p.createdAt,
        updated_at: p.updatedAt,
      }));

      if (peopleRows.length > 0) {
        await supabase.from('people').upsert(peopleRows, { onConflict: 'id' });
      }
      const existingPeople = await supabase.from('people').select('id').eq('user_id', userId);
      if (!existingPeople.error && existingPeople.data) {
        const keepIds = new Set(appData.people.map((p) => p.id));
        const toDelete = existingPeople.data.map((r) => r.id).filter((id) => !keepIds.has(id));
        if (toDelete.length > 0) {
          await supabase.from('people').delete().in('id', toDelete).eq('user_id', userId);
        }
      }

      // Sync approaches rows
      const approachRows = appData.approaches.map((a) => ({
        id: a.id,
        user_id: userId,
        person_id: a.personId || null,
        person_name: a.personName || null,
        timestamp: a.timestamp,
        local_date: a.localDate,
        location: a.location || null,
        starter: a.starter || null,
        notes: a.notes || null,
        rating: typeof a.rating === 'number' ? a.rating : null,
        outcome: a.outcome,
        created_at: a.createdAt,
        updated_at: a.updatedAt,
      }));

      if (approachRows.length > 0) {
        await supabase.from('approaches').upsert(approachRows, { onConflict: 'id' });
      }
      const existingApproaches = await supabase
        .from('approaches')
        .select('id')
        .eq('user_id', userId);
      if (!existingApproaches.error && existingApproaches.data) {
        const keepIds = new Set(appData.approaches.map((a) => a.id));
        const toDelete = existingApproaches.data
          .map((r) => r.id)
          .filter((id) => !keepIds.has(id));
        if (toDelete.length > 0) {
          await supabase.from('approaches').delete().in('id', toDelete).eq('user_id', userId);
        }
      }

      return true;
    }

    // Legacy fallback if normalized tables are not created yet
    const { error } = await supabase.from('user_app_data').upsert(
      {
        user_id: userId,
        data: appData,
        updated_at: now,
      },
      { onConflict: 'user_id' }
    );
    return !error;
  } catch {
    return false;
  }
}
