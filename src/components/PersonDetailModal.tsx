import { useMemo, useState } from 'react';
import {
  Archive,
  ArchiveRestore,
  Calendar,
  Clock,
  Edit3,
  MapPin,
  MessageSquarePlus,
  Plus,
  Sparkles,
  Trash2,
  X,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import {
  PERSON_STATUSES,
  type InteractionType,
  type Person,
  type PersonStatus,
} from '../types/models';
import { formatDisplayDate, formatDisplayTime, formatRelativeDate } from '../lib/dates';
import { getInitials } from '../lib/storage';
import { ConfirmDialog } from './ConfirmDialog';

interface PersonDetailModalProps {
  personId: string | null;
  onClose: () => void;
  onEdit: (person: Person) => void;
  onLogApproachForPerson: (personId: string) => void;
}

const INTERACTION_TYPES: { value: InteractionType; label: string }[] = [
  { value: 'note', label: 'Note' },
  { value: 'message', label: 'Text / DM' },
  { value: 'call', label: 'Call' },
  { value: 'date', label: 'Date' },
  { value: 'approach', label: 'Approach' },
];

export function PersonDetailModal({
  personId,
  onClose,
  onEdit,
  onLogApproachForPerson,
}: PersonDetailModalProps) {
  const {
    data,
    updatePerson,
    addPersonInteraction,
    deletePersonInteraction,
    archivePerson,
    deletePerson,
  } = useApp();

  const [newNoteText, setNewNoteText] = useState('');
  const [newNoteType, setNewNoteType] = useState<InteractionType>('note');
  const [confirmDeleteOpen, setConfirmDeleteOpen] = useState(false);

  const person = useMemo(
    () => (personId ? data.people.find((p) => p.id === personId) || null : null),
    [data.people, personId]
  );

  const linkedApproaches = useMemo(
    () =>
      person
        ? data.approaches
            .filter((a) => a.personId === person.id)
            .sort((a, b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime())
        : [],
    [data.approaches, person]
  );

  if (!person) return null;

  const statusMeta = PERSON_STATUSES.find((s) => s.value === person.status) || PERSON_STATUSES[0];

  const handleStatusChange = (nextStatus: PersonStatus) => {
    updatePerson(person.id, { status: nextStatus });
  };

  const handleAddInteraction = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newNoteText.trim()) return;
    addPersonInteraction(person.id, newNoteType, newNoteText.trim());
    setNewNoteText('');
  };

  const handleConfirmDelete = () => {
    deletePerson(person.id);
    setConfirmDeleteOpen(false);
    onClose();
  };

  return (
    <>
      <div
        className="fixed inset-0 z-40 flex items-end sm:items-center justify-center bg-black/70 p-0 sm:p-4 backdrop-blur-sm"
        role="dialog"
        aria-modal="true"
        aria-labelledby="person-detail-title"
      >
        <div
          className="flex max-h-[92vh] w-full sm:max-w-xl flex-col rounded-t-3xl sm:rounded-3xl border shadow-2xl"
          style={{
            backgroundColor: 'var(--bg-card)',
            borderColor: 'var(--border-strong)',
          }}
        >
          {/* Top Header */}
          <div
            className="flex items-start justify-between gap-4 border-b px-6 py-5"
            style={{ borderColor: 'var(--border-subtle)' }}
          >
            <div className="flex items-center gap-4 min-w-0">
              <div
                className="flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl text-lg font-extrabold text-white shadow-md"
                style={{ backgroundColor: person.avatarColor }}
              >
                {getInitials(person.name)}
              </div>
              <div className="min-w-0">
                <div className="flex flex-wrap items-center gap-2">
                  <h2 id="person-detail-title" className="truncate text-xl font-extrabold tracking-tight">
                    {person.name}
                  </h2>
                  <span className={`rounded-full border px-2.5 py-0.5 text-xs font-semibold ${statusMeta.colorClass}`}>
                    {statusMeta.label}
                  </span>
                  {person.archived && (
                    <span
                      className="rounded-full px-2.5 py-0.5 text-xs font-medium"
                      style={{ backgroundColor: 'var(--bg-input)', color: 'var(--text-secondary)' }}
                    >
                      Archived
                    </span>
                  )}
                </div>
                <div className="mt-1 flex flex-wrap items-center gap-3 text-xs" style={{ color: 'var(--text-secondary)' }}>
                  <span className="inline-flex items-center gap-1">
                    <Calendar className="h-3.5 w-3.5" />
                    First met {formatDisplayDate(person.firstApproachedDate)}
                  </span>
                  <span className="inline-flex items-center gap-1">
                    <Clock className="h-3.5 w-3.5" />
                    Last interaction {formatRelativeDate(person.lastInteractionDate)}
                  </span>
                </div>
              </div>
            </div>

            <button
              type="button"
              onClick={onClose}
              aria-label="Close profile"
              className="rounded-xl p-2 transition-colors hover:bg-white/10"
              style={{ color: 'var(--text-secondary)' }}
            >
              <X className="h-5 w-5" />
            </button>
          </div>

          {/* Scrollable Body */}
          <div className="overflow-y-auto px-6 py-5 space-y-6">
            {/* Quick Status Switcher */}
            <div className="space-y-2">
              <span className="text-xs font-semibold" style={{ color: 'var(--text-secondary)' }}>
                Change status
              </span>
              <div className="flex flex-wrap gap-1.5">
                {PERSON_STATUSES.map((st) => {
                  const active = person.status === st.value;
                  return (
                    <button
                      key={st.value}
                      type="button"
                      onClick={() => handleStatusChange(st.value)}
                      className="rounded-xl border px-3 py-1.5 text-xs font-semibold transition-colors"
                      style={{
                        backgroundColor: active ? 'var(--accent-soft)' : 'var(--bg-input)',
                        borderColor: active ? 'var(--accent-primary)' : 'var(--border-subtle)',
                        color: active ? 'var(--accent-primary)' : 'var(--text-secondary)',
                      }}
                    >
                      {st.label}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Details Summary */}
            <div
              className="rounded-2xl border p-4 space-y-3"
              style={{
                backgroundColor: 'var(--bg-input)',
                borderColor: 'var(--border-subtle)',
              }}
            >
              {person.whereMet && (
                <div className="flex items-start gap-2.5 text-sm">
                  <MapPin className="mt-0.5 h-4 w-4 shrink-0" style={{ color: 'var(--accent-primary)' }} />
                  <div>
                    <span className="block text-xs" style={{ color: 'var(--text-muted)' }}>
                      Where you met
                    </span>
                    <span>{person.whereMet}</span>
                  </div>
                </div>
              )}

              {person.interests && (
                <div className="flex items-start gap-2.5 text-sm">
                  <Sparkles className="mt-0.5 h-4 w-4 shrink-0" style={{ color: 'var(--accent-amber)' }} />
                  <div>
                    <span className="block text-xs" style={{ color: 'var(--text-muted)' }}>
                      Interests & topics
                    </span>
                    <span>{person.interests}</span>
                  </div>
                </div>
              )}

              <div className="text-sm">
                <span className="block text-xs mb-1" style={{ color: 'var(--text-muted)' }}>
                  Personal notes
                </span>
                {person.notes ? (
                  <p className="leading-relaxed whitespace-pre-wrap">{person.notes}</p>
                ) : (
                  <p className="text-xs" style={{ color: 'var(--text-muted)' }}>
                    No notes yet. Click Edit to add context you want to remember.
                  </p>
                )}
              </div>
            </div>

            {/* Add Update / Conversation Detail */}
            <form onSubmit={handleAddInteraction} className="space-y-2.5">
              <div className="flex items-center justify-between gap-2">
                <label htmlFor="add-interaction-input" className="flex items-center gap-1.5 text-sm font-semibold">
                  <MessageSquarePlus className="h-4 w-4" style={{ color: 'var(--accent-primary)' }} />
                  Add a detail or update
                </label>
                <select
                  aria-label="Interaction type"
                  value={newNoteType}
                  onChange={(e) => setNewNoteType(e.target.value as InteractionType)}
                  className="rounded-lg border px-2.5 py-1 text-xs font-medium"
                  style={{
                    backgroundColor: 'var(--bg-input)',
                    borderColor: 'var(--border-subtle)',
                    color: 'var(--text-primary)',
                  }}
                >
                  {INTERACTION_TYPES.map((t) => (
                    <option key={t.value} value={t.value}>
                      {t.label}
                    </option>
                  ))}
                </select>
              </div>
              <div className="flex gap-2">
                <input
                  id="add-interaction-input"
                  type="text"
                  value={newNoteText}
                  onChange={(e) => setNewNoteText(e.target.value)}
                  placeholder="e.g. She's studying architecture, talked about music..."
                  maxLength={300}
                  className="flex-1 rounded-xl border px-3.5 py-2.5 text-sm"
                  style={{
                    backgroundColor: 'var(--bg-input)',
                    borderColor: 'var(--border-subtle)',
                    color: 'var(--text-primary)',
                  }}
                />
                <button
                  type="submit"
                  disabled={!newNoteText.trim()}
                  className="inline-flex items-center gap-1 rounded-xl px-4 py-2.5 text-sm font-bold text-white transition-opacity disabled:opacity-40"
                  style={{ backgroundColor: 'var(--accent-primary)' }}
                >
                  <Plus className="h-4 w-4" />
                  Add
                </button>
              </div>
            </form>

            {/* Conversation & Approach History */}
            <div className="space-y-2.5">
              <div className="flex items-center justify-between">
                <h3 className="text-sm font-bold">
                  History ({person.interactions.length})
                </h3>
                {linkedApproaches.length > 0 && (
                  <span className="text-xs" style={{ color: 'var(--text-secondary)' }}>
                    {linkedApproaches.length} logged {linkedApproaches.length === 1 ? 'approach' : 'approaches'}
                  </span>
                )}
              </div>

              {person.interactions.length === 0 ? (
                <p className="rounded-xl border border-dashed p-4 text-center text-xs" style={{ borderColor: 'var(--border-subtle)', color: 'var(--text-muted)' }}>
                  No updates logged yet. Add a note above as you get to know her.
                </p>
              ) : (
                <div className="space-y-2">
                  {person.interactions.map((item) => (
                    <div
                      key={item.id}
                      className="group flex items-start justify-between gap-3 rounded-xl border px-3.5 py-2.5"
                      style={{
                        backgroundColor: 'var(--bg-input)',
                        borderColor: 'var(--border-subtle)',
                      }}
                    >
                      <div className="min-w-0">
                        <div className="flex items-center gap-2 text-[11px] font-medium" style={{ color: 'var(--text-muted)' }}>
                          <span className="capitalize">{item.type}</span>
                          <span>{formatDisplayDate(item.date)}</span>
                          <span>{formatDisplayTime(item.date)}</span>
                        </div>
                        <p className="mt-0.5 text-sm leading-snug">{item.summary}</p>
                      </div>
                      <button
                        type="button"
                        onClick={() => deletePersonInteraction(person.id, item.id)}
                        aria-label="Remove entry"
                        className="rounded-lg p-1.5 opacity-60 transition-opacity hover:opacity-100 hover:bg-white/5"
                        style={{ color: 'var(--text-muted)' }}
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>

          {/* Action Footer */}
          <div
            className="flex flex-wrap items-center justify-between gap-2 border-t px-6 py-4"
            style={{ borderColor: 'var(--border-subtle)' }}
          >
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => onEdit(person)}
                className="inline-flex items-center gap-1.5 rounded-xl border px-3 py-2 text-xs font-semibold transition-colors hover:bg-white/5"
                style={{ borderColor: 'var(--border-strong)' }}
              >
                <Edit3 className="h-3.5 w-3.5" />
                Edit
              </button>
              <button
                type="button"
                onClick={() => archivePerson(person.id, !person.archived)}
                className="inline-flex items-center gap-1.5 rounded-xl border px-3 py-2 text-xs font-semibold transition-colors hover:bg-white/5"
                style={{ borderColor: 'var(--border-strong)' }}
              >
                {person.archived ? (
                  <>
                    <ArchiveRestore className="h-3.5 w-3.5" />
                    Unarchive
                  </>
                ) : (
                  <>
                    <Archive className="h-3.5 w-3.5" />
                    Archive
                  </>
                )}
              </button>
              <button
                type="button"
                onClick={() => setConfirmDeleteOpen(true)}
                className="inline-flex items-center gap-1.5 rounded-xl border px-3 py-2 text-xs font-semibold transition-colors hover:bg-red-500/10"
                style={{ borderColor: 'var(--danger-soft)', color: 'var(--danger)' }}
              >
                <Trash2 className="h-3.5 w-3.5" />
                Delete
              </button>
            </div>

            <button
              type="button"
              onClick={() => {
                onClose();
                onLogApproachForPerson(person.id);
              }}
              className="rounded-xl px-4 py-2 text-xs font-semibold text-white transition-opacity hover:opacity-95"
              style={{ backgroundColor: 'var(--accent-primary)' }}
            >
              log approach
            </button>
          </div>
        </div>
      </div>

      <ConfirmDialog
        open={confirmDeleteOpen}
        title={`Delete ${person.name}?`}
        description="This permanently deletes this profile, all associated personal notes, conversation history, and linked approach records from your local device. Your streak will be recalculated automatically."
        confirmLabel="Delete permanently"
        destructive
        onConfirm={handleConfirmDelete}
        onCancel={() => setConfirmDeleteOpen(false)}
      />
    </>
  );
}
