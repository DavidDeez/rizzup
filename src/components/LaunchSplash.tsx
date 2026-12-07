import { useEffect } from 'react';
import { AnimatePresence, MotionConfig, motion } from 'framer-motion';

interface LaunchSplashProps {
  visible: boolean;
  onDone: () => void;
}

const EMBERS = [
  { left: '34%', delay: 0, dur: 1.5, drift: -18, size: 6, color: '#FEF08A' },
  { left: '46%', delay: 0.25, dur: 1.3, drift: 8, size: 7, color: '#FDE047' },
  { left: '54%', delay: 0.5, dur: 1.6, drift: -10, size: 5, color: '#FB923C' },
  { left: '64%', delay: 0.15, dur: 1.45, drift: 20, size: 6, color: '#F97316' },
  { left: '40%', delay: 0.75, dur: 1.35, drift: -14, size: 5, color: '#FBBF24' },
  { left: '58%', delay: 0.9, dur: 1.5, drift: 14, size: 5, color: '#FEF08A' },
  { left: '49%', delay: 1.1, dur: 1.25, drift: -6, size: 6, color: '#F97316' },
  { left: '30%', delay: 0.6, dur: 1.7, drift: -22, size: 4, color: '#FBBF24' },
  { left: '68%', delay: 0.8, dur: 1.65, drift: 22, size: 4, color: '#FB923C' },
];

