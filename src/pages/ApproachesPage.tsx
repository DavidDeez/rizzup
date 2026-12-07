import { useMemo, useState } from 'react';
import {
  Calendar,
  Edit3,
  Flame,
  MapPin,
  MessageCircle,
  Plus,
  Search,
  Sparkles,
  Trash2,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { APPROACH_OUTCOMES, type Approach, type ApproachOutcome } from '../types/models';
import { formatDisplayDate, formatDisplayTime } from '../lib/dates';
import { ConfirmDialog } from '../components/ConfirmDialog';

interface ApproachesPageProps {
  onOpenApproachModal: () => void;
  onEditApproach: (approach: Approach) => void;
  onOpenPerson: (personId: string) => void;
}

export function ApproachesPage({
  onOpenApproachModal,
  onEditApproach,
  onOpenPerson,
}: ApproachesPageProps) {
  const { data, deleteApproach } = useApp();
  const [search, setSearch] = useState('');
  const [outcomeFilter, setOutcomeFilter] = useState<ApproachOutcome | 'all'>('all');
  const [deletingId, setDeletingId] = useState<string | null>(null);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return [...data.approaches]
      .sort((a, b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime())
      .filter((item) => {
        if (outcomeFilter !== 'all' && item.outcome !== outcomeFilter) return false;
        if (!q) return true;
        return (
          (item.personName || '').toLowerCase().includes(q) ||
          (item.location || '').toLowerCase().includes(q) ||
          (item.starter || '').toLowerCase().includes(q) ||
          (item.notes || '').toLowerCase().includes(q)
        );
      });
  }, [data.approaches, search, outcomeFilter]);

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight">Approaches</h1>
          <p className="mt-1 text-sm" style={{ color: 'var(--text-secondary)' }}>
            {data.approaches.length} logged {data.approaches.length === 1 ? 'conversation' : 'conversations'}
          </p>
        </div>

        <button
          type="button"
          onClick={onOpenApproachModal}
          className="inline-flex items-center gap-2 rounded-2xl px-5 py-3 text-sm font-bold text-white shadow-lg transition-transform hover:scale-[1.01] active:scale-[0.99]"
          style={{
            background: 'linear-gradient(135deg, #F97316, #EA580C)',
            boxShadow: '0 8px 22px rgba(249, 115, 22, 0.3)',
          }}
        >
          <Plus className="h-4 w-4 stroke-[2.5]" />
          Log approach
        </button>
      </div>

      {/* Search & Filter */}
      <div className="flex flex-col sm:flex-row gap-3">
        <div className="relative flex-1">
          <Search
            className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2"
            style={{ color: 'var(--text-muted)' }}
          />
          <input
            type="search"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search by name, location, starter, or notes..."
            className="w-full rounded-2xl border py-2.5 pl-10 pr-4 text-sm"
            style={{
              backgroundColor: 'var(--bg-card)',
              borderColor: 'var(--border-subtle)',
              color: 'var(--text-primary)',
            }}
          />
        </div>

        <select
          aria-label="Filter by outcome"
          value={outcomeFilter}
          onChange={(e) => setOutcomeFilter(e.target.value as ApproachOutcome | 'all')}
          className="rounded-2xl border px-4 py-2.5 text-sm font-medium"
          style={{
            backgroundColor: 'var(--bg-card)',
            borderColor: 'var(--border-subtle)',
            color: 'var(--text-primary)',
          }}
        >
          <option value="all">All outcomes</option>
          {APPROACH_OUTCOMES.map((opt) => (
            <option key={opt.value} value={opt.value}>
              {opt.label}
            </option>
          ))}
        </select>
      </div>

      {/* List or Empty State */}
      {filtered.length === 0 ? (
        <div
          className="rounded-3xl border border-dashed p-10 text-center"
          style={{
            backgroundColor: 'var(--bg-card)',
            borderColor: 'var(--border-strong)',
          }}
        >
          <div
            className="mx-auto mb-3 flex h-12 w-12 items-center justify-center rounded-2xl"
            style={{ backgroundColor: 'var(--accent-soft)', color: 'var(--accent-primary)' }}
          >
            {data.approaches.length === 0 ? (
              <Flame className="h-6 w-6" />
            ) : (
              <MessageCircle className="h-6 w-6" />
            )}
          </div>
          <h2 className="text-lg font-bold">
            {data.approaches.length === 0 ? 'No approaches logged yet' : 'No matching approaches'}
          </h2>
          <p className="mt-1 text-sm max-w-sm mx-auto" style={{ color: 'var(--text-secondary)' }}>
            {data.approaches.length === 0
              ? 'Every respectful conversation counts toward your daily mission—even a quick hello.'
              : 'Try adjusting your search query or outcome filter.'}
          </p>
          {data.approaches.length === 0 && (
            <button
              type="button"
              onClick={onOpenApproachModal}
              className="mt-5 inline-flex items-center gap-2 rounded-2xl px-5 py-3 text-sm font-bold text-white"
              style={{ background: 'linear-gradient(135deg, #F97316, #EA580C)' }}
            >
              <Plus className="h-4 w-4" />
              Log your first approach
            </button>
          )}
        </div>
      ) : (
        <div className="space-y-3">
          {filtered.map((item) => {
            const outcomeMeta = APPROACH_OUTCOMES.find((o) => o.value === item.outcome);
            return (
              <article
                key={item.id}
                className="rounded-3xl border p-5 transition-colors"
                style={{
                  backgroundColor: 'var(--bg-card)',
                  borderColor: 'var(--border-subtle)',
                }}
              >
                <div className="flex items-start justify-between gap-4">
                  <div className="min-w-0 space-y-1.5">
                    <div className="flex flex-wrap items-center gap-2">
                      {item.personId ? (
                        <button
                          type="button"
                          onClick={() => onOpenPerson(item.personId!)}
                          className="text-base font-bold hover:underline"
                          style={{ color: 'var(--accent-primary)' }}
                        >
                          {item.personName}
                        </button>
                      ) : (
                        <span className="text-base font-bold">
                          {item.personName || 'Anonymous approach'}
                        </span>
                      )}

                      <span
                        className="rounded-full px-2.5 py-0.5 text-xs font-semibold"
                        style={{
                          backgroundColor: outcomeMeta?.contactBonus
                            ? 'var(--success-soft)'
                            : 'var(--accent-soft)',
                          color: outcomeMeta?.contactBonus
                            ? 'var(--success)'
                            : 'var(--accent-amber)',
                        }}
                      >
                        {outcomeMeta?.label}
                      </span>

                      {typeof item.rating === 'number' && (
                        <span
                          className="rounded-full px-2.5 py-0.5 text-xs font-bold"
                          style={{
                            backgroundColor: 'var(--bg-input)',
                            color: 'var(--accent-gold)',
                          }}
                        >
                          {item.rating}/10
                        </span>
                      )}
                    </div>

                    <div className="flex flex-wrap items-center gap-3 text-xs" style={{ color: 'var(--text-secondary)' }}>
                      <span className="inline-flex items-center gap-1">
                        <Calendar className="h-3.5 w-3.5" />
                        {formatDisplayDate(item.timestamp)} at {formatDisplayTime(item.timestamp)}
                      </span>
                      {item.location && (
                        <span className="inline-flex items-center gap-1">
                          <MapPin className="h-3.5 w-3.5" />
                          {item.location}
                        </span>
                      )}
                    </div>

                    {item.starter && (
                      <p className="text-xs flex items-center gap-1.5 pt-0.5" style={{ color: 'var(--text-secondary)' }}>
                        <Sparkles className="h-3.5 w-3.5 shrink-0" style={{ color: 'var(--accent-amber)' }} />
                        <span>Opener: “{item.starter}”</span>
                      </p>
                    )}

                    {item.notes && (
                      <p className="text-sm leading-relaxed pt-1">{item.notes}</p>
                    )}
                  </div>

                  <div className="flex items-center gap-1 shrink-0">
                    <button
                      type="button"
                      onClick={() => onEditApproach(item)}
                      aria-label="Edit approach"
                      className="rounded-xl p-2 transition-colors hover:bg-white/5"
                      style={{ color: 'var(--text-secondary)' }}
                    >
                      <Edit3 className="h-4 w-4" />
                    </button>
                    <button
                      type="button"
                      onClick={() => setDeletingId(item.id)}
                      aria-label="Delete approach"
                      className="rounded-xl p-2 transition-colors hover:bg-red-500/10"
                      style={{ color: 'var(--danger)' }}
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      )}

      <ConfirmDialog
        open={Boolean(deletingId)}
        title="Delete this approach?"
        description="This removes the approach record and automatically recalculates your streak and XP."
        confirmLabel="Delete"
        destructive
        onConfirm={() => {
          if (deletingId) deleteApproach(deletingId);
          setDeletingId(null);
        }}
        onCancel={() => setDeletingId(null)}
      />
    </div>
  );
}
