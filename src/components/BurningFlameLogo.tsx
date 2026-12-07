import { MotionConfig, motion } from 'framer-motion';

interface BurningFlameLogoProps {
  size?: 'sm' | 'md' | 'lg';
}

const SIZE_MAP = {
  sm: { wrap: 'h-8 w-8', sparkScale: 0.75 },
  md: { wrap: 'h-12 w-12', sparkScale: 0.9 },
  lg: { wrap: 'h-24 w-24', sparkScale: 1.2 },
};

export function BurningFlameLogo({ size = 'sm' }: BurningFlameLogoProps) {
  const dim = SIZE_MAP[size];
  const isLarge = size === 'lg';

  const sparks = isLarge
    ? [
        { left: '24%', delay: 0, dur: 1.35, drift: -8, size: 5, color: '#FDE047' },
        { left: '48%', delay: 0.35, dur: 1.15, drift: 4, size: 6, color: '#FEF08A' },
        { left: '72%', delay: 0.65, dur: 1.4, drift: 9, size: 5, color: '#FB923C' },
        { left: '36%', delay: 0.95, dur: 1.25, drift: -5, size: 4, color: '#F97316' },
        { left: '62%', delay: 1.2, dur: 1.3, drift: 7, size: 4, color: '#FBBF24' },
      ]
    : [
        { left: '28%', delay: 0, dur: 1.3, drift: -4, size: 3.5, color: '#FDE047' },
        { left: '68%', delay: 0.6, dur: 1.35, drift: 5, size: 3.5, color: '#FB923C' },
      ];

  return (
    <MotionConfig reducedMotion="never">
      <div
        className={`relative flex shrink-0 items-center justify-center overflow-visible ${dim.wrap}`}
        aria-hidden="true"
      >
      {/* Pulsing heat glow directly behind the flame (no box) */}
      <motion.span
        className="pointer-events-none absolute inset-[-22%] rounded-full"
        animate={{
          scale: [0.92, 1.14, 0.96, 1.1, 0.92],
          opacity: [0.55, 0.95, 0.7, 1, 0.55],
        }}
        transition={{
          duration: 1.6,
          repeat: Infinity,
          ease: 'easeInOut',
        }}
        style={{
          background: isLarge
            ? 'radial-gradient(circle, rgba(249, 115, 22, 0.45) 0%, rgba(251, 191, 36, 0.18) 42%, rgba(249, 115, 22, 0) 72%)'
            : 'radial-gradient(circle, rgba(249, 115, 22, 0.34) 0%, rgba(249, 115, 22, 0) 70%)',
        }}
      />

      {/* Rising ember sparks */}
      {sparks.map((s, idx) => (
        <motion.span
          key={idx}
          className="pointer-events-none absolute rounded-full"
          style={{
            left: s.left,
            bottom: '32%',
            width: `${s.size}px`,
            height: `${s.size}px`,
            backgroundColor: s.color,
            boxShadow: `0 0 8px ${s.color}`,
          }}
          animate={{
            y: [0, -(isLarge ? 44 : 18)],
            x: [0, s.drift],
            opacity: [0, 1, 0.85, 0],
            scale: [0.7, 1, 0.25],
          }}
          transition={{
            duration: s.dur,
            delay: s.delay,
            repeat: Infinity,
            ease: 'easeOut',
          }}
        />
      ))}

      {/* Layer 1: Outer flame swaying & stretching */}
      <motion.svg
        viewBox="0 0 64 64"
        className="absolute inset-0 h-full w-full overflow-visible"
        style={{ transformOrigin: '50% 90%' }}
        animate={{
          scaleX: [1, 1.07, 0.94, 1.05, 0.97, 1],
          scaleY: [1, 1.12, 1.02, 0.94, 1.09, 1],
          skewX: [0, -7, 7, -5, 4, 0],
          rotate: [0, -3.5, 3.5, -2.5, 2, 0],
        }}
        transition={{
          duration: 1.15,
          repeat: Infinity,
          ease: 'easeInOut',
        }}
      >
        <defs>
          <linearGradient id={`burnOuter_${size}`} x1="32" y1="4" x2="32" y2="60" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#FDE047" />
            <stop offset="45%" stopColor="#F97316" />
            <stop offset="100%" stopColor="#DC2626" />
          </linearGradient>
        </defs>
        <path
          d="M33 4C33 4 49 19 49 36C49 48 41.5 57.5 32 60C22.5 57.5 15 48 15 36C15 28 19 21 23.5 16C23.5 22 26.5 25.5 26.5 25.5C26.5 16 33 4 33 4Z"
          fill={`url(#burnOuter_${size})`}
        />
      </motion.svg>

      {/* Layer 2: Mid flame tongue dancing counter-phase */}
      <motion.svg
        viewBox="0 0 64 64"
        className="absolute inset-0 h-full w-full overflow-visible"
        style={{ transformOrigin: '50% 90%' }}
        animate={{
          scaleX: [1, 0.92, 1.08, 0.95, 1],
          scaleY: [1, 1.16, 0.95, 1.11, 1],
          skewX: [0, 8, -8, 5, 0],
          y: [0, -1.5, 0.5, -1, 0],
        }}
        transition={{
          duration: 0.88,
          repeat: Infinity,
          ease: 'easeInOut',
        }}
      >
        <defs>
          <linearGradient id={`burnMid_${size}`} x1="32" y1="14" x2="32" y2="58" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#FEF08A" />
            <stop offset="55%" stopColor="#FB923C" />
            <stop offset="100%" stopColor="#EA580C" />
          </linearGradient>
        </defs>
        <path
          d="M32 16C32 16 43 27 43 39C43 48 38 55 32 58C26 55 21 48 21 39C21 31 26 23 32 16Z"
          fill={`url(#burnMid_${size})`}
        />
      </motion.svg>

      {/* Layer 3: Bright inner core flickering fast */}
      <motion.svg
        viewBox="0 0 64 64"
        className="absolute inset-0 h-full w-full overflow-visible"
        style={{ transformOrigin: '50% 92%' }}
        animate={{
          scaleX: [1, 1.12, 0.88, 1.08, 1],
          scaleY: [1, 1.2, 0.92, 1.14, 1],
          skewX: [0, -6, 6, -3, 0],
          opacity: [0.92, 1, 0.85, 1, 0.92],
        }}
        transition={{
          duration: 0.68,
          repeat: Infinity,
          ease: 'easeInOut',
        }}
      >
        <defs>
          <linearGradient id={`burnInner_${size}`} x1="32" y1="26" x2="32" y2="57" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#FFFBEB" />
            <stop offset="55%" stopColor="#FDE047" />
            <stop offset="100%" stopColor="#F97316" />
          </linearGradient>
        </defs>
        <path
          d="M32 28C32 28 38.5 34.5 38.5 42.5C38.5 48.5 35.5 53.5 32 56C28.5 53.5 25.5 48.5 25.5 42.5C25.5 36.5 28.5 31.5 32 28Z"
          fill={`url(#burnInner_${size})`}
        />
      </motion.svg>
      </div>
    </MotionConfig>
  );
}
