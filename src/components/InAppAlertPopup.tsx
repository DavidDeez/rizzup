import { useEffect } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { Bell, X } from 'lucide-react';

export interface InAppAlert {
  id: number;
  title: string;
  body: string;
}

interface InAppAlertPopupProps {
  alert: InAppAlert | null;
  onDismiss: () => void;
  onAction: () => void;
}

export function InAppAlertPopup({ alert, onDismiss, onAction }: InAppAlertPopupProps) {
  useEffect(() => {
    if (!alert) return;
    const t = window.setTimeout(onDismiss, 6500);
    return () => window.clearTimeout(t);
  }, [alert, onDismiss]);

  return (
    <AnimatePresence>
      {alert && (
        <motion.div
          key={alert.id}
          initial={{ opacity: 0, y: -36, scale: 0.96 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          exit={{ opacity: 0, y: -28, scale: 0.96 }}
          transition={{ duration: 0.28, ease: [0.22, 1, 0.36, 1] }}
          className="fixed top-3 left-1/2 -translate-x-1/2 z-[60] w-[calc(100%-24px)] max-w-sm"
          role="alert"
        >
          <div
            className="rounded-2xl border p-4 shadow-2xl space-y-3"
            style={{
              backgroundColor: 'var(--bg-card)',
              borderColor: 'var(--accent-ring)',
            }}
          >
            <div className="flex items-start justify-between gap-3">
              <div className="flex items-start gap-2.5 min-w-0">
                <div
                  className="mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-xl"
                  style={{
                    backgroundColor: 'var(--accent-soft)',
                    color: 'var(--accent-primary)',
                  }}
                >
                  <Bell className="h-4 w-4" strokeWidth={1.75} />
                </div>
                <div className="min-w-0">
                  <div className="text-xs font-semibold">{alert.title}</div>
                  <p className="mt-0.5 text-xs leading-snug" style={{ color: 'var(--text-secondary)' }}>
                    {alert.body}
                  </p>
                </div>
              </div>

              <button
                type="button"
                onClick={onDismiss}
                aria-label="Dismiss popup"
                className="rounded-lg p-1 transition-colors hover:bg-white/5"
                style={{ color: 'var(--text-muted)' }}
              >
                <X className="h-4 w-4" strokeWidth={1.75} />
              </button>
            </div>

            <div className="flex items-center justify-end gap-2">
              <button
                type="button"
                onClick={onDismiss}
                className="rounded-lg px-3 py-1.5 text-xs font-medium transition-colors hover:bg-white/5"
                style={{ color: 'var(--text-secondary)' }}
              >
                later
              </button>
              <button
                type="button"
                onClick={() => {
                  onDismiss();
                  onAction();
                }}
                className="rounded-lg px-3.5 py-1.5 text-xs font-semibold text-white transition-opacity hover:opacity-95"
                style={{ backgroundColor: 'var(--accent-primary)' }}
              >
                go now
              </button>
            </div>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
