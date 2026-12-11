import { useEffect, useMemo, useState } from 'react';
import { Calendar, Check, MapPin, MessageSquare, Sparkles, Star, User, X, Zap } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { APPROACH_OUTCOMES, type Approach, type ApproachOutcome } from '../types/models';
import { toDateTimeLocalValue, toLocalDateKey } from '../lib/dates';
import { XP_VALUES, hasContactBonus } from '../lib/xp';

interface ApproachModalProps {
  open: boolean;
  editingApproach?: Approach | null;
  preselectedPersonId?: string | null;
  onClose: () => void;
}

export function ApproachModal({
  open,
  editingApproach,
  preselectedPersonId,
  onClose,
}: ApproachModalProps) {
  const { data, todayKey, streakStats, logApproach, updateApproach } = useApp();

  const [selectedPersonId, setSelectedPersonId] = useState<string>('');
  const [personName, setPersonName] = useState<string>('');
  const [dateTimeValue, setDateTimeValue] = useState<string>('');
  const [location, setLocation] = useState<string>('');
  const [starter, setStarter] = useState<string>('');
  const [notes, setNotes] = useState<string>('');
  const [rating, setRating] = useState<number | null>(null);
  const [outcome, setOutcome] = useState<ApproachOutcome>('friendly_conversation');
  const [error, setError] = useState<string>('');

  const activePeople = useMemo(
    () => data.people.filter((p) => !p.archived),
    [data.people]
  );

  useEffect(() => {
    if (!open) return;
    setError('');
    if (editingApproach) {
      setSelectedPersonId(editingApproach.personId || '');
      setPersonName(editingApproach.personName || '');
      setDateTimeValue(toDateTimeLocalValue(editingApproach.timestamp));
      setLocation(editingApproach.location || '');
      setStarter(editingApproach.starter || '');
      setNotes(editingApproach.notes || '');
      setRating(typeof editingApproach.rating === 'number' ? editingApproach.rating : null);
      setOutcome(editingApproach.outcome);
    } else {
      const prePerson = preselectedPersonId
        ? data.people.find((p) => p.id === preselectedPersonId)
        : undefined;
      setSelectedPersonId(prePerson?.id || '');
      setPersonName(prePerson?.name || '');
      setDateTimeValue(toDateTimeLocalValue(new Date().toISOString()));
      setLocation('');
      setStarter('');
      setNotes('');
      setRating(null);
      setOutcome('friendly_conversation');
    }
  }, [open, editingApproach, preselectedPersonId, data.people]);

  const previewXp = useMemo(() => {
    if (editingApproach) return null;
    let total = XP_VALUES.APPROACH;
    if (hasContactBonus(outcome)) total += XP_VALUES.CONTACT_EXCHANGE;
    const pickedDate = dateTimeValue ? toLocalDateKey(new Date(dateTimeValue)) : todayKey;
    const willCompleteToday =
      pickedDate === todayKey &&
      !streakStats.todayQuotaMet &&
      streakStats.todayCount + 1 >= data.settings.dailyQuota;
    if (willCompleteToday) total += XP_VALUES.DAILY_QUOTA;
    return { total, willCompleteToday };
  }, [editingApproach, outcome, dateTimeValue, todayKey, streakStats, data.settings.dailyQuota]);

  if (!open) return null;

  const handlePersonSelectChange = (value: string) => {
    setSelectedPersonId(value);
    if (value) {
      const found = data.people.find((p) => p.id === value);
      if (found) setPersonName(found.name);
    } else {
      setPersonName('');
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const parsedDate = new Date(dateTimeValue);
    if (!dateTimeValue || Number.isNaN(parsedDate.getTime())) {
      setError('Please enter a valid date and time.');
      return;
    }

    const payload = {
      personId: selectedPersonId || undefined,
      personName: personName.trim() || undefined,
      timestamp: parsedDate.toISOString(),
      location: location.trim() || undefined,
      starter: starter.trim() || undefined,
      notes: notes.trim() || undefined,
      rating: rating ?? undefined,
      outcome,
    };

    if (editingApproach) {
      updateApproach(editingApproach.id, payload);
    } else {
      logApproach(payload);
    }
    onClose();
  };

  return (
    <div
      className="fixed inset-0 z-40 flex items-end sm:items-center justify-center bg-black/70 p-0 sm:p-4 backdrop-blur-sm"
      role="dialog"
      aria-modal="true"
      aria-labelledby="approach-modal-title"
    >
      <div
        className="flex max-h-[92vh] w-full sm:max-w-lg flex-col rounded-t-3xl sm:rounded-3xl border shadow-2xl"
        style={{
          backgroundColor: 'var(--bg-card)',
          borderColor: 'var(--border-strong)',
        }}
      >
        {/* Header */}
        <div
          className="flex items-center justify-between border-b px-6 py-4"
          style={{ borderColor: 'var(--border-subtle)' }}
        >
          <div>
            <h2 id="approach-modal-title" className="text-lg font-extrabold tracking-tight">
              {editingApproach ? 'Edit approach' : 'Log an approach'}
            </h2>
            <p className="text-xs" style={{ color: 'var(--text-secondary)' }}>
              Showing up counts—every respectful conversation earns XP.
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close approach logger"
            className="rounded-xl p-2 transition-colors hover:bg-white/10"
            style={{ color: 'var(--text-secondary)' }}
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Form Body */}
        <form onSubmit={handleSubmit} className="overflow-y-auto px-6 py-5 space-y-5">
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

          {/* Person picker or name */}
          <div className="space-y-2.5">
            <label htmlFor="approach-name" className="flex items-center gap-1.5 text-sm font-semibold">
              <User className="h-4 w-4" style={{ color: 'var(--accent-primary)' }} />
              Name or nickname
              <span className="text-xs font-normal" style={{ color: 'var(--text-muted)' }}>
                (optional)
              </span>
            </label>

            {activePeople.length > 0 && !editingApproach && (
              <select
                aria-label="Link to an existing person"
                value={selectedPersonId}
                onChange={(e) => handlePersonSelectChange(e.target.value)}
                className="w-full rounded-xl border px-3.5 py-2.5 text-sm"
                style={{
                  backgroundColor: 'var(--bg-input)',
                  borderColor: 'var(--border-subtle)',
                  color: 'var(--text-primary)',
                }}
              >
                <option value="">New person or leave anonymous</option>
                {activePeople.map((p) => (
                  <option key={p.id} value={p.id}>
                    Existing: {p.name}
                  </option>
                ))}
              </select>
            )}

            <input
              id="approach-name"
              type="text"
              value={personName}
              onChange={(e) => {
                setPersonName(e.target.value);
                if (selectedPersonId) setSelectedPersonId('');
              }}
              placeholder="e.g. Maya, Coffee shop girl, or leave blank"
              maxLength={80}
              className="w-full rounded-xl border px-3.5 py-2.5 text-sm"
              style={{
                backgroundColor: 'var(--bg-input)',
                borderColor: 'var(--border-subtle)',
                color: 'var(--text-primary)',
              }}
            />
          </div>

          {/* Outcome */}
          <div className="space-y-2.5">
            <span className="block text-sm font-semibold">Outcome</span>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
              {APPROACH_OUTCOMES.map((opt) => {
                const active = outcome === opt.value;
                return (
                  <button
                    key={opt.value}
                    type="button"
                    onClick={() => setOutcome(opt.value)}
                    className="flex items-center justify-between gap-2 rounded-xl border px-3.5 py-2.5 text-left text-xs font-semibold transition-colors"
                    style={{
                      backgroundColor: active ? 'var(--accent-soft)' : 'var(--bg-input)',
                      borderColor: active ? 'var(--accent-primary)' : 'var(--border-subtle)',
                      color: active ? 'var(--accent-primary)' : 'var(--text-primary)',
                    }}
                  >
                    <span>{opt.label}</span>
                    {active ? (
                      <Check className="h-4 w-4 shrink-0" />
                    ) : opt.contactBonus ? (
                      <span
                        className="shrink-0 rounded-full px-1.5 py-0.5 text-[10px]"
                        style={{
                          backgroundColor: 'var(--accent-soft)',
                          color: 'var(--accent-amber)',
                        }}
                      >
                        +25 XP
                      </span>
                    ) : null}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Rate her out of 10 (optional) */}
          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <span className="flex items-center gap-1.5 text-sm font-semibold">
                <Star className="h-4 w-4" strokeWidth={1.75} style={{ color: 'var(--accent-gold)' }} />
                rate her out of 10
                <span className="text-xs font-normal" style={{ color: 'var(--text-muted)' }}>
                  (optional)
                </span>
              </span>
              {rating !== null && (
                <button
                  type="button"
                  onClick={() => setRating(null)}
                  className="text-xs font-semibold tabular-nums"
                  style={{ color: 'var(--accent-primary)' }}
                >
                  {rating}/10 · clear
                </button>
              )}
            </div>
            <div className="grid grid-cols-5 gap-1.5">
              {[1, 2, 3, 4, 5, 6, 7, 8, 9, 10].map((num) => {
                const active = rating === num;
                return (
                  <button
                    key={num}
                    type="button"
                    onClick={() => setRating(active ? null : num)}
                    className="rounded-lg border py-2 text-xs font-semibold tabular-nums transition-colors"
                    style={{
                      backgroundColor: active ? 'var(--accent-primary)' : 'var(--bg-input)',
                      borderColor: active ? 'var(--accent-primary)' : 'var(--border-subtle)',
                      color: active ? '#ffffff' : 'var(--text-primary)',
                    }}
                  >
                    {num}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Date & Time */}
          <div className="space-y-2">
            <label htmlFor="approach-datetime" className="flex items-center gap-1.5 text-sm font-semibold">
              <Calendar className="h-4 w-4" style={{ color: 'var(--accent-amber)' }} />
              Date and time
            </label>
            <input
              id="approach-datetime"
              type="datetime-local"
              value={dateTimeValue}
              onChange={(e) => setDateTimeValue(e.target.value)}
              required
              className="w-full rounded-xl border px-3.5 py-2.5 text-sm"
              style={{
                backgroundColor: 'var(--bg-input)',
                borderColor: 'var(--border-subtle)',
                color: 'var(--text-primary)',
              }}
            />
          </div>

          {/* Location */}
          <div className="space-y-2">
            <label htmlFor="approach-location" className="flex items-center gap-1.5 text-sm font-semibold">
              <MapPin className="h-4 w-4" style={{ color: 'var(--text-secondary)' }} />
              Location or context
              <span className="text-xs font-normal" style={{ color: 'var(--text-muted)' }}>
                (optional)
              </span>
            </label>
            <input
              id="approach-location"
              type="text"
              value={location}
              onChange={(e) => setLocation(e.target.value)}
              placeholder="e.g. Campus bookstore, coffee shop, art gallery"
              maxLength={120}
              className="w-full rounded-xl border px-3.5 py-2.5 text-sm"
              style={{
                backgroundColor: 'var(--bg-input)',
                borderColor: 'var(--border-subtle)',
                color: 'var(--text-primary)',
              }}
            />
          </div>

          {/* Conversation starter */}
          <div className="space-y-2">
            <label htmlFor="approach-starter" className="flex items-center gap-1.5 text-sm font-semibold">
              <Sparkles className="h-4 w-4" style={{ color: 'var(--text-secondary)' }} />
              Conversation starter
              <span className="text-xs font-normal" style={{ color: 'var(--text-muted)' }}>
                (optional)
              </span>
            </label>
            <input
              id="approach-starter"
              type="text"
              value={starter}
              onChange={(e) => setStarter(e.target.value)}
              placeholder="e.g. Asked about the book she was reading"
              maxLength={180}
              className="w-full rounded-xl border px-3.5 py-2.5 text-sm"
              style={{
                backgroundColor: 'var(--bg-input)',
                borderColor: 'var(--border-subtle)',
                color: 'var(--text-primary)',
              }}
            />
          </div>

          {/* Brief notes */}
          <div className="space-y-2">
            <label htmlFor="approach-notes" className="flex items-center gap-1.5 text-sm font-semibold">
              <MessageSquare className="h-4 w-4" style={{ color: 'var(--text-secondary)' }} />
              Brief notes
              <span className="text-xs font-normal" style={{ color: 'var(--text-muted)' }}>
                (optional)
              </span>
            </label>
            <textarea
              id="approach-notes"
              rows={3}
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder="How did it feel? Anything you want to remember?"
              maxLength={500}
              className="w-full resize-none rounded-xl border px-3.5 py-2.5 text-sm"
              style={{
                backgroundColor: 'var(--bg-input)',
                borderColor: 'var(--border-subtle)',
                color: 'var(--text-primary)',
              }}
            />
          </div>

          {/* XP Preview */}
          {previewXp && (
            <div
              className="flex items-center justify-between rounded-2xl border px-4 py-3 text-xs"
              style={{
                backgroundColor: 'var(--accent-soft)',
                borderColor: 'var(--accent-ring)',
              }}
            >
              <span className="font-medium" style={{ color: 'var(--text-primary)' }}>
                {previewXp.willCompleteToday
                  ? 'Completes today’s mission & extends streak'
                  : 'Respectful approach logged'}
              </span>
              <span className="inline-flex items-center gap-1 font-bold" style={{ color: 'var(--accent-primary)' }}>
                <Zap className="h-3.5 w-3.5" />+{previewXp.total} XP
              </span>
            </div>
          )}

          {/* Actions */}
          <div className="flex items-center justify-end gap-3 pt-1">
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
              className="rounded-xl px-5 py-2.5 text-sm font-semibold text-white transition-opacity hover:opacity-95"
              style={{ backgroundColor: 'var(--accent-primary)' }}
            >
              {editingApproach ? 'save changes' : 'save approach'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
