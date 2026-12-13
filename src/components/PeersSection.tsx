import { useCallback, useEffect, useState } from 'react';
import {
  Check,
  Copy,
  Flame,
  MapPin,
  Navigation,
  Radio,
  RefreshCw,
  Send,
  Star,
  Trash2,
  UserPlus,
  Users,
} from 'lucide-react';
import type { AuthUser } from '../lib/auth';
import { useApp } from '../context/AppContext';
import {
  createPeerSignal,
  deletePeerSignal,
  fetchFollowedPeers,
  fetchMyPeerProfile,
  fetchPeerSignals,
  followPeerByCode,
  ratePeerSignal,
  replyToPeerSignal,
  unfollowPeer,
  upsertMyPeerStats,
  type PeerProfile,
  type PeerSignal,
} from '../lib/peers';
import { isSupabaseConfigured } from '../lib/supabase';
import { formatDisplayTime } from '../lib/dates';

interface PeersSectionProps {
  user: AuthUser;
}

export function PeersSection({ user }: PeersSectionProps) {
  const { data, streakStats, xpStats } = useApp();

  const [myProfile, setMyProfile] = useState<PeerProfile | null>(null);
  const [peers, setPeers] = useState<PeerProfile[]>([]);
  const [signals, setSignals] = useState<PeerSignal[]>([]);
  const [codeInput, setCodeInput] = useState('');
  const [copied, setCopied] = useState(false);
  const [loading, setLoading] = useState(false);
  const [statusMsg, setStatusMsg] = useState<{ type: 'ok' | 'err'; text: string } | null>(null);

  // Pull-up signal composer
  const [composerOpen, setComposerOpen] = useState(false);
  const [spotLocation, setSpotLocation] = useState('');
  const [spotNote, setSpotNote] = useState('');
  const [spotRating, setSpotRating] = useState<number | null>(null);
  const [coords, setCoords] = useState<{ lat: number; lng: number } | null>(null);
  const [locating, setLocating] = useState(false);

  // Per-signal reply drafts
  const [replyDrafts, setReplyDrafts] = useState<Record<string, string>>({});

  const canUsePeers = isSupabaseConfigured && !user.isGuest;

  const loadAll = useCallback(async () => {
    if (!canUsePeers) return;
    setLoading(true);
    try {
      const [mine, list, sigs] = await Promise.all([
        fetchMyPeerProfile(user.id),
        fetchFollowedPeers(user.id),
        fetchPeerSignals(user.id),
      ]);
      setMyProfile(mine);
      setPeers(list);
      setSignals(sigs);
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
          Log in with a Supabase account to share your code, send pull-up signals, and track friends.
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

  const handleAttachGps = () => {
    if (typeof navigator === 'undefined' || !navigator.geolocation) {
      setStatusMsg({ type: 'err', text: 'GPS is not supported on this device.' });
      return;
    }
    if (coords) {
      setCoords(null);
      return;
    }

    setStatusMsg(null);
    setLocating(true);

    const onSuccess = async (pos: GeolocationPosition) => {
      const lat = Number(pos.coords.latitude.toFixed(6));
      const lng = Number(pos.coords.longitude.toFixed(6));
      setCoords({ lat, lng });

      // Auto-fill readable place name via OpenStreetMap Nominatim if input is empty
      if (!spotLocation.trim()) {
        try {
          const res = await fetch(
            `https://nominatim.openstreetmap.org/reverse?format=jsonv2&lat=${lat}&lon=${lng}&zoom=17`,
            { headers: { Accept: 'application/json' } }
          );
          if (res.ok) {
            const geo = await res.json();
            const addr = geo.address || {};
            const label =
              geo.name ||
              addr.amenity ||
              addr.building ||
              addr.road ||
              addr.neighbourhood ||
              addr.suburb ||
              addr.city;
            if (label && typeof label === 'string') {
              setSpotLocation(label.slice(0, 95));
            }
          }
        } catch {
          // Reverse geocoding is best-effort; GPS pin still works
        }
      }

      setLocating(false);
    };

    const onFinalError = (err: GeolocationPositionError) => {
      setLocating(false);
      if (err.code === err.PERMISSION_DENIED) {
        setStatusMsg({
          type: 'err',
          text: 'Location permission denied. Allow location access in your browser/phone settings and try again.',
        });
      } else if (err.code === err.TIMEOUT) {
        setStatusMsg({
          type: 'err',
          text: 'GPS timed out indoors. Step near a window or type the spot name manually.',
        });
      } else {
        setStatusMsg({
          type: 'err',
          text: 'Could not read GPS location right now. Type the spot name instead.',
        });
      }
    };

    // Try high-accuracy GPS first, then fall back to fast network/coarse location
    navigator.geolocation.getCurrentPosition(
      (pos) => void onSuccess(pos),
      (err) => {
        if (err.code === err.PERMISSION_DENIED) {
          onFinalError(err);
          return;
        }
        navigator.geolocation.getCurrentPosition(
          (pos) => void onSuccess(pos),
          onFinalError,
          { enableHighAccuracy: false, timeout: 10000, maximumAge: 300000 }
        );
      },
      { enableHighAccuracy: true, timeout: 10000, maximumAge: 60000 }
    );
  };

  const handleSendSignal = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!spotLocation.trim()) return;
    setStatusMsg(null);
    setLoading(true);
    try {
      const res = await createPeerSignal({
        userId: user.id,
        senderName: user.name,
        locationName: spotLocation,
        note: spotNote,
        lat: coords?.lat,
        lng: coords?.lng,
        initialRating: spotRating,
      });
      if (!res.ok) {
        setStatusMsg({ type: 'err', text: res.error });
      } else {
        setSpotLocation('');
        setSpotNote('');
        setSpotRating(null);
        setCoords(null);
        setComposerOpen(false);
        setStatusMsg({ type: 'ok', text: 'Pull-up signal sent to your friends.' });
        await loadAll();
      }
    } finally {
      setLoading(false);
    }
  };

  const handleRateSignal = async (signalId: string, rating: number) => {
    const ok = await ratePeerSignal(signalId, user.id, rating);
    if (ok) {
      await loadAll();
    }
  };

  const handleReplySubmit = async (e: React.FormEvent, signalId: string) => {
    e.preventDefault();
    const msg = (replyDrafts[signalId] || '').trim();
    if (!msg) return;
    const ok = await replyToPeerSignal(signalId, user.id, user.name, msg);
    if (ok) {
      setReplyDrafts((prev) => ({ ...prev, [signalId]: '' }));
      await loadAll();
    }
  };

  const handleDeleteSignal = async (signalId: string) => {
    const ok = await deletePeerSignal(signalId, user.id);
    if (ok) {
      setSignals((prev) => prev.filter((s) => s.id !== signalId));
    }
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
          <h2 className="text-sm font-semibold">friends & spot signals</h2>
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

      {/* Informative Pull-Up Spot Signal CTA */}
      <button
        type="button"
        onClick={() => setComposerOpen((v) => !v)}
        className="flex w-full items-center justify-between gap-3 rounded-xl border px-3.5 py-2.5 text-left transition-colors hover:opacity-95"
        style={{
          backgroundColor: composerOpen ? 'var(--bg-input)' : 'var(--accent-soft)',
          borderColor: 'var(--accent-ring)',
        }}
      >
        <div className="flex items-center gap-2.5 min-w-0">
          <Radio className="h-4 w-4 shrink-0" strokeWidth={1.75} style={{ color: 'var(--accent-primary)' }} />
          <div className="min-w-0">
            <div className="text-xs font-semibold" style={{ color: 'var(--accent-primary)' }}>
              {composerOpen ? 'close spot signal' : 'send pull-up spot signal'}
            </div>
            <div className="text-[11px] truncate" style={{ color: 'var(--text-secondary)' }}>
              share a location, pin gps & rate the spot 1-10 for friends
            </div>
          </div>
        </div>
      </button>

      {/* Send Spot Signal Composer */}
      {composerOpen && (
        <form
          onSubmit={(e) => void handleSendSignal(e)}
          className="rounded-xl border p-3.5 space-y-3"
          style={{
            backgroundColor: 'var(--bg-input)',
            borderColor: 'var(--accent-ring)',
          }}
        >
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold" style={{ color: 'var(--accent-primary)' }}>
              send pull-up signal
            </span>
            <button
              type="button"
              onClick={handleAttachGps}
              disabled={locating}
              className="inline-flex items-center gap-1 rounded-lg border px-2.5 py-1 text-[11px] font-semibold transition-colors hover:bg-white/5"
              style={{
                borderColor: coords ? 'var(--success)' : 'var(--border-strong)',
                color: coords ? 'var(--success)' : 'var(--text-secondary)',
              }}
            >
              <Navigation className="h-3 w-3" strokeWidth={1.75} />
              {locating ? 'finding gps...' : coords ? 'gps pinned · clear' : 'pin gps'}
            </button>
          </div>

          {coords && (
            <div className="flex items-center justify-between rounded-lg px-2.5 py-1.5 text-[11px] tabular-nums" style={{ backgroundColor: 'var(--success-soft)', color: 'var(--success)' }}>
              <span>
                GPS locked: {coords.lat.toFixed(4)}, {coords.lng.toFixed(4)}
              </span>
              <a
                href={`https://maps.google.com/?q=${coords.lat},${coords.lng}`}
                target="_blank"
                rel="noreferrer"
                className="underline font-semibold"
              >
                preview
              </a>
            </div>
          )}

          <input
            type="text"
            value={spotLocation}
            onChange={(e) => setSpotLocation(e.target.value)}
            placeholder="Location (e.g. Campus cafe, Main quad, Mall)"
            maxLength={100}
            required
            className="w-full rounded-lg border px-3 py-2 text-xs"
            style={{
              backgroundColor: 'var(--bg-card)',
              borderColor: 'var(--border-subtle)',
              color: 'var(--text-primary)',
            }}
          />

          <input
            type="text"
            value={spotNote}
            onChange={(e) => setSpotNote(e.target.value)}
            placeholder="Quick message (e.g. Good vibe here, pull up)"
            maxLength={180}
            className="w-full rounded-lg border px-3 py-2 text-xs"
            style={{
              backgroundColor: 'var(--bg-card)',
              borderColor: 'var(--border-subtle)',
              color: 'var(--text-primary)',
            }}
          />

          <div className="space-y-1.5">
            <div className="flex items-center justify-between text-[11px]">
              <span style={{ color: 'var(--text-secondary)' }}>rate the spot (1-10)</span>
              {spotRating && (
                <span className="font-semibold tabular-nums" style={{ color: 'var(--accent-gold)' }}>
                  {spotRating}/10
                </span>
              )}
            </div>
            <div className="grid grid-cols-5 gap-1">
              {[1, 2, 3, 4, 5, 6, 7, 8, 9, 10].map((n) => {
                const active = spotRating === n;
                return (
                  <button
                    key={n}
                    type="button"
                    onClick={() => setSpotRating(active ? null : n)}
                    className="rounded-lg border py-1.5 text-xs font-semibold tabular-nums"
                    style={{
                      backgroundColor: active ? 'var(--accent-primary)' : 'var(--bg-card)',
                      borderColor: active ? 'var(--accent-primary)' : 'var(--border-subtle)',
                      color: active ? '#ffffff' : 'var(--text-primary)',
                    }}
                  >
                    {n}
                  </button>
                );
              })}
            </div>
          </div>

          <button
            type="submit"
            disabled={loading || !spotLocation.trim()}
            className="flex w-full items-center justify-center gap-1.5 rounded-xl py-2.5 text-xs font-semibold text-white disabled:opacity-40"
            style={{ backgroundColor: 'var(--accent-primary)' }}
          >
            <Send className="h-3.5 w-3.5" strokeWidth={1.75} />
            send signal to friends
          </button>
        </form>
      )}

      {/* Live Pull-Up Signals Feed (Last 24h) */}
      {signals.length > 0 && (
        <div className="space-y-2.5">
          <div className="text-[11px] font-semibold" style={{ color: 'var(--text-muted)' }}>
            live spot signals (24h)
          </div>
          {signals.map((sig) => (
            <div
              key={sig.id}
              className="rounded-xl border p-3.5 space-y-2.5"
              style={{
                backgroundColor: 'var(--bg-input)',
                borderColor: 'var(--border-subtle)',
              }}
            >
              <div className="flex items-start justify-between gap-2">
                <div className="min-w-0">
                  <div className="flex flex-wrap items-center gap-1.5">
                    <span className="text-xs font-semibold">{sig.senderName}</span>
                    <span className="text-[11px]" style={{ color: 'var(--text-muted)' }}>
                      · {formatDisplayTime(sig.createdAt)}
                    </span>
                    {sig.avgRating !== null && (
                      <span
                        className="inline-flex items-center gap-0.5 rounded-md px-1.5 py-0.5 text-[10px] font-semibold tabular-nums"
                        style={{
                          backgroundColor: 'var(--bg-card)',
                          color: 'var(--accent-gold)',
                        }}
                      >
                        <Star className="h-2.5 w-2.5 fill-current" />
                        {sig.avgRating}/10 ({sig.ratingCount})
                      </span>
                    )}
                  </div>
                  <div className="mt-1 flex items-center gap-1.5 text-xs font-semibold" style={{ color: 'var(--accent-primary)' }}>
                    <MapPin className="h-3.5 w-3.5 shrink-0" strokeWidth={1.75} />
                    <span className="truncate">{sig.locationName}</span>
                  </div>
                  {sig.note && (
                    <p className="mt-1 text-xs leading-snug" style={{ color: 'var(--text-secondary)' }}>
                      {sig.note}
                    </p>
                  )}
                </div>

                <div className="flex items-center gap-1 shrink-0">
                  {typeof sig.lat === 'number' && typeof sig.lng === 'number' && (
                    <a
                      href={`https://maps.google.com/?q=${sig.lat},${sig.lng}`}
                      target="_blank"
                      rel="noreferrer"
                      className="rounded-lg border px-2 py-1 text-[10px] font-semibold transition-colors hover:bg-white/5"
                      style={{
                        borderColor: 'var(--border-strong)',
                        color: 'var(--text-primary)',
                      }}
                    >
                      maps
                    </a>
                  )}
                  {sig.userId === user.id && (
                    <button
                      type="button"
                      onClick={() => void handleDeleteSignal(sig.id)}
                      aria-label="Delete signal"
                      className="rounded-lg p-1 hover:bg-white/5"
                      style={{ color: 'var(--text-muted)' }}
                    >
                      <Trash2 className="h-3.5 w-3.5" strokeWidth={1.75} />
                    </button>
                  )}
                </div>
              </div>

              {/* Rate this spot 1-10 */}
              <div className="space-y-1">
                <div className="flex items-center justify-between text-[10px]" style={{ color: 'var(--text-muted)' }}>
                  <span>rate this spot</span>
                  {sig.myRating && <span className="tabular-nums">your rating: {sig.myRating}/10</span>}
                </div>
                <div className="grid grid-cols-10 gap-1">
                  {[1, 2, 3, 4, 5, 6, 7, 8, 9, 10].map((n) => {
                    const active = sig.myRating === n;
                    return (
                      <button
                        key={n}
                        type="button"
                        onClick={() => void handleRateSignal(sig.id, n)}
                        className="rounded-md border py-1 text-[10px] font-semibold tabular-nums transition-colors"
                        style={{
                          backgroundColor: active ? 'var(--accent-primary)' : 'var(--bg-card)',
                          borderColor: active ? 'var(--accent-primary)' : 'var(--border-subtle)',
                          color: active ? '#ffffff' : 'var(--text-secondary)',
                        }}
                      >
                        {n}
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Quick replies */}
              {sig.replies.length > 0 && (
                <div className="space-y-1 border-t pt-2" style={{ borderColor: 'var(--border-subtle)' }}>
                  {sig.replies.map((rep) => (
                    <div key={rep.id} className="text-[11px] leading-snug">
                      <span className="font-semibold">{rep.senderName}: </span>
                      <span style={{ color: 'var(--text-secondary)' }}>{rep.message}</span>
                    </div>
                  ))}
                </div>
              )}

              <form onSubmit={(e) => void handleReplySubmit(e, sig.id)} className="flex gap-1.5">
                <input
                  type="text"
                  value={replyDrafts[sig.id] || ''}
                  onChange={(e) =>
                    setReplyDrafts((prev) => ({ ...prev, [sig.id]: e.target.value }))
                  }
                  placeholder="Reply (e.g. On my way)"
                  maxLength={160}
                  className="flex-1 rounded-lg border px-2.5 py-1.5 text-xs"
                  style={{
                    backgroundColor: 'var(--bg-card)',
                    borderColor: 'var(--border-subtle)',
                    color: 'var(--text-primary)',
                  }}
                />
                <button
                  type="submit"
                  disabled={!(replyDrafts[sig.id] || '').trim()}
                  className="rounded-lg border px-2.5 py-1.5 text-xs font-semibold transition-colors hover:bg-white/5 disabled:opacity-40"
                  style={{ borderColor: 'var(--border-strong)', color: 'var(--text-primary)' }}
                >
                  send
                </button>
              </form>
            </div>
          ))}
        </div>
      )}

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