export function LaunchSplash({ visible, onDone }: LaunchSplashProps) {
  useEffect(() => {
    if (!visible) return;
    const timer = window.setTimeout(onDone, 2400);
    return () => window.clearTimeout(timer);
  }, [visible, onDone]);

  return (
    <MotionConfig reducedMotion="never">
      <AnimatePresence>
        {visible && (
          <motion.div
            initial={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.45, ease: 'easeOut' }}
            onClick={onDone}
            className="fixed inset-0 z-50 flex flex-col items-center justify-between px-6 py-12 select-none cursor-pointer"
            style={{ backgroundColor: '#101114' }}
            aria-label="RIZZUP launch screen"
          >
            <div />

            {/* Centerpiece Big Dancing Fire */}
            <div className="relative flex flex-col items-center">
              <div className="relative flex h-52 w-52 items-center justify-center overflow-visible">
                {/* Pulsing ambient heat halo */}
                <motion.div
                  className="pointer-events-none absolute inset-[-28%] rounded-full"
                  animate={{
                    scale: [0.9, 1.18, 0.96, 1.14, 0.9],
                    opacity: [0.55, 1, 0.72, 0.95, 0.55],
                  }}
                  transition={{ duration: 1.4, repeat: Infinity, ease: 'easeInOut' }}
                  style={{
                    background:
                      'radial-gradient(circle, rgba(249, 115, 22, 0.5) 0%, rgba(251, 191, 36, 0.2) 40%, rgba(16, 17, 20, 0) 72%)',
                  }}
                />

                {/* Rising embers */}
                {EMBERS.map((e, i) => (
                  <motion.span
                    key={i}
                    className="pointer-events-none absolute rounded-full"
                    style={{
                      left: e.left,
                      bottom: '28%',
                      width: `${e.size}px`,
                      height: `${e.size}px`,
                      backgroundColor: e.color,
                      boxShadow: `0 0 10px ${e.color}`,
                    }}
                    animate={{
                      y: [0, -135],
                      x: [0, e.drift],
                      opacity: [0, 1, 0.85, 0],
                      scale: [0.7, 1.1, 0.2],
                    }}
                    transition={{
                      duration: e.dur,
                      delay: e.delay,
                      repeat: Infinity,
                      ease: 'easeOut',
                    }}
                  />
                ))}

                {/* Outer flame dancing */}
                <motion.svg
                  viewBox="0 0 128 140"
                  className="absolute inset-0 h-full w-full overflow-visible"
                  style={{ transformOrigin: '50% 92%' }}
                  animate={{
                    scaleX: [1, 1.09, 0.92, 1.07, 0.95, 1],
                    scaleY: [1, 1.15, 1.01, 0.93, 1.12, 1],
                    skewX: [0, -9, 9, -6, 6, 0],
                    rotate: [0, -4, 4, -3, 2.5, 0],
                  }}
                  transition={{ duration: 1.05, repeat: Infinity, ease: 'easeInOut' }}
                >
                  <defs>
                    <linearGradient id="splashOuter" x1="64" y1="6" x2="64" y2="132" gradientUnits="userSpaceOnUse">
                      <stop offset="0%" stopColor="#FDE047" />
                      <stop offset="42%" stopColor="#F97316" />
                      <stop offset="100%" stopColor="#DC2626" />
                    </linearGradient>
                  </defs>
                  <path
                    d="M66 6C66 6 102 38 102 76C102 104 85 125 64 132C43 125 26 104 26 76C26 58 35 42 45 31C45 45 52 53 52 53C52 31 66 6 66 6Z"
                    fill="url(#splashOuter)"
                  />
                </motion.svg>

                {/* Mid dancing flame tongue */}
                <motion.svg
                  viewBox="0 0 128 140"
                  className="absolute inset-0 h-full w-full overflow-visible"
                  style={{ transformOrigin: '50% 92%' }}
                  animate={{
                    scaleX: [1, 0.9, 1.11, 0.93, 1.05, 1],
                    scaleY: [1, 1.18, 0.94, 1.14, 0.98, 1],
                    skewX: [0, 10, -10, 7, -5, 0],
                    y: [0, -4, 1, -3, 0],
                  }}
                  transition={{ duration: 0.82, repeat: Infinity, ease: 'easeInOut' }}
                >
                  <defs>
                    <linearGradient id="splashMid" x1="64" y1="30" x2="64" y2="128" gradientUnits="userSpaceOnUse">
                      <stop offset="0%" stopColor="#FEF08A" />
                      <stop offset="52%" stopColor="#FB923C" />
                      <stop offset="100%" stopColor="#EA580C" />
                    </linearGradient>
                  </defs>
                  <path
                    d="M64 34C64 34 88 58 88 84C88 104 77 120 64 127C51 120 40 104 40 84C40 66 51 48 64 34Z"
                    fill="url(#splashMid)"
                  />
                </motion.svg>

                {/* Bright inner core flickering */}
                <motion.svg
                  viewBox="0 0 128 140"
                  className="absolute inset-0 h-full w-full overflow-visible"
                  style={{ transformOrigin: '50% 94%' }}
                  animate={{
                    scaleX: [1, 1.15, 0.86, 1.1, 1],
                    scaleY: [1, 1.24, 0.9, 1.16, 1],
                    skewX: [0, -8, 8, -4, 0],
                    opacity: [0.92, 1, 0.84, 1, 0.92],
                  }}
                  transition={{ duration: 0.62, repeat: Infinity, ease: 'easeInOut' }}
                >
                  <defs>
                    <linearGradient id="splashInner" x1="64" y1="60" x2="64" y2="124" gradientUnits="userSpaceOnUse">
                      <stop offset="0%" stopColor="#FFFBEB" />
                      <stop offset="55%" stopColor="#FDE047" />
                      <stop offset="100%" stopColor="#F97316" />
                    </linearGradient>
                  </defs>
                  <path
                    d="M64 60C64 60 78 75 78 92C78 106 72 117 64 122C56 117 50 106 50 92C50 78 56 67 64 60Z"
                    fill="url(#splashInner)"
                  />
                </motion.svg>
              </div>

              <motion.h1
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.2, duration: 0.4 }}
                className="mt-4 font-display text-3xl font-semibold text-white"
              >
                rizzup
              </motion.h1>
            </div>

            {/* Bottom small-letter credit */}
            <p
              className="text-[11px]"
              style={{
                color: '#71717a',
                fontVariantCaps: 'normal',
                letterSpacing: '0.02em',
              }}
            >
              developed by david olukayode
            </p>
          </motion.div>
        )}
      </AnimatePresence>
    </MotionConfig>
  );
}
