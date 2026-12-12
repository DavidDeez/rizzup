import { supabase } from './supabase';

export interface PeerProfile {
  userId: string;
  shareCode: string;
  displayName: string;
  sharingEnabled: boolean;
  currentStreak: number;
  longestStreak: number;
  todayCount: number;
  dailyQuota: number;
  totalApproaches: number;
  level: number;
  totalXp: number;
  updatedAt: string;
}

export interface MyPeerStatsPayload {
  userId: string;
  displayName: string;
  sharingEnabled: boolean;
  currentStreak: number;
  longestStreak: number;
  todayCount: number;
  dailyQuota: number;
  totalApproaches: number;
  level: number;
  totalXp: number;
}

function generateShareCode(seed: string): string {
  const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  let hash = 0;
  for (let i = 0; i < seed.length; i++) {
    hash = (hash * 31 + seed.charCodeAt(i)) >>> 0;
  }
  let code = '';
  for (let i = 0; i < 6; i++) {
    hash = (hash * 1664525 + 1013904223) >>> 0;
    code += chars[hash % chars.length];
  }
  return `RZ-${code}`;
}

function mapPeerRow(row: Record<string, unknown>): PeerProfile {
  return {
    userId: String(row.user_id || ''),
    shareCode: String(row.share_code || ''),
    displayName: String(row.display_name || 'Friend'),
    sharingEnabled: Boolean(row.sharing_enabled),
    currentStreak: Number(row.current_streak) || 0,
    longestStreak: Number(row.longest_streak) || 0,
    todayCount: Number(row.today_count) || 0,
    dailyQuota: Number(row.daily_quota) || 2,
    totalApproaches: Number(row.total_approaches) || 0,
    level: Number(row.level) || 1,
    totalXp: Number(row.total_xp) || 0,
    updatedAt: String(row.updated_at || new Date().toISOString()),
  };
}

export async function fetchMyPeerProfile(userId: string): Promise<PeerProfile | null> {
  if (!supabase || !userId) return null;
  const { data, error } = await supabase
    .from('peer_profiles')
    .select('*')
    .eq('user_id', userId)
    .maybeSingle();
  if (error || !data) return null;
  return mapPeerRow(data as Record<string, unknown>);
}

export async function upsertMyPeerStats(
  payload: MyPeerStatsPayload,
  existingShareCode?: string
): Promise<{ ok: true; profile: PeerProfile } | { ok: false; error: string }> {
  if (!supabase) return { ok: false, error: 'Supabase not configured.' };
  const shareCode = existingShareCode || generateShareCode(payload.userId);
  const now = new Date().toISOString();

  const { data, error } = await supabase
    .from('peer_profiles')
    .upsert(
      {
        user_id: payload.userId,
        share_code: shareCode,
        display_name: payload.displayName || 'User',
        sharing_enabled: payload.sharingEnabled,
        current_streak: payload.currentStreak,
        longest_streak: payload.longestStreak,
        today_count: payload.todayCount,
        daily_quota: payload.dailyQuota,
        total_approaches: payload.totalApproaches,
        level: payload.level,
        total_xp: payload.totalXp,
        updated_at: now,
      },
      { onConflict: 'user_id' }
    )
    .select('*')
    .single();

  if (error || !data) {
    return {
      ok: false,
      error: 'Run the latest supabase/schema.sql in Supabase SQL Editor to enable peer tracking.',
    };
  }

  return { ok: true, profile: mapPeerRow(data as Record<string, unknown>) };
}

export async function followPeerByCode(
  code: string
): Promise<{ ok: true; name: string } | { ok: false; error: string }> {
  if (!supabase) return { ok: false, error: 'Supabase not configured.' };
  const cleaned = code.trim().toUpperCase();
  if (!cleaned) return { ok: false, error: 'Enter your friend’s share code.' };

  const { data, error } = await supabase.rpc('follow_peer_by_code', { p_code: cleaned });
  if (error) {
    return {
      ok: false,
      error: 'Could not add friend. Make sure you ran the latest supabase/schema.sql.',
    };
  }
  if (!data?.ok) {
    return { ok: false, error: data?.error || 'Invalid code or sharing is turned off.' };
  }
  return { ok: true, name: String(data.name || 'Friend') };
}

export async function fetchFollowedPeers(myUserId: string): Promise<PeerProfile[]> {
  if (!supabase || !myUserId) return [];
  const { data: follows, error: fErr } = await supabase
    .from('peer_follows')
    .select('target_user_id')
    .eq('follower_id', myUserId);

  if (fErr || !follows || follows.length === 0) return [];
  const targetIds = follows.map((f) => f.target_user_id);

  const { data: profiles, error: pErr } = await supabase
    .from('peer_profiles')
    .select('*')
    .in('user_id', targetIds)
    .eq('sharing_enabled', true);

  if (pErr || !profiles) return [];
  return profiles
    .map((row) => mapPeerRow(row as Record<string, unknown>))
    .sort((a, b) => b.currentStreak - a.currentStreak || b.totalApproaches - a.totalApproaches);
}

export async function unfollowPeer(myUserId: string, targetUserId: string): Promise<boolean> {
  if (!supabase || !myUserId || !targetUserId) return false;
  const { error } = await supabase
    .from('peer_follows')
    .delete()
    .eq('follower_id', myUserId)
    .eq('target_user_id', targetUserId);
  return !error;
}
