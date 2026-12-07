import { useMemo, useState } from 'react';
import {
  Archive,
  Clock,
  Lock,
  MapPin,
  Plus,
  Search,
  UserPlus,
  Users,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { PERSON_STATUSES, type PersonStatus } from '../types/models';
import { getInitials } from '../lib/storage';
import { formatRelativeDate } from '../lib/dates';

type PeopleFilterTab = 'all' | 'talking' | 'dates' | 'stopped' | 'archived';

interface PeoplePageProps {
  onAddPerson: () => void;
  onSelectPerson: (personId: string) => void;
}

export function PeoplePage({ onAddPerson, onSelectPerson }: PeoplePageProps) {
  const { data, updatePerson } = useApp();
  const [filter, setFilter] = useState<PeopleFilterTab>('all');
  const [search, setSearch] = useState('');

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

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return [...data.people]
      .sort(
        (a, b) =>
          new Date(b.lastInteractionDate).getTime() - new Date(a.lastInteractionDate).getTime()
      )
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

  const tabs: { id: PeopleFilterTab; label: string; count: number }[] = [
    { id: 'all', label: 'All', count: counts.all },
    { id: 'talking', label: 'Talking', count: counts.talking },
    { id: 'dates', label: 'Dates', count: counts.dates },
    { id: 'stopped', label: 'Stopped', count: counts.stopped },
  ];

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight">People tracker</h1>
          <p className="mt-1 text-sm flex items-center gap-1.5" style={{ color: 'var(--text-secondary)' }}>
            <Lock className="h-3.5 w-3.5" style={{ color: 'var(--success)' }} />
            Private on-device tracker. Keep notes brief and respectful.
          </p>
        </div>

        <button
          type="button"
          onClick={onAddPerson}
          className="inline-flex items-center gap-2 rounded-2xl px-5 py-3 text-sm font-bold text-white shadow-lg transition-transform hover:scale-[1.01] active:scale-[0.99]"
          style={{
            background: 'linear-gradient(135deg, #F97316, #EA580C)',
            boxShadow: '0 8px 22px rgba(249, 115, 22, 0.3)',
          }}
        >
          <Plus className="h-4 w-4 stroke-[2.5]" />
          Add person
        </button>
      </div>

      {/* Filter Tabs + Archive Pill */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap gap-2" role="tablist" aria-label="Filter people">
          {tabs.map((tab) => {
            const active = filter === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => setFilter(tab.id)}
                className="inline-flex items-center gap-1.5 rounded-2xl border px-3.5 py-2 text-xs font-semibold transition-colors"
                style={{
                  backgroundColor: active ? 'var(--accent-soft)' : 'var(--bg-card)',
                  borderColor: active ? 'var(--accent-primary)' : 'var(--border-subtle)',
                  color: active ? 'var(--accent-primary)' : 'var(--text-secondary)',
                }}
              >
                <span>{tab.label}</span>
                <span
                  className="rounded-full px-1.5 py-0.5 text-[10px] font-bold"
                  style={{
                    backgroundColor: active ? 'var(--accent-primary)' : 'var(--bg-input)',
                    color: active ? '#ffffff' : 'var(--text-muted)',
                  }}
                >
                  {tab.count}
                </span>
              </button>
            );
          })}
        </div>

        {counts.archived > 0 && (
          <button
            type="button"
            onClick={() => setFilter(filter === 'archived' ? 'all' : 'archived')}
            className="inline-flex items-center gap-1.5 rounded-2xl border px-3.5 py-2 text-xs font-semibold transition-colors"
            style={{
              backgroundColor: filter === 'archived' ? 'var(--accent-soft)' : 'var(--bg-card)',
              borderColor: filter === 'archived' ? 'var(--accent-primary)' : 'var(--border-subtle)',
              color: filter === 'archived' ? 'var(--accent-primary)' : 'var(--text-secondary)',
            }}
          >
            <Archive className="h-3.5 w-3.5" />
            Archived ({counts.archived})
          </button>
        )}
      </div>

      {/* Search */}
      <div className="relative">
        <Search
          className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2"
          style={{ color: 'var(--text-muted)' }}
        />
        <input
          type="search"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Search by name, where you met, interests, or notes..."
          className="w-full rounded-2xl border py-2.5 pl-10 pr-4 text-sm"
          style={{
            backgroundColor: 'var(--bg-card)',
            borderColor: 'var(--border-subtle)',
            color: 'var(--text-primary)',
          }}
        />
      </div>

      {/* People Grid or Empty State */}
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
            {data.people.length === 0 ? (
              <UserPlus className="h-6 w-6" />
            ) : (
              <Users className="h-6 w-6" />
            )}
          </div>
          <h2 className="text-lg font-bold">
            {data.people.length === 0
              ? 'Your people tracker is empty'
              : 'No people in this view'}
          </h2>
          <p className="mt-1 text-sm max-w-sm mx-auto" style={{ color: 'var(--text-secondary)' }}>
            {data.people.length === 0
              ? 'When you log an approach with a name, she appears here automatically—or add someone directly.'
              : 'Try switching tabs or clearing your search query.'}
          </p>
          {data.people.length === 0 && (
            <button
              type="button"
              onClick={onAddPerson}
              className="mt-5 inline-flex items-center gap-2 rounded-2xl px-5 py-3 text-sm font-bold text-white"
              style={{ background: 'linear-gradient(135deg, #F97316, #EA580C)' }}
            >
              <Plus className="h-4 w-4" />
              Add first person
            </button>
          )}
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-3">
          {filtered.map((person) => {
            const statusMeta =
              PERSON_STATUSES.find((s) => s.value === person.status) || PERSON_STATUSES[0];
            return (
              <div
                key={person.id}
                className="flex flex-col justify-between gap-3.5 rounded-3xl border p-4 transition-colors"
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
                  <div
                    className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl text-sm font-extrabold text-white"
                    style={{ backgroundColor: person.avatarColor }}
                  >
                    {getInitials(person.name)}
                  </div>
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center justify-between gap-2">
                      <h3 className="truncate text-base font-bold">{person.name}</h3>
                      <span
                        className={`shrink-0 rounded-full border px-2 py-0.5 text-[10px] font-semibold ${statusMeta.colorClass}`}
                      >
                        {statusMeta.label}
                      </span>
                    </div>
                    {person.whereMet && (
                      <p className="mt-1 flex items-center gap-1 truncate text-xs" style={{ color: 'var(--text-secondary)' }}>
                        <MapPin className="h-3 w-3 shrink-0" />
                        {person.whereMet}
                      </p>
                    )}
                    {person.notes && (
                      <p className="mt-1.5 line-clamp-2 text-xs leading-relaxed" style={{ color: 'var(--text-secondary)' }}>
                        {person.notes}
                      </p>
                    )}
                  </div>
                </button>

                {/* Inline one-tap status changer + last interaction */}
                <div
                  className="flex items-center justify-between gap-2 border-t pt-3 text-xs"
                  style={{
                    borderColor: 'var(--border-subtle)',
                    color: 'var(--text-muted)',
                  }}
                >
                  <span className="inline-flex items-center gap-1 truncate">
                    <Clock className="h-3.5 w-3.5 shrink-0" />
                    {formatRelativeDate(person.lastInteractionDate)}
                  </span>

                  <select
                    aria-label={`Change status for ${person.name}`}
                    value={person.status}
                    onChange={(e) =>
                      updatePerson(person.id, { status: e.target.value as PersonStatus })
                    }
                    className="rounded-xl border px-2.5 py-1 text-xs font-semibold cursor-pointer"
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
  );
}
