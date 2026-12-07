import { useMemo } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { Award, Crown, Flame, Sparkles, Zap } from 'lucide-react';
import type { CelebrationPayload } from '../types/models';

interface FireStreakCelebrationProps {
  payload: CelebrationPayload | null;
  animationsEnabled: boolean;
  onContinue: () => void;
}

interface MilestoneStyle {
  badge: string;
  headline: string;
  subline: string;
  particleCount: number;
  ringColor: string;
  outerGrad: [string, string, string];
  isGrand: boolean;
}

function getMilestoneStyle(payload: CelebrationPayload): MilestoneStyle {
  const { streak, quota, milestone } = payload;
  const baseSubline = `${quota} ${quota === 1 ? 'APPROACH' : 'APPROACHES'}. YOU SHOWED UP.`;

  if (milestone === 100) {
    return {
      badge: '100-DAY LEGENDARY MILESTONE',
      headline: 'UNSTOPPABLE MOMENTUM',
      subline: baseSubline,
      particleCount: 38,
      ringColor: 'rgba(251, 191, 36, 0.55)',
      outerGrad: ['#FEF08A', '#F59E0B', '#DC2626'],
      isGrand: true,
    };
  }
  if (milestone === 30) {
    return {
      badge: '30-DAY MASTER MILESTONE',
      headline: 'A FULL MONTH OF COURAGE',
      subline: baseSubline,
      particleCount: 32,
      ringColor: 'rgba(251, 191, 36, 0.45)',
      outerGrad: ['#FDE047', '#F97316', '#DC2626'],
      isGrand: true,
    };
  }
  if (milestone === 14) {
    return {
      badge: '14-DAY STREAK MILESTONE',
      headline: 'TWO WEEKS STRONG',
      subline: baseSubline,
      particleCount: 24,
      ringColor: 'rgba(249, 115, 22, 0.4)',
      outerGrad: ['#FDE047', '#F97316', '#EA580C'],
      isGrand: false,
    };
  }
  if (milestone === 7) {
    return {
      badge: '7-DAY STREAK MILESTONE',
      headline: 'ONE FULL WEEK LOCKED IN',
      subline: baseSubline,
      particleCount: 28,
      ringColor: 'rgba(251, 191, 36, 0.42)',
      outerGrad: ['#FEF08A', '#F97316', '#EA580C'],
      isGrand: true,
    };
  }
  if (milestone === 3) {
    return {
      badge: '3-DAY STREAK IGNITED',
      headline: 'DAILY MISSION COMPLETE',
      subline: baseSubline,
      particleCount: 22,
      ringColor: 'rgba(249, 115, 22, 0.35)',
      outerGrad: ['#FDE047', '#F97316', '#EA580C'],
      isGrand: false,
    };
  }

  return {
    badge: streak > 1 ? `${streak}-DAY STREAK ACTIVE` : 'DAILY MISSION COMPLETE',
    headline: 'DAILY MISSION COMPLETE',
    subline: baseSubline,
    particleCount: 18,
    ringColor: 'rgba(249, 115, 22, 0.3)',
    outerGrad: ['#FDE047', '#F97316', '#EA580C'],
    isGrand: false,
  };
}

