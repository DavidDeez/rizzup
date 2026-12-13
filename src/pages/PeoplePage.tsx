import { useMemo, useState } from 'react';
import {
  Archive,
  Calendar,
  ChevronDown,
  Clock,
  Edit3,
  Lock,
  MapPin,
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
  type Person,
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
  stopped_talking: 5, // pushed below anonymous logs (rank 4)
};

type PeopleFilterTab = 'all' | 'talking' | 'dates' | 'stopped' | 'archived';

type UnifiedItem =
  | {
      kind: 'person';
      sortRank: number;
      sortTime: number;
      person: Person;
      linkedApproaches: Approach[];
      latestApproach?: Approach;
    }
  | {
      kind: 'anonymous_log';
      sortRank: number;
      sortTime: number;
      approach: Approach;
    };

interface PeoplePageProps {
  user: AuthUser;
  initialView?: 'people' | 'logs';
  onAddPerson: () => void;
  onSelectPerson: (personId: string) => void;
  onOpenApproachModal: () => void;
  onEditApproach: (approach: Approach) => void;
}

export function PeoplePage({
  user,
  onAddPerson,
  onSelectPerson,
  onOpenApproachModal,
  onEditApproach,
}: PeoplePageProps) {
  const { data, updatePerson, deleteApproach } = useApp();

  const [filter, setFilter] = useState<PeopleFilterTab>('all');
  const [search, setSearch] = useState('');
  const [deletingLogId, setDeletingLogId] = useState<string | null>(null);
  const [statusPickerPersonId, setStatusPickerPersonId] = useState<string | null>(null);

  const counts = useMemo(() => {
    const active = data.people.filter((p) => !p.archived);
    const anonCount = data.approaches.filter((a) => !a.personId).length;
    return {
      all: active.length + anonCount,
      talking: active.filter((p) => p.status === 'talking').length,
      dates: active.filter((p) => p.status === 'planning_date' || p.status === 'dating').length,
      stopped: active.filter((p) => p.status === 'stopped_talking').length,
      archived: data.people.filter((p) => p.archived).length,
    };
  }, [data.people, data.approaches]);

  const unifiedItems = useMemo<UnifiedItem[]>(() => {
    const q = search.trim().toLowerCase();
    const items: UnifiedItem[] = [];

    // Group approaches by personId
    const approachesByPerson = new Map<string, Approach[]>();
    const anonymousApproaches: Approach[] = [];

    for (const app of data.approaches) {
      if (app.personId) {
        const list = approachesByPerson.get(app.personId) || [];
        list.push(app);
        approachesByPerson.set(app.personId, list);
      } else {
        anonymousApproaches.push(app);
      }
    }

    // Add people (merged with their linked approach logs)
    for (const p of data.people) {
      if (filter === 'archived') {
        if (!p.archived) continue;
      } else {
        if (p.archived) continue;
        if (filter === 'talking' && p.status !== 'talking') continue;
        if (filter === 'dates' && p.status !== 'planning_date' && p.status !== 'dating') continue;
        if (filter === 'stopped' && p.status !== 'stopped_talking') continue;
      }

      const linked = (approachesByPerson.get(p.id) || []).sort(
        (a, b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime()
      );
      const latest = linked[0];

      if (q) {
        const matchesPerson =
          p.name.toLowerCase().includes(q) ||
          (p.whereMet || '').toLowerCase().includes(q) ||
          (p.notes || '').toLowerCase().includes(q);
        const matchesLogs = linked.some(
          (a) =>
            (a.location || '').toLowerCase().includes(q) ||
            (a.notes || '').toLowerCase().includes(q)
        );
        if (!matchesPerson && !matchesLogs) continue;
      }

      const latestTime = Math.max(
        new Date(p.lastInteractionDate).getTime() || 0,
        latest ? new Date(latest.timestamp).getTime() || 0 : 0
      );

      items.push({
        kind: 'person',
        sortRank: STATUS_PRIORITY[p.status] ?? 3,
        sortTime: latestTime,
        person: p,
        linkedApproaches: linked,
        latestApproach: latest,
      });
    }

    // Add unlinked / anonymous approach logs into the same unified feed when on "All"
    if (filter === 'all') {
      for (const app of anonymousApproaches) {
        if (q) {
          const match =
            (app.personName || 'anonymous').toLowerCase().includes(q) ||
            (app.location || '').toLowerCase().includes(q) ||
            (app.notes || '').toLowerCase().includes(q);
          if (!match) continue;
        }
        items.push({
          kind: 'anonymous_log',
          sortRank: 4, // below active people, above stopped talking
          sortTime: new Date(app.timestamp).getTime() || 0,
          approach: app,
        });
      }
    }

    return items.sort((a, b) => {
      if (a.sortRank !== b.sortRank) return a.sortRank - b.sortRank;
      return b.sortTime - a.sortTime;
    });
  }, [data.people, data.approaches, filter, search]);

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

      {/* Unified People & Approach Logs Header */}
      <div className="flex items-center justify-between gap-2 pt-1">
        <div>
          <h1 className="text-xl font-semibold">people & logs</h1>
          <p className="mt-0.5 text-xs flex items-center gap-1.5" style={{ color: 'var(--text-muted)' }}>
            <Lock className="h-3.5 w-3.5" strokeWidth={1.75} />
            private tracker & approach history
          </p>
        </div>

        <div className="flex items-center gap-1.5">
          <button
            type="button"
            onClick={onAddPerson}
            aria-label="Add person"
            className="inline-flex items-center gap-1 rounded-xl border px-3 py-2 text-xs font-semibold transition-colors hover:bg-white/5"
            style={{ borderColor: 'var(--border-strong)', color: 'var(--text-primary)' }}
          >
            <UserPlus className="h-3.5 w-3.5" strokeWidth={1.75} />
            person
          </button>
          <button
            type="button"
            onClick={onOpenApproachModal}
            className="inline-flex items-center gap-1 rounded-xl px-3.5 py-2 text-xs font-semibold text-white transition-colors hover:opacity-95"
            style={{ backgroundColor: 'var(--accent-primary)' }}
          >
            <Plus className="h-4 w-4" strokeWidth={1.75} />
            log
          </button>
        </div>
      </div>

      {/* Status Filter Tabs + Archive */}
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex flex-wrap gap-1.5" role="tablist" aria-label="Filter people and logs">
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
          placeholder="Search people, places, or notes"
          className="w-full rounded-xl border py-2.5 pl-10 pr-4 text-sm"
          style={{
            backgroundColor: 'var(--bg-card)',
            borderColor: 'var(--border-subtle)',
            color: 'var(--text-primary)',
          }}
        />
      </div>

      {/* Unified Feed */}
      {unifiedItems.length === 0 ? (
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
            <Users className="h-5 w-5" strokeWidth={1.75} />
          </div>
          <h2 className="text-base font-semibold">
            {data.people.length === 0 && data.approaches.length === 0
              ? 'nothing logged yet'
              : 'no matching entries'}
          </h2>
          <p className="mt-1 text-xs max-w-xs mx-auto" style={{ color: 'var(--text-secondary)' }}>
            {data.people.length === 0 && data.approaches.length === 0
              ? 'Log an approach or add someone to see her avatar, status, and approach history here.'
              : 'Try switching tabs or clearing your search.'}
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-3">
          {unifiedItems.map((entry) => {
            if (entry.kind === 'person') {
              const { person, latestApproach, linkedApproaches } = entry;
              const statusMeta =
                PERSON_STATUSES.find((s) => s.value === person.status) || PERSON_STATUSES[0];
              const outcomeMeta = latestApproach
                ? APPROACH_OUTCOMES.find((o) => o.value === latestApproach.outcome)
                : null;
              const displayNotes = person.notes || latestApproach?.notes;
              const displayPlace = person.whereMet || latestApproach?.location;

              return (
                <div
                  key={person.id}
                  className="flex flex-col justify-between gap-3 rounded-2xl border p-4 transition-colors"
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
                    <div className="min-w-0 flex-1 space-y-1">
                      <div className="flex items-center justify-between gap-2">
                        <h3 className="truncate text-sm font-semibold">{person.name}</h3>
                        <span
                          className={`shrink-0 rounded-full border px-2 py-0.5 text-[10px] font-semibold ${statusMeta.colorClass}`}
                        >
                          {statusMeta.label}
                        </span>
                      </div>

                      {/* Merged approach log badges (outcome, rating, log count) */}
                      {(outcomeMeta || typeof latestApproach?.rating === 'number' || linkedApproaches.length > 0) && (
                        <div className="flex flex-wrap items-center gap-1.5 pt-0.5">
                          {outcomeMeta && (
                            <span
                              className="rounded-md px-1.5 py-0.5 text-[10px] font-semibold"
                              style={{
                                backgroundColor: outcomeMeta.contactBonus
                                  ? 'var(--success-soft)'
                                  : 'var(--bg-input)',
                                color: outcomeMeta.contactBonus
                                  ? 'var(--success)'
                                  : 'var(--text-secondary)',
                              }}
                            >
                              {outcomeMeta.shortLabel}
                            </span>
                          )}
                          {typeof latestApproach?.rating === 'number' && (
                            <span
                              className="rounded-md px-1.5 py-0.5 text-[10px] font-semibold tabular-nums"
                              style={{
                                backgroundColor: 'var(--bg-input)',
                                color: 'var(--accent-gold)',
                              }}
                            >
                              {latestApproach.rating}/10
                            </span>
                          )}
                          {linkedApproaches.length > 0 && (
                            <span className="text-[10px] tabular-nums" style={{ color: 'var(--text-muted)' }}>
                              {linkedApproaches.length}{' '}
                              {linkedApproaches.length === 1 ? 'log' : 'logs'}
                            </span>
                          )}
                        </div>
                      )}

                      {displayPlace && (
                        <p
                          className="flex items-center gap-1 truncate text-xs"
                          style={{ color: 'var(--text-secondary)' }}
                        >
                          <MapPin className="h-3 w-3 shrink-0" strokeWidth={1.75} />
                          {displayPlace}
                        </p>
                      )}

                      {displayNotes && (
                        <p
                          className="line-clamp-2 text-xs leading-relaxed"
                          style={{ color: 'var(--text-secondary)' }}
                        >
                          {displayNotes}
                        </p>
                      )}
                    </div>
                  </button>

                  {/* Footer: last interaction + latest log quick edit/delete + inline status changer */}
                  <div
                    className="flex items-center justify-between gap-2 border-t pt-3 text-xs"
                    style={{
                      borderColor: 'var(--border-subtle)',
                      color: 'var(--text-muted)',
                    }}
                  >
                    <span className="inline-flex items-center gap-1 truncate tabular-nums">
                      <Clock className="h-3.5 w-3.5 shrink-0" strokeWidth={1.75} />
                      {formatRelativeDate(person.lastInteractionDate)}
                    </span>

                    <div className="flex items-center gap-1.5">
                      {latestApproach && (
                        <>
                          <button
                            type="button"
                            onClick={() => onEditApproach(latestApproach)}
                            aria-label={`Edit latest approach with ${person.name}`}
                            className="rounded-lg p-1.5 transition-colors hover:bg-white/5"
                            style={{ color: 'var(--text-secondary)' }}
                          >
                            <Edit3 className="h-3.5 w-3.5" strokeWidth={1.75} />
                          </button>
                          <button
                            type="button"
                            onClick={() => setDeletingLogId(latestApproach.id)}
                            aria-label={`Delete latest approach with ${person.name}`}
                            className="rounded-lg p-1.5 transition-colors hover:bg-red-500/10"
                            style={{ color: 'var(--danger)' }}
                          >
                            <Trash2 className="h-3.5 w-3.5" strokeWidth={1.75} />
                          </button>
                        </>
                      )}

                      <button
                        type="button"
                        onClick={() =>
                          setStatusPickerPersonId((prev) =>
                            prev === person.id ? null : person.id
                          )
                        }
                        className="inline-flex items-center gap-1 rounded-lg border px-2.5 py-1 text-xs font-semibold transition-colors hover:bg-white/5"
                        style={{
                          backgroundColor: 'var(--bg-input)',
                          borderColor:
                            statusPickerPersonId === person.id
                              ? 'var(--accent-primary)'
                              : 'var(--border-strong)',
                          color: 'var(--text-primary)',
                        }}
                      >
                        <span>{statusMeta.label}</span>
                        <ChevronDown className="h-3.5 w-3.5" strokeWidth={1.75} />
                      </button>
                    </div>
                  </div>

                  {/* Inline Status Switcher (always editable, zero native <select> bugs) */}
                  {statusPickerPersonId === person.id && (
                    <div
                      className="flex flex-wrap gap-1.5 border-t pt-2.5"
                      style={{ borderColor: 'var(--border-subtle)' }}
                    >
                      {PERSON_STATUSES.map((st) => {
                        const active = person.status === st.value;
                        return (
                          <button
                            key={st.value}
                            type="button"
                            onClick={() => {
                              updatePerson(person.id, { status: st.value });
                              setStatusPickerPersonId(null);
                            }}
                            className="rounded-lg border px-2.5 py-1.5 text-[11px] font-semibold transition-colors"
                            style={{
                              backgroundColor: active ? 'var(--accent-primary)' : 'var(--bg-input)',
                              borderColor: active ? 'var(--accent-primary)' : 'var(--border-subtle)',
                              color: active ? '#ffffff' : 'var(--text-secondary)',
                            }}
                          >
                            {st.label}
                          </button>
                        );
                      })}
                    </div>
                  )}
                </div>
              );
            }

            // Anonymous / unlinked approach log card (with avatar + outcome + rating + edit/delete)
            const { approach } = entry;
            const outcomeMeta = APPROACH_OUTCOMES.find((o) => o.value === approach.outcome);
            return (
              <article
                key={approach.id}
                className="flex flex-col gap-3 rounded-2xl border p-4 transition-colors"
                style={{
                  backgroundColor: 'var(--bg-card)',
                  borderColor: 'var(--border-subtle)',
                }}
              >
                <div className="flex items-start gap-3.5 min-w-0">
                  <PersonAvatar name={approach.id} color="#71717a" size="sm" />
                  <div className="min-w-0 flex-1 space-y-1">
                    <div className="flex items-center justify-between gap-2">
                      <span className="truncate text-sm font-semibold">
                        {approach.personName || 'anonymous'}
                      </span>
                      <span
                        className="shrink-0 rounded-full border px-2 py-0.5 text-[10px] font-semibold"
                        style={{
                          backgroundColor: 'var(--bg-input)',
                          borderColor: 'var(--border-subtle)',
                          color: 'var(--text-secondary)',
                        }}
                      >
                        approached
                      </span>
                    </div>

                    <div className="flex flex-wrap items-center gap-1.5">
                      {outcomeMeta && (
                        <span
                          className="rounded-md px-1.5 py-0.5 text-[10px] font-semibold"
                          style={{
                            backgroundColor: outcomeMeta.contactBonus
                              ? 'var(--success-soft)'
                              : 'var(--bg-input)',
                            color: outcomeMeta.contactBonus
                              ? 'var(--success)'
                              : 'var(--text-secondary)',
                          }}
                        >
                          {outcomeMeta.label}
                        </span>
                      )}
                      {typeof approach.rating === 'number' && (
                        <span
                          className="rounded-md px-1.5 py-0.5 text-[10px] font-semibold tabular-nums"
                          style={{
                            backgroundColor: 'var(--bg-input)',
                            color: 'var(--accent-gold)',
                          }}
                        >
                          {approach.rating}/10
                        </span>
                      )}
                    </div>

                    {approach.location && (
                      <p
                        className="flex items-center gap-1 truncate text-xs"
                        style={{ color: 'var(--text-secondary)' }}
                      >
                        <MapPin className="h-3 w-3 shrink-0" strokeWidth={1.75} />
                        {approach.location}
                      </p>
                    )}

                    {approach.notes && (
                      <p className="line-clamp-2 text-xs leading-relaxed" style={{ color: 'var(--text-secondary)' }}>
                        {approach.notes}
                      </p>
                    )}
                  </div>
                </div>

                <div
                  className="flex items-center justify-between gap-2 border-t pt-2.5 text-xs"
                  style={{
                    borderColor: 'var(--border-subtle)',
                    color: 'var(--text-muted)',
                  }}
                >
                  <span className="inline-flex items-center gap-1 tabular-nums">
                    <Calendar className="h-3.5 w-3.5" strokeWidth={1.75} />
                    {formatDisplayDate(approach.timestamp)} · {formatDisplayTime(approach.timestamp)}
                  </span>

                  <div className="flex items-center gap-1">
                    <button
                      type="button"
                      onClick={() => onEditApproach(approach)}
                      aria-label="Edit approach"
                      className="rounded-lg p-1.5 transition-colors hover:bg-white/5"
                      style={{ color: 'var(--text-secondary)' }}
                    >
                      <Edit3 className="h-3.5 w-3.5" strokeWidth={1.75} />
                    </button>
                    <button
                      type="button"
                      onClick={() => setDeletingLogId(approach.id)}
                      aria-label="Delete approach"
                      className="rounded-lg p-1.5 transition-colors hover:bg-red-500/10"
                      style={{ color: 'var(--danger)' }}
                    >
                      <Trash2 className="h-3.5 w-3.5" strokeWidth={1.75} />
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
  );
}
