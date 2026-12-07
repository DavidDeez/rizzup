import { useEffect, useState } from 'react';
import { Heart, MapPin, MessageSquare, Sparkles, User, X } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { PERSON_STATUSES, type Person, type PersonStatus } from '../types/models';

interface PersonFormModalProps {
  open: boolean;
  editingPerson?: Person | null;
  onClose: () => void;
}

export function PersonFormModal({ open, editingPerson, onClose }: PersonFormModalProps) {
  const { addPerson, updatePerson } = useApp();

  const [name, setName] = useState('');
  const [status, setStatus] = useState<PersonStatus>('approached');
  const [whereMet, setWhereMet] = useState('');
  const [interests, setInterests] = useState('');
  const [notes, setNotes] = useState('');
  const [error, setError] = useState('');

  useEffect(() => {
    if (!open) return;
    setError('');
    if (editingPerson) {
      setName(editingPerson.name);
      setStatus(editingPerson.status);
      setWhereMet(editingPerson.whereMet || '');
      setInterests(editingPerson.interests || '');
      setNotes(editingPerson.notes || '');
    } else {
      setName('');
      setStatus('approached');
      setWhereMet('');
      setInterests('');
      setNotes('');
    }
  }, [open, editingPerson]);

  if (!open) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) {
      setError('Please enter a name or nickname.');
      return;
    }

    if (editingPerson) {
      updatePerson(editingPerson.id, {
        name: name.trim(),
        status,
        whereMet: whereMet.trim() || undefined,
        interests: interests.trim() || undefined,
        notes: notes.trim() || undefined,
      });
    } else {
      addPerson({
        name: name.trim(),
        status,
        whereMet: whereMet.trim() || undefined,
        interests: interests.trim() || undefined,
        notes: notes.trim() || undefined,
      });
    }
    onClose();
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/70 p-0 sm:p-4 backdrop-blur-sm"
      role="dialog"
      aria-modal="true"
      aria-labelledby="person-form-title"
    >
      <div
        className="flex max-h-[92vh] w-full sm:max-w-lg flex-col rounded-t-3xl sm:rounded-3xl border shadow-2xl"
        style={{
          backgroundColor: 'var(--bg-card)',
          borderColor: 'var(--border-strong)',
        }}
      >
        <div
          className="flex items-center justify-between border-b px-6 py-4"
          style={{ borderColor: 'var(--border-subtle)' }}
        >
          <div>
            <h2 id="person-form-title" className="text-lg font-extrabold tracking-tight">
              {editingPerson ? `Edit ${editingPerson.name}` : 'Add person'}
            </h2>
            <p className="text-xs" style={{ color: 'var(--text-secondary)' }}>
              Private notes stored locally on your device only.
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close person form"
            className="rounded-xl p-2 transition-colors hover:bg-white/10"
            style={{ color: 'var(--text-secondary)' }}
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="overflow-y-auto px-6 py-5 space-y-4">
          {error && (
            <div
              className="rounded-xl border px-3.5 py-2.5 text-xs font-medium"
              style={{
                backgroundColor: 'var(--danger-soft)',
                borderColor: 'var(--danger)',
                color: 'var(--danger)',
              }}
            >
              {error}
            </div>
          )}

          <div className="space-y-2">
            <label htmlFor="person-name" className="flex items-center gap-1.5 text-sm font-semibold">
              <User className="h-4 w-4" style={{ color: 'var(--accent-primary)' }} />
              Name or nickname
            </label>
            <input
              id="person-name"
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="e.g. Elena"
              maxLength={80}
              required
              className="w-full rounded-xl border px-3.5 py-2.5 text-sm"
              style={{
                backgroundColor: 'var(--bg-input)',
                borderColor: 'var(--border-subtle)',
                color: 'var(--text-primary)',
              }}
            />
          </div>

          <div className="space-y-2">
            <span className="flex items-center gap-1.5 text-sm font-semibold">
              <Heart className="h-4 w-4" style={{ color: 'var(--accent-amber)' }} />
              Status
            </span>
            <div className="flex flex-wrap gap-2">
              {PERSON_STATUSES.map((st) => {
                const active = status === st.value;
                return (
                  <button
                    key={st.value}
                    type="button"
                    onClick={() => setStatus(st.value)}
                    className="rounded-xl border px-3 py-2 text-xs font-semibold transition-colors"
                    style={{
                      backgroundColor: active ? 'var(--accent-soft)' : 'var(--bg-input)',
                      borderColor: active ? 'var(--accent-primary)' : 'var(--border-subtle)',
                      color: active ? 'var(--accent-primary)' : 'var(--text-primary)',
                    }}
                  >
                    {st.label}
                  </button>
                );
              })}
            </div>
          </div>

          <div className="space-y-2">
            <label htmlFor="person-where" className="flex items-center gap-1.5 text-sm font-semibold">
              <MapPin className="h-4 w-4" style={{ color: 'var(--text-secondary)' }} />
              Where you met
              <span className="text-xs font-normal" style={{ color: 'var(--text-muted)' }}>
                (optional)
              </span>
            </label>
            <input
              id="person-where"
              type="text"
              value={whereMet}
              onChange={(e) => setWhereMet(e.target.value)}
              placeholder="e.g. University event, local coffee shop"
              maxLength={120}
              className="w-full rounded-xl border px-3.5 py-2.5 text-sm"
              style={{
                backgroundColor: 'var(--bg-input)',
                borderColor: 'var(--border-subtle)',
                color: 'var(--text-primary)',
              }}
            />
          </div>

          <div className="space-y-2">
            <label htmlFor="person-interests" className="flex items-center gap-1.5 text-sm font-semibold">
              <Sparkles className="h-4 w-4" style={{ color: 'var(--text-secondary)' }} />
              Interests or conversation topics
              <span className="text-xs font-normal" style={{ color: 'var(--text-muted)' }}>
                (optional)
              </span>
            </label>
            <input
              id="person-interests"
              type="text"
              value={interests}
              onChange={(e) => setInterests(e.target.value)}
              placeholder="e.g. Architecture, indie music, hiking"
              maxLength={200}
              className="w-full rounded-xl border px-3.5 py-2.5 text-sm"
              style={{
                backgroundColor: 'var(--bg-input)',
                borderColor: 'var(--border-subtle)',
                color: 'var(--text-primary)',
              }}
            />
          </div>

          <div className="space-y-2">
            <label htmlFor="person-notes" className="flex items-center gap-1.5 text-sm font-semibold">
              <MessageSquare className="h-4 w-4" style={{ color: 'var(--text-secondary)' }} />
              Brief personal notes
              <span className="text-xs font-normal" style={{ color: 'var(--text-muted)' }}>
                (optional)
              </span>
            </label>
            <textarea
              id="person-notes"
              rows={3}
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder="Keep notes respectful and brief—no sensitive personal info."
              maxLength={500}
              className="w-full resize-none rounded-xl border px-3.5 py-2.5 text-sm"
              style={{
                backgroundColor: 'var(--bg-input)',
                borderColor: 'var(--border-subtle)',
                color: 'var(--text-primary)',
              }}
            />
          </div>

          <div className="flex items-center justify-end gap-3 pt-2">
            <button
              type="button"
              onClick={onClose}
              className="rounded-xl border px-4 py-2.5 text-sm font-semibold transition-colors hover:bg-white/5"
              style={{
                borderColor: 'var(--border-strong)',
                color: 'var(--text-primary)',
              }}
            >
              Cancel
            </button>
            <button
              type="submit"
              className="rounded-xl px-5 py-2.5 text-sm font-bold text-white shadow-lg transition-opacity hover:opacity-95"
              style={{
                background: 'linear-gradient(135deg, #F97316, #EA580C)',
              }}
            >
              {editingPerson ? 'Save changes' : 'Add person'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
