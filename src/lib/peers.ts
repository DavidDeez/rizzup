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

export interface PeerSignalReply {
  id: string;
  signalId: string;
  userId: string;
  senderName: string;
  message: string;
  createdAt: string;
}

export interface PeerSignal {
  id: string;
  userId: string;
  senderName: string;
  locationName: string;
  note?: string;
  lat?: number;
  lng?: number;
  createdAt: string;
  avgRating: number | null;
  ratingCount: number;
  myRating: number | null;
  replies: PeerSignalReply[];
}

export async function fetchPeerSignals(myUserId: string): Promise<PeerSignal[]> {
  if (!supabase || !myUserId) return [];
  const sinceIso = new Date(Date.now() - 24 * 60 * 60 * 1000).toISOString();

  const { data: signals, error } = await supabase
    .from('peer_signals')
    .select('*')
    .gte('created_at', sinceIso)
    .order('created_at', { ascending: false })
    .limit(20);

  if (error || !signals || signals.length === 0) return [];
  const ids = signals.map((s) => s.id as string);

  const [ratingsRes, repliesRes] = await Promise.all([
    supabase.from('peer_signal_ratings').select('*').in('signal_id', ids),
    supabase
      .from('peer_signal_replies')
      .select('*')
      .in('signal_id', ids)
      .order('created_at', { ascending: true }),
  ]);

  const ratings = ratingsRes.data || [];
  const replies = repliesRes.data || [];

  return signals.map((s) => {
    const sRatings = ratings.filter((r) => r.signal_id === s.id);
    const sum = sRatings.reduce((acc, r) => acc + Number(r.rating || 0), 0);
    const avg = sRatings.length > 0 ? Math.round((sum / sRatings.length) * 10) / 10 : null;
    const mine = sRatings.find((r) => r.user_id === myUserId);

    const sReplies: PeerSignalReply[] = replies
      .filter((rep) => rep.signal_id === s.id)
      .map((rep) => ({
        id: String(rep.id),
        signalId: String(rep.signal_id),
        userId: String(rep.user_id),
        senderName: String(rep.sender_name || 'Friend'),
        message: String(rep.message || ''),
        createdAt: String(rep.created_at),
      }));

    return {
      id: String(s.id),
      userId: String(s.user_id),
      senderName: String(s.sender_name || 'Friend'),
      locationName: String(s.location_name || ''),
      note: s.note ? String(s.note) : undefined,
      lat: typeof s.lat === 'number' ? s.lat : undefined,
      lng: typeof s.lng === 'number' ? s.lng : undefined,
      createdAt: String(s.created_at),
      avgRating: avg,
      ratingCount: sRatings.length,
      myRating: mine ? Number(mine.rating) : null,
      replies: sReplies,
    };
  });
}

export async function createPeerSignal(input: {
  userId: string;
  senderName: string;
  locationName: string;
  note?: string;
  lat?: number;
  lng?: number;
  initialRating?: number | null;
}): Promise<{ ok: true } | { ok: false; error: string }> {
  if (!supabase) return { ok: false, error: 'Supabase not configured.' };
  const loc = input.locationName.trim();
  if (!loc) return { ok: false, error: 'Enter a spot or location name.' };

  const { data, error } = await supabase
    .from('peer_signals')
    .insert({
      user_id: input.userId,
      sender_name: input.senderName || 'Friend',
      location_name: loc,
      note: input.note?.trim() || null,
      lat: input.lat ?? null,
      lng: input.lng ?? null,
    })
    .select('id')
    .single();

  if (error || !data) {
    return {
      ok: false,
      error: 'Run the latest supabase/schema.sql in Supabase SQL Editor to enable spot signals.',
    };
  }

  if (input.initialRating && input.initialRating >= 1 && input.initialRating <= 10) {
    await ratePeerSignal(String(data.id), input.userId, input.initialRating);
  }

  return { ok: true };
}

export async function ratePeerSignal(
  signalId: string,
  userId: string,
  rating: number
): Promise<boolean> {
  if (!supabase) return false;
  const { error } = await supabase.from('peer_signal_ratings').upsert(
    {
      signal_id: signalId,
      user_id: userId,
      rating,
    },
    { onConflict: 'signal_id,user_id' }
  );
  return !error;
}

export async function replyToPeerSignal(
  signalId: string,
  userId: string,
  senderName: string,
  message: string
): Promise<boolean> {
  if (!supabase || !message.trim()) return false;
  const { error } = await supabase.from('peer_signal_replies').insert({
    signal_id: signalId,
    user_id: userId,
    sender_name: senderName || 'Friend',
    message: message.trim(),
  });
  return !error;
}

export async function deletePeerSignal(signalId: string, userId: string): Promise<boolean> {
  if (!supabase) return false;
  const { error } = await supabase
    .from('peer_signals')
    .delete()
    .eq('id', signalId)
    .eq('user_id', userId);
  return !error;
}
