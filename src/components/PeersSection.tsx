import { useCallback, useEffect, useState } from 'react';
import {
  Check,
  Copy,
  Flame,
  RefreshCw,
  Trash2,
  UserPlus,
  Users,
} from 'lucide-react';
import type { AuthUser } from '../lib/auth';
import { useApp } from '../context/AppContext';
import {
  fetchFollowedPeers,
  fetchMyPeerProfile,
  followPeerByCode,
  unfollowPeer,
  upsertMyPeerStats,
  type PeerProfile,
} from '../lib/peers';
import { isSupabaseConfigured } from '../lib/supabase';

interface PeersSectionProps {
  user: AuthUser;
}

export function PeersSection({ user }: PeersSectionProps) {
  const { data, streakStats, xpStats } = useApp();

  const [myProfile, setMyProfile] = useState<PeerProfile | null>(null);
  const [peers, setPeers] = useState<PeerProfile[]>([]);
  const [codeInput, setCodeInput] = useState('');
  const [copied, setCopied] = useState(false);
  const [loading, setLoading] = useState(false);
  const [statusMsg, setStatusMsg] = useState<{ type: 'ok' | 'err'; text: string } | null>(null);

  const canUsePeers = isSupabaseConfigured && !user.isGuest;

  const loadAll = useCallback(async () => {
    if (!canUsePeers) return;
    setLoading(true);
    try {
      const [mine, list] = await Promise.all([
        fetchMyPeerProfile(user.id),
        fetchFollowedPeers(user.id),
      ]);
      setMyProfile(mine);
      setPeers(list);
    } finally {
      setLoading(false);
    }
  }, [canUsePeers, user.id]);

  useEffect(() => {
    void loadAll();
  }, [loadAll]);

  // Keep my shared stats fresh when sharing is enabled
  useEffect(() => {
    if (!canUsePeers || !myProfile?.sharingEnabled) return;
    const t = window.setTimeout(() => {
      void upsertMyPeerStats(
        {
          userId: user.id,
          displayName: user.name,
          sharingEnabled: true,
          currentStreak: streakStats.currentStreak,
          longestStreak: streakStats.longestStreak,
          todayCount: streakStats.todayCount,
          dailyQuota: data.settings.dailyQuota,
          totalApproaches: data.approaches.length,
          level: xpStats.level,
          totalXp: xpStats.totalXp,
        },
        myProfile.shareCode
      );
    }, 800);
    return () => window.clearTimeout(t);
  }, [
    canUsePeers,
    myProfile?.sharingEnabled,
    myProfile?.shareCode,
    user.id,
    user.name,
    streakStats.currentStreak,
    streakStats.longestStreak,
    streakStats.todayCount,
    data.settings.dailyQuota,
    data.approaches.length,
    xpStats.level,
    xpStats.totalXp,
  ]);

  if (!canUsePeers) {
    return (
      <section
        className="rounded-2xl border p-4 space-y-1.5"
        style={{
          backgroundColor: 'var(--bg-card)',
          borderColor: 'var(--border-subtle)',
        }}
      >
        <div className="flex items-center gap-2 text-xs font-semibold">
          <Users className="h-4 w-4" strokeWidth={1.75} style={{ color: 'var(--accent-primary)' }} />
          peer tracking
        </div>
        <p className="text-xs" style={{ color: 'var(--text-muted)' }}>
          Log in with a Supabase account to share your code and track friends who give you permission.
        </p>
      </section>
    );
  }

  const sharingEnabled = Boolean(myProfile?.sharingEnabled);

  const handleToggleSharing = async () => {
    setStatusMsg(null);
    setLoading(true);
    try {
      const next = !sharingEnabled;
      const res = await upsertMyPeerStats(
        {
          userId: user.id,
          displayName: user.name,
          sharingEnabled: next,
          currentStreak: streakStats.currentStreak,
          longestStreak: streakStats.longestStreak,
          todayCount: streakStats.todayCount,
          dailyQuota: data.settings.dailyQuota,
          totalApproaches: data.approaches.length,
          level: xpStats.level,
          totalXp: xpStats.totalXp,
        },
        myProfile?.shareCode
      );
      if (!res.ok) {
        setStatusMsg({ type: 'err', text: res.error });
      } else {
        setMyProfile(res.profile);
        setStatusMsg({
          type: 'ok',
          text: next
            ? 'Sharing enabled. Send your code to a friend.'
            : 'Sharing turned off. Friends can no longer see your stats.',
        });
      }
    } finally {
      setLoading(false);
    }
  };

  const handleCopyCode = async () => {
    if (!myProfile?.shareCode) return;
    try {
      await navigator.clipboard.writeText(myProfile.shareCode);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1800);
    } catch {
      // ignore
    }
  };

  const handleAddFriend = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!codeInput.trim()) return;
    setStatusMsg(null);
    setLoading(true);
    try {
      const res = await followPeerByCode(codeInput);
      if (!res.ok) {
        setStatusMsg({ type: 'err', text: res.error });
      } else {
        setCodeInput('');
        setStatusMsg({ type: 'ok', text: `Now tracking ${res.name}` });
        await loadAll();
      }
    } finally {
      setLoading(false);
    }
  };

  const handleRemoveFriend = async (targetUserId: string) => {
    await unfollowPeer(user.id, targetUserId);
    setPeers((prev) => prev.filter((p) => p.userId !== targetUserId));
  };

  return (
    <section
      className="rounded-2xl border p-4 space-y-4"
      style={{
        backgroundColor: 'var(--bg-card)',
        borderColor: 'var(--border-subtle)',
      }}
    >
      {/* Header */}
      <div className="flex items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <Users className="h-4 w-4" strokeWidth={1.75} style={{ color: 'var(--accent-primary)' }} />
          <h2 className="text-sm font-semibold">friends (opt-in)</h2>
        </div>
        <button
          type="button"
          onClick={() => void loadAll()}
          disabled={loading}
          aria-label="Refresh friends"
          className="rounded-lg p-1.5 transition-colors hover:bg-white/5 disabled:opacity-40"
          style={{ color: 'var(--text-muted)' }}
        >
          <RefreshCw className={`h-3.5 w-3.5 ${loading ? 'animate-spin' : ''}`} strokeWidth={1.75} />
        </button>
      </div>

      {/* My Permission Toggle + Share Code */}
      <div
        className="rounded-xl border p-3.5 space-y-3"
        style={{
          backgroundColor: 'var(--bg-input)',
          borderColor: 'var(--border-subtle)',
        }}
      >
        <div className="flex items-center justify-between gap-3">
          <div className="min-w-0">
            <div className="text-xs font-semibold">allow friends to track me</div>
            <div className="text-[11px]" style={{ color: 'var(--text-muted)' }}>
              shares streak and counts only, never notes or names
            </div>
          </div>
          <button
            type="button"
            role="switch"
            aria-checked={sharingEnabled}
            disabled={loading}
            onClick={() => void handleToggleSharing()}
            className="shrink-0 rounded-full border px-3 py-1 text-xs font-semibold transition-colors"
            style={{
              backgroundColor: sharingEnabled ? 'var(--accent-primary)' : 'var(--bg-card)',
              borderColor: sharingEnabled ? 'var(--accent-primary)' : 'var(--border-strong)',
              color: sharingEnabled ? '#ffffff' : 'var(--text-secondary)',
            }}
          >
            {sharingEnabled ? 'on' : 'off'}
          </button>
        </div>

        {sharingEnabled && myProfile?.shareCode && (
          <div
            className="flex items-center justify-between gap-2 border-t pt-2.5"
            style={{ borderColor: 'var(--border-subtle)' }}
          >
            <div>
              <div className="text-[10px]" style={{ color: 'var(--text-muted)' }}>
                your share code
              </div>
              <div className="text-sm font-semibold tracking-wider tabular-nums" style={{ color: 'var(--accent-primary)' }}>
                {myProfile.shareCode}
              </div>
            </div>
            <button
              type="button"
              onClick={() => void handleCopyCode()}
              className="inline-flex items-center gap-1.5 rounded-lg border px-3 py-1.5 text-xs font-semibold transition-colors hover:bg-white/5"
              style={{ borderColor: 'var(--border-strong)' }}
            >
              {copied ? (
                <>
                  <Check className="h-3.5 w-3.5" style={{ color: 'var(--success)' }} />
                  copied
                </>
              ) : (
                <>
                  <Copy className="h-3.5 w-3.5" />
                  copy
                </>
              )}
            </button>
          </div>
        )}
      </div>

      {/* Add Friend by Share Code */}
      <form onSubmit={(e) => void handleAddFriend(e)} className="flex gap-2">
        <input
          type="text"
          value={codeInput}
          onChange={(e) => setCodeInput(e.target.value)}
          placeholder="Friend’s code (e.g. RZ-4K9M2A)"
          maxLength={16}
          className="flex-1 rounded-xl border px-3 py-2 text-xs"
          style={{
            backgroundColor: 'var(--bg-input)',
            borderColor: 'var(--border-subtle)',
            color: 'var(--text-primary)',
          }}
        />
        <button
          type="submit"
          disabled={loading || !codeInput.trim()}
          className="inline-flex items-center gap-1.5 rounded-xl px-3.5 py-2 text-xs font-semibold text-white transition-opacity disabled:opacity-40"
          style={{ backgroundColor: 'var(--accent-primary)' }}
        >
          <UserPlus className="h-3.5 w-3.5" strokeWidth={1.75} />
          add
        </button>
      </form>

      {statusMsg && (
        <p
          className="text-xs font-medium"
          style={{ color: statusMsg.type === 'ok' ? 'var(--success)' : 'var(--danger)' }}
        >
          {statusMsg.text}
        </p>
      )}

      {/* Tracked Friends List */}
      {peers.length === 0 ? (
        <p className="text-center text-xs py-2" style={{ color: 'var(--text-muted)' }}>
          No friends tracked yet. Ask a friend to turn on sharing and send you their code.
        </p>
      ) : (
        <div className="space-y-2">
          {peers.map((peer) => {
            const doneToday = peer.todayCount >= peer.dailyQuota;
            return (
              <div
                key={peer.userId}
                className="flex items-center justify-between gap-3 rounded-xl border px-3.5 py-2.5"
                style={{
                  backgroundColor: 'var(--bg-input)',
                  borderColor: 'var(--border-subtle)',
                }}
              >
                <div className="min-w-0">
                  <div className="flex items-center gap-2">
                    <span className="truncate text-xs font-semibold">{peer.displayName}</span>
                    <span
                      className="inline-flex items-center gap-0.5 text-[11px] font-semibold tabular-nums"
                      style={{ color: 'var(--accent-primary)' }}
                    >
                      <Flame className="h-3 w-3" strokeWidth={1.75} />
                      {peer.currentStreak}d
                    </span>
                  </div>
                  <div className="mt-0.5 text-[11px] tabular-nums" style={{ color: 'var(--text-secondary)' }}>
                    today: {peer.todayCount}/{peer.dailyQuota}
                    {doneToday ? ' done' : ''} · {peer.totalApproaches} total · lvl {peer.level}
                  </div>
                </div>

                <button
                  type="button"
                  onClick={() => void handleRemoveFriend(peer.userId)}
                  aria-label={`Stop tracking ${peer.displayName}`}
                  className="rounded-lg p-1.5 transition-colors hover:bg-white/5"
                  style={{ color: 'var(--text-muted)' }}
                >
                  <Trash2 className="h-3.5 w-3.5" strokeWidth={1.75} />
                </button>
              </div>
            );
          })}
        </div>
      )}
    </section>
  );
}
