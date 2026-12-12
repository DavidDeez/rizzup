import { useState } from 'react';
import { Check, Copy, Download, Flame, Share2, X } from 'lucide-react';
import { useApp } from '../context/AppContext';

interface ShareProgressModalProps {
  open: boolean;
  userName: string;
  onClose: () => void;
}

function drawRoundedRect(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  r: number
) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.lineTo(x + w - r, y);
  ctx.quadraticCurveTo(x + w, y, x + w, y + r);
  ctx.lineTo(x + w, y + h - r);
  ctx.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
  ctx.lineTo(x + r, y + h);
  ctx.quadraticCurveTo(x, y + h, x, y + h - r);
  ctx.lineTo(x, y + r);
  ctx.quadraticCurveTo(x, y, x + r, y);
  ctx.closePath();
}

function renderProgressCardCanvas(params: {
  userName: string;
  currentStreak: number;
  longestStreak: number;
  todayCount: number;
  quota: number;
  totalApproaches: number;
  level: number;
  levelTitle: string;
  totalXp: number;
  completionRate: number;
}): HTMLCanvasElement {
  const canvas = document.createElement('canvas');
  canvas.width = 1080;
  canvas.height = 1350;
  const ctx = canvas.getContext('2d')!;

  // Background
  ctx.fillStyle = '#101114';
  ctx.fillRect(0, 0, 1080, 1350);

  // Subtle top ember glow
  const glow = ctx.createRadialGradient(540, 260, 40, 540, 260, 520);
  glow.addColorStop(0, 'rgba(249, 115, 22, 0.22)');
  glow.addColorStop(1, 'rgba(16, 17, 20, 0)');
  ctx.fillStyle = glow;
  ctx.fillRect(0, 0, 1080, 900);

  // Outer card frame
  drawRoundedRect(ctx, 64, 64, 952, 1222, 44);
  ctx.fillStyle = '#18191f';
  ctx.fill();
  ctx.lineWidth = 2;
  ctx.strokeStyle = 'rgba(255, 255, 255, 0.09)';
  ctx.stroke();

  // Brand header
  ctx.fillStyle = '#f97316';
  ctx.font = '700 44px system-ui, -apple-system, sans-serif';
  ctx.textAlign = 'left';
  ctx.fillText('RIZZUP', 124, 158);

  ctx.fillStyle = '#71717a';
  ctx.font = '500 28px system-ui, -apple-system, sans-serif';
  ctx.textAlign = 'right';
  ctx.fillText(new Date().toLocaleDateString(undefined, { month: 'short', day: 'numeric', year: 'numeric' }), 956, 154);

  // User name & level
  const displayName = params.userName && params.userName !== 'Guest' ? params.userName : 'My Progress';
  ctx.fillStyle = '#f4f4f5';
  ctx.font = '700 54px system-ui, -apple-system, sans-serif';
  ctx.textAlign = 'left';
  ctx.fillText(displayName, 124, 248);

  ctx.fillStyle = '#a1a1aa';
  ctx.font = '500 30px system-ui, -apple-system, sans-serif';
  ctx.fillText(`Level ${params.level} · ${params.levelTitle} · ${params.totalXp.toLocaleString()} XP`, 124, 298);

  // Big Streak Hero Box
  drawRoundedRect(ctx, 124, 356, 832, 330, 32);
  ctx.fillStyle = '#121318';
  ctx.fill();
  ctx.lineWidth = 2;
  ctx.strokeStyle = 'rgba(249, 115, 22, 0.35)';
  ctx.stroke();

  ctx.fillStyle = '#f97316';
  ctx.font = '700 154px system-ui, -apple-system, sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText(`${params.currentStreak}`, 540, 520);

  ctx.fillStyle = '#f4f4f5';
  ctx.font = '600 36px system-ui, -apple-system, sans-serif';
  ctx.fillText(params.currentStreak === 1 ? 'DAY STREAK' : 'DAY STREAK', 540, 586);

  ctx.fillStyle = '#a1a1aa';
  ctx.font = '500 28px system-ui, -apple-system, sans-serif';
  ctx.fillText(`Today: ${params.todayCount} / ${params.quota} approaches`, 540, 642);

  // 2x2 Stats Grid
  const stats = [
    { label: 'TOTAL APPROACHES', value: String(params.totalApproaches) },
    { label: 'LONGEST STREAK', value: `${params.longestStreak}d` },
    { label: 'COMPLETION RATE', value: `${params.completionRate}%` },
    { label: 'TOTAL XP', value: params.totalXp.toLocaleString() },
  ];

  stats.forEach((st, idx) => {
    const col = idx % 2;
    const row = Math.floor(idx / 2);
    const x = 124 + col * 432;
    const y = 724 + row * 212;

    drawRoundedRect(ctx, x, y, 400, 184, 26);
    ctx.fillStyle = '#121318';
    ctx.fill();
    ctx.lineWidth = 1.5;
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.08)';
    ctx.stroke();

    ctx.fillStyle = '#a1a1aa';
    ctx.font = '600 22px system-ui, -apple-system, sans-serif';
    ctx.textAlign = 'left';
    ctx.fillText(st.label, x + 32, y + 62);

    ctx.fillStyle = '#f4f4f5';
    ctx.font = '700 62px system-ui, -apple-system, sans-serif';
    ctx.fillText(st.value, x + 32, y + 142);
  });

  // Footer
  ctx.fillStyle = '#71717a';
  ctx.font = '500 26px system-ui, -apple-system, sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('Stop overthinking. Start connecting.', 540, 1218);

  return canvas;
}

