interface BurningFlameLogoProps {
  size?: 'sm' | 'md' | 'lg';
}

const SIZE_MAP = {
  sm: { wrap: 'h-8 w-8', svg: 'h-8 w-8' },
  md: { wrap: 'h-12 w-12', svg: 'h-12 w-12' },
  lg: { wrap: 'h-24 w-24', svg: 'h-24 w-24' },
};

export function BurningFlameLogo({ size = 'sm' }: BurningFlameLogoProps) {
  const dim = SIZE_MAP[size];
  const isLarge = size === 'lg';

  return (
    <div
      className={`relative flex shrink-0 items-center justify-center overflow-visible ${dim.wrap}`}
      aria-hidden="true"
    >
      {/* Soft heat halo directly behind the flame (no box) */}
      <span
        className="flame-logo-glow pointer-events-none absolute inset-[-20%] rounded-full"
        style={{
          background: isLarge
            ? 'radial-gradient(circle, rgba(249, 115, 22, 0.42) 0%, rgba(251, 191, 36, 0.16) 40%, rgba(249, 115, 22, 0) 72%)'
            : 'radial-gradient(circle, rgba(249, 115, 22, 0.32) 0%, rgba(249, 115, 22, 0) 70%)',
        }}
      />

      {/* Rising sparks */}
      <span
        className="flame-spark pointer-events-none absolute bottom-[30%] left-[26%] h-1 w-1 rounded-full bg-amber-300"
        style={{ animationDelay: '0s' }}
      />
      <span
        className="flame-spark pointer-events-none absolute bottom-[28%] right-[24%] h-1 w-1 rounded-full bg-orange-400"
        style={{ animationDelay: '0.5s' }}
      />
      {isLarge && (
        <>
          <span
            className="flame-spark pointer-events-none absolute bottom-[36%] left-[48%] h-1.5 w-1.5 rounded-full bg-yellow-200"
            style={{ animationDelay: '0.25s' }}
          />
          <span
            className="flame-spark pointer-events-none absolute bottom-[25%] left-[18%] h-1 w-1 rounded-full bg-orange-300"
            style={{ animationDelay: '0.85s' }}
          />
          <span
            className="flame-spark pointer-events-none absolute bottom-[25%] right-[18%] h-1.5 w-1.5 rounded-full bg-amber-200"
            style={{ animationDelay: '1.1s' }}
          />
        </>
      )}

      {/* Multi-layer dancing & flickering SVG flame */}
      <svg viewBox="0 0 64 64" className={`relative z-10 ${dim.svg} overflow-visible`}>
        <defs>
          <linearGradient id="burnOuter" x1="32" y1="4" x2="32" y2="60" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#FDE047" />
            <stop offset="45%" stopColor="#F97316" />
            <stop offset="100%" stopColor="#DC2626" />
          </linearGradient>
          <linearGradient id="burnMid" x1="32" y1="14" x2="32" y2="58" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#FEF08A" />
            <stop offset="55%" stopColor="#FB923C" />
            <stop offset="100%" stopColor="#EA580C" />
          </linearGradient>
          <linearGradient id="burnInner" x1="32" y1="26" x2="32" y2="57" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#FFFBEB" />
            <stop offset="55%" stopColor="#FDE047" />
            <stop offset="100%" stopColor="#F97316" />
          </linearGradient>
        </defs>

        {/* Outer flame body */}
        <path
          className="flame-outer-burn"
          d="M33 4C33 4 49 19 49 36C49 48 41.5 57.5 32 60C22.5 57.5 15 48 15 36C15 28 19 21 23.5 16C23.5 22 26.5 25.5 26.5 25.5C26.5 16 33 4 33 4Z"
          fill="url(#burnOuter)"
        />

        {/* Mid dancing flame tongue */}
        <path
          className="flame-mid-dance"
          d="M32 16C32 16 43 27 43 39C43 48 38 55 32 58C26 55 21 48 21 39C21 31 26 23 32 16Z"
          fill="url(#burnMid)"
        />

        {/* Bright flickering inner core */}
        <path
          className="flame-inner-burn"
          d="M32 28C32 28 38.5 34.5 38.5 42.5C38.5 48.5 35.5 53.5 32 56C28.5 53.5 25.5 48.5 25.5 42.5C25.5 36.5 28.5 31.5 32 28Z"
          fill="url(#burnInner)"
        />
      </svg>
    </div>
  );
}
