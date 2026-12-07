import { Bell, X } from 'lucide-react';

interface NotificationPromptModalProps {
  open: boolean;
  onAllow: () => void;
  onDismiss: () => void;
}

export function NotificationPromptModal({
  open,
  onAllow,
  onDismiss,
}: NotificationPromptModalProps) {
  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4 backdrop-blur-sm"
      role="dialog"
      aria-modal="true"
      aria-labelledby="notif-prompt-title"
    >
      <div
        className="w-full max-w-sm rounded-2xl border p-5 space-y-4 shadow-2xl"
        style={{
          backgroundColor: 'var(--bg-card)',
          borderColor: 'var(--border-strong)',
        }}
      >
        <div className="flex items-start justify-between gap-3">
          <div className="flex items-center gap-3">
            <div
              className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border"
              style={{
                backgroundColor: 'var(--accent-soft)',
                borderColor: 'var(--accent-ring)',
                color: 'var(--accent-primary)',
              }}
            >
              <Bell className="h-5 w-5" strokeWidth={1.75} />
            </div>
            <div>
              <h2 id="notif-prompt-title" className="text-base font-semibold">
                allow notifications
              </h2>
              <p className="text-xs" style={{ color: 'var(--text-muted)' }}>
                every 4 hours from 8am to 11pm
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onDismiss}
            aria-label="Close"
            className="rounded-lg p-1.5 transition-colors hover:bg-white/5"
            style={{ color: 'var(--text-secondary)' }}
          >
            <X className="h-4 w-4" strokeWidth={1.75} />
          </button>
        </div>

        <p className="text-xs leading-relaxed" style={{ color: 'var(--text-secondary)' }}>
          Get a quick nudge every 4 hours between 8:00 AM and 11:00 PM if you still have approaches left for the day.
        </p>

        <div className="flex items-center gap-2 pt-1">
          <button
            type="button"
            onClick={onDismiss}
            className="flex-1 rounded-xl border py-2.5 text-xs font-semibold transition-colors hover:bg-white/5"
            style={{ borderColor: 'var(--border-strong)', color: 'var(--text-secondary)' }}
          >
            not now
          </button>
          <button
            type="button"
            onClick={onAllow}
            className="flex-1 rounded-xl py-2.5 text-xs font-semibold text-white transition-colors hover:opacity-95"
            style={{ backgroundColor: 'var(--accent-primary)' }}
          >
            allow
          </button>
        </div>
      </div>
    </div>
  );
}