export function ShareProgressModal({ open, userName, onClose }: ShareProgressModalProps) {
  const { data, streakStats, xpStats } = useApp();
  const [copied, setCopied] = useState(false);
  const [statusMsg, setStatusMsg] = useState('');

  if (!open) return null;

  const cardParams = {
    userName,
    currentStreak: streakStats.currentStreak,
    longestStreak: streakStats.longestStreak,
    todayCount: streakStats.todayCount,
    quota: data.settings.dailyQuota,
    totalApproaches: data.approaches.length,
    level: xpStats.level,
    levelTitle: xpStats.levelTitle,
    totalXp: xpStats.totalXp,
    completionRate: streakStats.dailyCompletionRate,
  };

  const summaryText = [
    `RIZZUP Progress (${userName && userName !== 'Guest' ? userName : 'Me'})`,
    `Streak: ${streakStats.currentStreak}d (Best: ${streakStats.longestStreak}d)`,
    `Today: ${streakStats.todayCount}/${data.settings.dailyQuota} approaches`,
    `Total: ${data.approaches.length} approaches | Level ${xpStats.level} (${xpStats.totalXp} XP)`,
  ].join('\n');

  const handleDownloadPng = () => {
    const canvas = renderProgressCardCanvas(cardParams);
    const link = document.createElement('a');
    link.download = `rizzup-progress-${new Date().toISOString().slice(0, 10)}.png`;
    link.href = canvas.toDataURL('image/png');
    link.click();
    setStatusMsg('Progress card saved as PNG');
  };

  const handleNativeShare = async () => {
    setStatusMsg('');
    const canvas = renderProgressCardCanvas(cardParams);

    if (typeof navigator !== 'undefined' && typeof navigator.share === 'function') {
      try {
        const blob = await new Promise<Blob | null>((resolve) =>
          canvas.toBlob((b) => resolve(b), 'image/png')
        );
        if (blob) {
          const file = new File([blob], 'rizzup-progress.png', { type: 'image/png' });
          if (navigator.canShare && navigator.canShare({ files: [file] })) {
            await navigator.share({
              title: 'My RIZZUP Progress',
              text: summaryText,
              files: [file],
            });
            return;
          }
        }
        await navigator.share({ title: 'My RIZZUP Progress', text: summaryText });
        return;
      } catch {
        // User cancelled or share unavailable — fall through to download
      }
    }
    handleDownloadPng();
  };

  const handleCopyText = async () => {
    try {
      await navigator.clipboard.writeText(summaryText);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2000);
    } catch {
      setStatusMsg('Could not copy text');
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/75 p-0 sm:p-4 backdrop-blur-sm"
      role="dialog"
      aria-modal="true"
      aria-labelledby="share-card-title"
    >
      <div
        className="flex max-h-[92vh] w-full sm:max-w-md flex-col rounded-t-3xl sm:rounded-2xl border shadow-2xl"
        style={{
          backgroundColor: 'var(--bg-card)',
          borderColor: 'var(--border-strong)',
        }}
      >
        {/* Header */}
        <div
          className="flex items-center justify-between border-b px-5 py-4"
          style={{ borderColor: 'var(--border-subtle)' }}
        >
          <div>
            <h2 id="share-card-title" className="text-base font-semibold">
              share progress card
            </h2>
            <p className="text-xs" style={{ color: 'var(--text-muted)' }}>
              only stats are shared, never private notes
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close"
            className="rounded-lg p-1.5 transition-colors hover:bg-white/5"
            style={{ color: 'var(--text-secondary)' }}
          >
            <X className="h-5 w-5" strokeWidth={1.75} />
          </button>
        </div>

        <div className="overflow-y-auto p-5 space-y-4">
          {/* Live Card Preview */}
          <div
            className="rounded-2xl border p-5 space-y-4"
            style={{
              backgroundColor: '#121318',
              borderColor: 'rgba(249, 115, 22, 0.35)',
              color: '#f4f4f5',
            }}
          >
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-1.5 text-sm font-semibold" style={{ color: '#f97316' }}>
                <Flame className="h-4 w-4" strokeWidth={1.75} />
                rizzup
              </div>
              <span className="text-[11px] tabular-nums" style={{ color: '#71717a' }}>
                lvl {xpStats.level} · {xpStats.totalXp} xp
              </span>
            </div>

            <div className="text-center py-2">
              <div className="font-display text-5xl font-semibold tabular-nums" style={{ color: '#f97316' }}>
                {streakStats.currentStreak}
              </div>
              <div className="mt-1 text-xs font-semibold">day streak</div>
              <div className="mt-0.5 text-[11px] tabular-nums" style={{ color: '#a1a1aa' }}>
                today: {streakStats.todayCount}/{data.settings.dailyQuota} approaches
              </div>
            </div>

            <div className="grid grid-cols-3 gap-2 pt-1">
              <div className="rounded-xl border px-2.5 py-2 text-center" style={{ borderColor: 'rgba(255,255,255,0.08)', backgroundColor: '#18191f' }}>
                <div className="text-sm font-semibold tabular-nums">{data.approaches.length}</div>
                <div className="text-[10px]" style={{ color: '#71717a' }}>total</div>
              </div>
              <div className="rounded-xl border px-2.5 py-2 text-center" style={{ borderColor: 'rgba(255,255,255,0.08)', backgroundColor: '#18191f' }}>
                <div className="text-sm font-semibold tabular-nums">{streakStats.longestStreak}d</div>
                <div className="text-[10px]" style={{ color: '#71717a' }}>best</div>
              </div>
              <div className="rounded-xl border px-2.5 py-2 text-center" style={{ borderColor: 'rgba(255,255,255,0.08)', backgroundColor: '#18191f' }}>
                <div className="text-sm font-semibold tabular-nums">{streakStats.dailyCompletionRate}%</div>
                <div className="text-[10px]" style={{ color: '#71717a' }}>rate</div>
              </div>
            </div>
          </div>

          {statusMsg && (
            <p className="text-center text-xs font-medium" style={{ color: 'var(--success)' }}>
              {statusMsg}
            </p>
          )}

          {/* Export / Share Actions */}
          <div className="space-y-2">
            <button
              type="button"
              onClick={handleNativeShare}
              className="flex w-full items-center justify-center gap-2 rounded-xl py-3 text-sm font-semibold text-white transition-opacity hover:opacity-95"
              style={{ backgroundColor: 'var(--accent-primary)' }}
            >
              <Share2 className="h-4 w-4" strokeWidth={1.75} />
              share card
            </button>

            <div className="grid grid-cols-2 gap-2">
              <button
                type="button"
                onClick={handleDownloadPng}
                className="flex items-center justify-center gap-1.5 rounded-xl border py-2.5 text-xs font-semibold transition-colors hover:bg-white/5"
                style={{ borderColor: 'var(--border-strong)' }}
              >
                <Download className="h-4 w-4" strokeWidth={1.75} />
                save png
              </button>
              <button
                type="button"
                onClick={handleCopyText}
                className="flex items-center justify-center gap-1.5 rounded-xl border py-2.5 text-xs font-semibold transition-colors hover:bg-white/5"
                style={{ borderColor: 'var(--border-strong)' }}
              >
                {copied ? (
                  <>
                    <Check className="h-4 w-4" strokeWidth={1.75} style={{ color: 'var(--success)' }} />
                    copied
                  </>
                ) : (
                  <>
                    <Copy className="h-4 w-4" strokeWidth={1.75} />
                    copy text
                  </>
                )}
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