export function FireStreakCelebration({
  payload,
  animationsEnabled,
  onContinue,
}: FireStreakCelebrationProps) {
  const style = payload ? getMilestoneStyle(payload) : null;

  const embers = useMemo(() => {
    const count = style?.particleCount ?? 18;
    return Array.from({ length: count }, (_, i) => ({
      id: i,
      left: `${6 + ((i * 37) % 88)}%`,
      size: 4 + ((i * 7) % 8),
      delay: `${((i * 0.23) % 2.1).toFixed(2)}s`,
      duration: `${(2.1 + ((i * 0.31) % 1.8)).toFixed(2)}s`,
      drift: `${((i % 2 === 0 ? 1 : -1) * (10 + ((i * 11) % 34))).toFixed(0)}px`,
      color: i % 3 === 0 ? '#FDE047' : i % 3 === 1 ? '#F97316' : '#F59E0B',
    }));
  }, [style?.particleCount]);

  return (
    <AnimatePresence>
      {payload && style && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: animationsEnabled ? 0.3 : 0.1 }}
          className="fixed inset-0 z-50 flex items-center justify-center overflow-hidden p-5"
          style={{ backgroundColor: 'rgba(10, 11, 14, 0.92)' }}
          role="dialog"
          aria-modal="true"
          aria-label="Daily mission complete celebration"
        >
          {/* Ambient radial glow */}
          <motion.div
            initial={animationsEnabled ? { opacity: 0, scale: 0.7 } : { opacity: 1, scale: 1 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.7, ease: [0.22, 1, 0.36, 1] }}
            className="pointer-events-none absolute inset-0"
            style={{
              background: style.isGrand
                ? 'radial-gradient(circle at 50% 48%, rgba(251,191,36,0.28) 0%, rgba(249,115,22,0.16) 35%, rgba(16,17,20,0) 70%)'
                : 'radial-gradient(circle at 50% 50%, rgba(249,115,22,0.26) 0%, rgba(245,158,11,0.1) 38%, rgba(16,17,20,0) 70%)',
            }}
          />

          {/* Rising fire particles */}
          {animationsEnabled && (
            <div className="pointer-events-none absolute inset-0 overflow-hidden" aria-hidden="true">
              {embers.map((e) => (
                <span
                  key={e.id}
                  className="ember-particle absolute bottom-[-16px] rounded-full"
                  style={
                    {
                      left: e.left,
                      width: `${e.size}px`,
                      height: `${e.size}px`,
                      backgroundColor: e.color,
                      boxShadow: `0 0 ${e.size * 2.5}px ${e.color}`,
                      '--ember-delay': e.delay,
                      '--ember-duration': e.duration,
                      '--ember-drift': e.drift,
                    } as React.CSSProperties
                  }
                />
              ))}
            </div>
          )}

          {/* Main center stage */}
          <div className="relative z-10 flex w-full max-w-md flex-col items-center text-center text-white">
            {/* Milestone badge */}
            {payload.milestone && (
              <motion.div
                initial={animationsEnabled ? { opacity: 0, y: -14 } : false}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.25, duration: 0.45 }}
                className="mb-5 inline-flex items-center gap-2 rounded-full border px-4 py-1.5 text-xs font-bold tracking-wider"
                style={{
                  borderColor: style.ringColor,
                  backgroundColor: 'rgba(249, 115, 22, 0.16)',
                  color: '#FDE047',
                }}
              >
                {payload.milestone >= 30 ? (
                  <Crown className="h-4 w-4" />
                ) : payload.milestone === 7 ? (
                  <Award className="h-4 w-4" />
                ) : (
                  <Sparkles className="h-4 w-4" />
                )}
                {style.badge}
              </motion.div>
            )}

            {/* Rising Flame Emblem + Center Streak Number */}
            <motion.div
              initial={animationsEnabled ? { y: 120, scale: 0.45, opacity: 0 } : false}
              animate={{ y: 0, scale: 1, opacity: 1 }}
              transition={{
                type: 'spring',
                stiffness: 150,
                damping: 16,
                mass: 0.9,
              }}
              className="relative flex h-56 w-56 items-center justify-center"
            >
              {/* Expanding energy ring for grand milestones */}
              {style.isGrand && animationsEnabled && (
                <motion.div
                  initial={{ scale: 0.65, opacity: 0.8 }}
                  animate={{ scale: 1.35, opacity: 0 }}
                  transition={{ duration: 1.8, repeat: Infinity, ease: 'easeOut' }}
                  className="pointer-events-none absolute inset-4 rounded-full border-2"
                  style={{ borderColor: style.ringColor }}
                />
              )}

              {/* Layered SVG Flame */}
              <svg
                viewBox="0 0 200 220"
                className={`h-52 w-52 ${animationsEnabled ? 'flame-pulse' : ''}`}
                aria-hidden="true"
              >
                <defs>
                  <linearGradient id="celebrateOuter" x1="100" y1="12" x2="100" y2="206" gradientUnits="userSpaceOnUse">
                    <stop offset="0%" stopColor={style.outerGrad[0]} />
                    <stop offset="48%" stopColor={style.outerGrad[1]} />
                    <stop offset="100%" stopColor={style.outerGrad[2]} />
                  </linearGradient>
                  <linearGradient id="celebrateInner" x1="100" y1="74" x2="100" y2="196" gradientUnits="userSpaceOnUse">
                    <stop offset="0%" stopColor="#FEF9C3" />
                    <stop offset="55%" stopColor="#FBBF24" />
                    <stop offset="100%" stopColor="#F97316" />
                  </linearGradient>
                </defs>
                <path
                  className={animationsEnabled ? 'flame-big-outer' : ''}
                  d="M104 14C104 14 156 62 156 118C156 158 131 192 100 206C69 192 44 158 44 118C44 92 55 70 70 54C70 74 80 86 80 86C80 54 104 14 104 14Z"
                  fill="url(#celebrateOuter)"
                />
                <path
                  className={animationsEnabled ? 'flame-big-inner' : ''}
                  d="M100 80C100 80 128 106 128 138C128 162 116 182 100 192C84 182 72 162 72 138C72 114 84 96 100 80Z"
                  fill="url(#celebrateInner)"
                />
              </svg>

              {/* Center Streak Number */}
              <motion.div
                initial={animationsEnabled ? { scale: 0.4, opacity: 0 } : false}
                animate={{ scale: 1, opacity: 1 }}
                transition={{ delay: 0.35, type: 'spring', stiffness: 220, damping: 16 }}
                className="absolute inset-0 flex flex-col items-center justify-center pt-10"
              >
                <span
                  className="font-display text-6xl font-extrabold leading-none tracking-tight text-white"
                  style={{ textShadow: '0 4px 20px rgba(0, 0, 0, 0.55)' }}
                >
                  {payload.streak}
                </span>
                <span
                  className="mt-1 text-xs font-bold tracking-widest uppercase text-amber-100"
                  style={{ textShadow: '0 2px 10px rgba(0, 0, 0, 0.6)' }}
                >
                  {payload.streak === 1 ? 'Day Streak' : 'Day Streak'}
                </span>
              </motion.div>
            </motion.div>

            {/* Copy Sequence */}
            <motion.div
              initial={animationsEnabled ? { opacity: 0, y: 18 } : false}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.45, duration: 0.45 }}
              className="mt-3 space-y-2.5"
            >
              <h2 className="font-display text-2xl sm:text-3xl font-extrabold tracking-tight text-white">
                {style.headline}
              </h2>
              <p className="text-sm sm:text-base font-semibold tracking-wide text-zinc-300">
                {style.subline}
              </p>
              <div className="pt-2 flex items-center justify-center gap-3">
                <span className="inline-flex items-center gap-1.5 rounded-full bg-orange-500/20 border border-orange-400/35 px-4 py-1.5 text-sm font-bold text-amber-300">
                  <Zap className="h-4 w-4 text-amber-300" />
                  +{payload.xpEarned} XP
                </span>
                <span className="inline-flex items-center gap-1.5 rounded-full bg-white/10 border border-white/15 px-3.5 py-1.5 text-xs font-semibold text-zinc-200">
                  <Flame className="h-3.5 w-3.5 text-orange-400" />
                  Streak extended
                </span>
              </div>
            </motion.div>

            {/* Continue CTA */}
            <motion.button
              type="button"
              onClick={onContinue}
              initial={animationsEnabled ? { opacity: 0, y: 14 } : false}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.62, duration: 0.35 }}
              className="mt-8 w-full max-w-xs rounded-2xl px-8 py-4 text-sm font-extrabold tracking-wider text-white shadow-xl transition-transform hover:scale-[1.02] active:scale-[0.98]"
              style={{
                background: 'linear-gradient(135deg, #F97316, #F59E0B)',
                boxShadow: '0 12px 32px rgba(249, 115, 22, 0.45)',
              }}
            >
              CONTINUE
            </motion.button>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
