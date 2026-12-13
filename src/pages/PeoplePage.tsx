import { useEffect, useMemo, useState } from 'react';
import {
  Archive,
  Calendar,
  Clock,
  Edit3,
  Flame,
  Lock,
  MapPin,
  MessageCircle,
  Plus,
  Search,
  Trash2,
  UserPlus,
  Users,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import {
  APPROACH_OUTCOMES,
  PERSON_STATUSES,
  type Approach,
  type ApproachOutcome,
  type PersonStatus,
} from '../types/models';
import { formatDisplayDate, formatDisplayTime, formatRelativeDate } from '../lib/dates';
import type { AuthUser } from '../lib/auth';
import { PersonAvatar } from '../components/PersonAvatar';
import { PeersSection } from '../components/PeersSection';
import { ConfirmDialog } from '../components/ConfirmDialog';

const STATUS_PRIORITY: Record<PersonStatus, number> = {
  dating: 0,
  planning_date: 1,
  talking: 2,
  approached: 3,
  stopped_talking: 4,
};

type PeopleFilterTab = 'all' | 'talking' | 'dates' | 'stopped' | 'archived';
type MergedView = 'people' | 'logs';

interface PeoplePageProps {
  user: AuthUser;
  initialView?: MergedView;
  onAddPerson: () => void;
  onSelectPerson: (personId: string) => void;
  onOpenApproachModal: () => void;
  onEditApproach: (approach: Approach) => void;
}

export function PeoplePage({
  user,
  initialView = 'people',
  onAddPerson,
  onSelectPerson,
  onOpenApproachModal,
  onEditApproach,
}: PeoplePageProps) {
  const { data, updatePerson, deleteApproach } = useApp();

  const [view, setView] = useState<MergedView>(initialView);
  const [filter, setFilter] = useState<PeopleFilterTab>('all');
  const [search, setSearch] = useState('');

  // Logs filter state
  const [logSearch, setLogSearch] = useState('');
  const [outcomeFilter, setOutcomeFilter] = useState<ApproachOutcome | 'all'>('all');
  const [deletingLogId, setDeletingLogId] = useState<string | null>(null);

  useEffect(() => {
    setView(initialView);
  }, [initialView]);

  const counts = useMemo(() => {
    const active = data.people.filter((p) => !p.archived);
    return {
      all: active.length,
      talking: active.filter((p) => p.status === 'talking').length,
      dates: active.filter((p) => p.status === 'planning_date' || p.status === 'dating').length,
      stopped: active.filter((p) => p.status === 'stopped_talking').length,
      archived: data.people.filter((p) => p.archived).length,
    };
  }, [data.people]);

  const filteredPeople = useMemo(() => {
    const q = search.trim().toLowerCase();
    return [...data.people]
      .sort((a, b) => {
        const rankDiff = (STATUS_PRIORITY[a.status] ?? 3) - (STATUS_PRIORITY[b.status] ?? 3);
        if (rankDiff !== 0) return rankDiff;
        return (
          new Date(b.lastInteractionDate).getTime() - new Date(a.lastInteractionDate).getTime()
        );
      })
      .filter((p) => {
        if (filter === 'archived') {
          if (!p.archived) return false;
        } else {
          if (p.archived) return false;
          if (filter === 'talking' && p.status !== 'talking') return false;
          if (filter === 'dates' && p.status !== 'planning_date' && p.status !== 'dating')
            return false;
          if (filter === 'stopped' && p.status !== 'stopped_talking') return false;
        }
        if (!q) return true;
        return (
          p.name.toLowerCase().includes(q) ||
          (p.whereMet || '').toLowerCase().includes(q) ||
          (p.interests || '').toLowerCase().includes(q) ||
          (p.notes || '').toLowerCase().includes(q)
        );
      });
  }, [data.people, filter, search]);

  const filteredLogs = useMemo(() => {
    const q = logSearch.trim().toLowerCase();
    return [...data.approaches]
      .sort((a, b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime())
      .filter((item) => {
        if (outcomeFilter !== 'all' && item.outcome !== outcomeFilter) return false;
        if (!q) return true;
        return (
          (item.personName || '').toLowerCase().includes(q) ||
          (item.location || '').toLowerCase().includes(q) ||
          (item.notes || '').toLowerCase().includes(q)
        );
      });
  }, [data.approaches, logSearch, outcomeFilter]);

  const tabs: { id: PeopleFilterTab; label: string; count: number }[] = [
    { id: 'all', label: 'all', count: counts.all },
    { id: 'talking', label: 'talking', count: counts.talking },
    { id: 'dates', label: 'dates', count: counts.dates },
    { id: 'stopped', label: 'stopped', count: counts.stopped },
  ];

  return (
    <div className="space-y-5">
      {/* Head: Friends & Spot Signals (Peer Tracking) */}
      <PeersSection user={user} />

      {/* Merged People + Approach Logs Header */}
      <div className="flex items-center justify-between gap-3 pt-1">
        <div>
          <h1 className="text-xl font-semibold">
            {view === 'people' ? 'people' : 'approach logs'}
          </h1>
          <p className="mt-0.5 text-xs flex items-center gap-1.5" style={{ color: 'var(--text-muted)' }}>
            <Lock className="h-3.5 w-3.5" strokeWidth={1.75} />
            {view === 'people'
              ? 'private tracker'
              : `${data.approaches.length} logged ${data.approaches.length === 1 ? 'conversation' : 'conversations'}`}
          </p>
        </div>

        <button
          type="button"
          onClick={view === 'people' ? onAddPerson : onOpenApproachModal}
          className="inline-flex items-center gap-1.5 rounded-xl px-4 py-2.5 text-xs font-semibold text-white transition-colors hover:opacity-95"
          style={{ backgroundColor: 'var(--accent-primary)' }}
        >
          <Plus className="h-4 w-4" strokeWidth={1.75} />
          {view === 'people' ? 'add person' : 'log approach'}
        </button>
      </div>

      {/* Segmented Switch: People | Logs */}
      <div
        className="grid grid-cols-2 rounded-xl p-1 border"
        style={{
          backgroundColor: 'var(--bg-card)',
          borderColor: 'var(--border-subtle)',
        }}
        role="tablist"
        aria-label="People and logs view"
      >
        <button
          type="button"
          role="tab"
          aria-selected={view === 'people'}
          onClick={() => setView('people')}
          className="rounded-lg py-2 text-xs font-semibold tabular-nums transition-colors"
          style={{
            backgroundColor: view === 'people' ? 'var(--bg-card-hover)' : 'transparent',
            color: view === 'people' ? 'var(--text-primary)' : 'var(--text-muted)',
          }}
        >
          people ({counts.all})
        </button>
        <button
          type="button"
          role="tab"
          aria-selected={view === 'logs'}
          onClick={() => setView('logs')}
          className="rounded-lg py-2 text-xs font-semibold tabular-nums transition-colors"
          style={{
            backgroundColor: view === 'logs' ? 'var(--bg-card-hover)' : 'transparent',
            color: view === 'logs' ? 'var(--text-primary)' : 'var(--text-muted)',
          }}
        >
          logs ({data.approaches.length})
        </button>
      </div>

      {/* PEOPLE VIEW */}
      {view === 'people' && (
        <div className="space-y-4">
          {/* Status Filter Tabs + Archive */}
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex flex-wrap gap-1.5" role="tablist" aria-label="Filter people">
              {tabs.map((tab) => {
                const active = filter === tab.id;
                return (
                  <button
                    key={tab.id}
                    type="button"
                    role="tab"
                    aria-selected={active}
                    onClick={() => setFilter(tab.id)}
                    className="inline-flex items-center gap-1.5 rounded-xl border px-3 py-1.5 text-xs font-semibold transition-colors"
                    style={{
                      backgroundColor: active ? 'var(--accent-soft)' : 'var(--bg-card)',
                      borderColor: active ? 'var(--accent-primary)' : 'var(--border-subtle)',
                      color: active ? 'var(--accent-primary)' : 'var(--text-secondary)',
                    }}
                  >
                    <span>{tab.label}</span>
                    <span className="text-[10px] tabular-nums opacity-80">{tab.count}</span>
                  </button>
                );
              })}
            </div>

            {counts.archived > 0 && (
              <button
                type="button"
                onClick={() => setFilter(filter === 'archived' ? 'all' : 'archived')}
                className="inline-flex items-center gap-1 rounded-xl border px-3 py-1.5 text-xs font-semibold transition-colors"
                style={{
                  backgroundColor: filter === 'archived' ? 'var(--accent-soft)' : 'var(--bg-card)',
                  borderColor: filter === 'archived' ? 'var(--accent-primary)' : 'var(--border-subtle)',
                  color: filter === 'archived' ? 'var(--accent-primary)' : 'var(--text-secondary)',
                }}
              >
                <Archive className="h-3.5 w-3.5" strokeWidth={1.75} />
                archived ({counts.archived})
              </button>
            )}
          </div>

          {/* Search */}
          <div className="relative">
            <Search
              className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2"
              strokeWidth={1.75}
              style={{ color: 'var(--text-muted)' }}
            />
            <input
              type="search"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search people by name, place, or notes"
              className="w-full rounded-xl border py-2.5 pl-10 pr-4 text-sm"
              style={{
                backgroundColor: 'var(--bg-card)',
                borderColor: 'var(--border-subtle)',
                color: 'var(--text-primary)',
              }}
            />
          </div>

          {/* People List */}
          {filteredPeople.length === 0 ? (
            <div
              className="rounded-2xl border border-dashed p-8 text-center"
              style={{
                backgroundColor: 'var(--bg-card)',
                borderColor: 'var(--border-strong)',
              }}
            >
              <div
                className="mx-auto mb-3 flex h-11 w-11 items-center justify-center rounded-xl"
                style={{ backgroundColor: 'var(--accent-soft)', color: 'var(--accent-primary)' }}
              >
                {data.people.length === 0 ? (
                  <UserPlus className="h-5 w-5" strokeWidth={1.75} />
                ) : (
                  <Users className="h-5 w-5" strokeWidth={1.75} />
                )}
              </div>
              <h2 className="text-base font-semibold">
                {data.people.length === 0 ? 'no one added yet' : 'no people in this view'}
              </h2>
              <p className="mt-1 text-xs max-w-xs mx-auto" style={{ color: 'var(--text-secondary)' }}>
                {data.people.length === 0
                  ? 'Log an approach with a name and she shows up here, or add someone directly.'
                  : 'Try switching tabs or clearing your search.'}
              </p>
            </div>
          ) : (
            <div className="grid grid-cols-1 gap-3">
              {filteredPeople.map((person) => {
                const statusMeta =
                  PERSON_STATUSES.find((s) => s.value === person.status) || PERSON_STATUSES[0];
                return (
                  <div
                    key={person.id}
                    className="flex flex-col justify-between gap-3.5 rounded-2xl border p-4 transition-colors"
                    style={{
                      backgroundColor: 'var(--bg-card)',
                      borderColor: 'var(--border-subtle)',
                    }}
                  >
                    <button
                      type="button"
                      onClick={() => onSelectPerson(person.id)}
                      className="flex items-start gap-3.5 min-w-0 text-left w-full"
                    >
                      <PersonAvatar name={person.name} color={person.avatarColor} size="sm" />
                      <div className="min-w-0 flex-1">
                        <div className="flex items-center justify-between gap-2">
                          <h3 className="truncate text-sm font-semibold">{person.name}</h3>
                          <span
                            className={`shrink-0 rounded-full border px-2 py-0.5 text-[10px] font-semibold ${statusMeta.colorClass}`}
                          >
                            {statusMeta.label}
                          </span>
                        </div>
                        {person.whereMet && (
                          <p
                            className="mt-1 flex items-center gap-1 truncate text-xs"
                            style={{ color: 'var(--text-secondary)' }}
                          >
                            <MapPin className="h-3 w-3 shrink-0" strokeWidth={1.75} />
                            {person.whereMet}
                          </p>
                        )}
                        {person.notes && (
                          <p
                            className="mt-1.5 line-clamp-2 text-xs leading-relaxed"
                            style={{ color: 'var(--text-secondary)' }}
                          >
                            {person.notes}
                          </p>
                        )}
                      </div>
                    </button>

                    <div
                      className="flex items-center justify-between gap-2 border-t pt-3 text-xs"
                      style={{
                        borderColor: 'var(--border-subtle)',
                        color: 'var(--text-muted)',
                      }}
                    >
                      <span className="inline-flex items-center gap-1 truncate">
                        <Clock className="h-3.5 w-3.5 shrink-0" strokeWidth={1.75} />
                        {formatRelativeDate(person.lastInteractionDate)}
                      </span>

                      <select
                        aria-label={`Change status for ${person.name}`}
                        value={person.status}
                        onChange={(e) =>
                          updatePerson(person.id, { status: e.target.value as PersonStatus })
                        }
                        className="rounded-lg border px-2.5 py-1 text-xs font-semibold cursor-pointer"
                        style={{
                          backgroundColor: 'var(--bg-input)',
                          borderColor: 'var(--border-strong)',
                          color: 'var(--text-primary)',
                        }}
                      >
                        {PERSON_STATUSES.map((st) => (
                          <option key={st.value} value={st.value}>
                            {st.label}
                          </option>
                        ))}
                      </select>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      )}

      {/* APPROACH LOGS VIEW */}
      {view === 'logs' && (
        <div className="space-y-4">
          <div className="flex flex-col gap-2.5">
            <div className="relative">
              <Search
                className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2"
                strokeWidth={1.75}
                style={{ color: 'var(--text-muted)' }}
              />
              <input
                type="search"
                value={logSearch}
                onChange={(e) => setLogSearch(e.target.value)}
                placeholder="Search logs by name, location, or notes"
                className="w-full rounded-xl border py-2.5 pl-10 pr-4 text-sm"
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
              className="rounded-xl border px-3.5 py-2.5 text-xs font-medium"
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

          {filteredLogs.length === 0 ? (
            <div
              className="rounded-2xl border border-dashed p-8 text-center"
              style={{
                backgroundColor: 'var(--bg-card)',
                borderColor: 'var(--border-strong)',
              }}
            >
              <div
                className="mx-auto mb-3 flex h-11 w-11 items-center justify-center rounded-xl"
                style={{ backgroundColor: 'var(--accent-soft)', color: 'var(--accent-primary)' }}
              >
                {data.approaches.length === 0 ? (
                  <Flame className="h-5 w-5" strokeWidth={1.75} />
                ) : (
                  <MessageCircle className="h-5 w-5" strokeWidth={1.75} />
                )}
              </div>
              <h2 className="text-base font-semibold">
                {data.approaches.length === 0 ? 'no approaches logged yet' : 'no matching logs'}
              </h2>
              <p className="mt-1 text-xs max-w-xs mx-auto" style={{ color: 'var(--text-secondary)' }}>
                {data.approaches.length === 0
                  ? 'Every respectful conversation counts toward your daily mission.'
                  : 'Try adjusting your search or outcome filter.'}
              </p>
            </div>
          ) : (
            <div className="space-y-2.5">
              {filteredLogs.map((item) => {
                const outcomeMeta = APPROACH_OUTCOMES.find((o) => o.value === item.outcome);
                return (
                  <article
                    key={item.id}
                    className="rounded-2xl border p-4 transition-colors"
                    style={{
                      backgroundColor: 'var(--bg-card)',
                      borderColor: 'var(--border-subtle)',
                    }}
                  >
                    <div className="flex items-start justify-between gap-3">
                      <div className="min-w-0 space-y-1.5">
                        <div className="flex flex-wrap items-center gap-2">
                          {item.personId ? (
                            <button
                              type="button"
                              onClick={() => onSelectPerson(item.personId!)}
                              className="text-sm font-semibold hover:underline"
                              style={{ color: 'var(--accent-primary)' }}
                            >
                              {item.personName}
                            </button>
                          ) : (
                            <span className="text-sm font-semibold">
                              {item.personName || 'anonymous'}
                            </span>
                          )}

                          <span
                            className="rounded-full px-2 py-0.5 text-[11px] font-semibold"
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
                              className="rounded-full px-2 py-0.5 text-[11px] font-semibold tabular-nums"
                              style={{
                                backgroundColor: 'var(--bg-input)',
                                color: 'var(--accent-gold)',
                              }}
                            >
                              {item.rating}/10
                            </span>
                          )}
                        </div>

                        <div
                          className="flex flex-wrap items-center gap-3 text-xs tabular-nums"
                          style={{ color: 'var(--text-secondary)' }}
                        >
                          <span className="inline-flex items-center gap-1">
                            <Calendar className="h-3.5 w-3.5" strokeWidth={1.75} />
                            {formatDisplayDate(item.timestamp)} · {formatDisplayTime(item.timestamp)}
                          </span>
                          {item.location && (
                            <span className="inline-flex items-center gap-1">
                              <MapPin className="h-3.5 w-3.5" strokeWidth={1.75} />
                              {item.location}
                            </span>
                          )}
                        </div>

                        {item.notes && (
                          <p className="text-xs leading-relaxed pt-0.5">{item.notes}</p>
                        )}
                      </div>

                      <div className="flex items-center gap-1 shrink-0">
                        <button
                          type="button"
                          onClick={() => onEditApproach(item)}
                          aria-label="Edit approach"
                          className="rounded-lg p-1.5 transition-colors hover:bg-white/5"
                          style={{ color: 'var(--text-secondary)' }}
                        >
                          <Edit3 className="h-4 w-4" strokeWidth={1.75} />
                        </button>
                        <button
                          type="button"
                          onClick={() => setDeletingLogId(item.id)}
                          aria-label="Delete approach"
                          className="rounded-lg p-1.5 transition-colors hover:bg-red-500/10"
                          style={{ color: 'var(--danger)' }}
                        >
                          <Trash2 className="h-4 w-4" strokeWidth={1.75} />
                        </button>
                      </div>
                    </div>
                  </article>
                );
              })}
            </div>
          )}

          <ConfirmDialog
            open={Boolean(deletingLogId)}
            title="delete this approach?"
            description="This removes the approach record and recalculates your streak and XP."
            confirmLabel="delete"
            destructive
            onConfirm={() => {
              if (deletingLogId) deleteApproach(deletingLogId);
              setDeletingLogId(null);
            }}
            onCancel={() => setDeletingLogId(null)}
          />
        </div>
      )}
    </div>
  );
}
