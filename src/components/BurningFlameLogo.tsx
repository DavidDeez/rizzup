interface BurningFlameLogoProps {
  size?: 'sm' | 'md' | 'lg';
}

const SIZE_MAP = {
  sm: { box: 'h-9 w-9 rounded-xl', svg: 'h-6 w-6' },
  md: { box: 'h-12 w-12 rounded-2xl', svg: 'h-8 w-8' },
  lg: { box: 'h-20 w-20 rounded-2xl', svg: 'h-14 w-14' },
};

export function BurningFlameLogo({ size = 'sm' }: BurningFlameLogoProps) {
  const dim = SIZE_MAP[size];
  const isLarge = size === 'lg';

  return (
    <div
      className={`relative flex shrink-0 items-center justify-center overflow-visible ${dim.box}`}
      style={{
        background: 'linear-gradient(145deg, rgba(249, 115, 22, 0.22), rgba(234, 88, 12, 0.1))',
        border: '1px solid rgba(249, 115, 22, 0.35)',
        boxShadow: isLarge
          ? '0 0 32px rgba(249, 115, 22, 0.4)'
          : '0 0 18px rgba(249, 115, 22, 0.3)',
      }}
      aria-hidden="true"
    >
      {/* Perpetual ambient glow */}
      <span
        className="flame-logo-glow pointer-events-none absolute inset-0"
        style={{
          borderRadius: 'inherit',
          background:
            'radial-gradient(circle, rgba(251, 191, 36, 0.5) 0%, rgba(249, 115, 22, 0) 72%)',
        }}
      />

      {/* Rising sparks */}
      <span
        className="flame-spark pointer-events-none absolute bottom-2 left-[28%] h-1.5 w-1.5 rounded-full bg-amber-300"
        style={{ animationDelay: '0s' }}
      />
      <span
        className="flame-spark pointer-events-none absolute bottom-2 right-[28%] h-1.5 w-1.5 rounded-full bg-orange-400"
        style={{ animationDelay: '0.55s' }}
      />
      {isLarge && (
        <>
          <span
            className="flame-spark pointer-events-none absolute bottom-3 left-[48%] h-1.5 w-1.5 rounded-full bg-yellow-200"
            style={{ animationDelay: '0.28s' }}
          />
          <span
            className="flame-spark pointer-events-none absolute bottom-2 left-[20%] h-1 w-1 rounded-full bg-orange-300"
            style={{ animationDelay: '0.9s' }}
          />
          <span
            className="flame-spark pointer-events-none absolute bottom-2 right-[20%] h-1 w-1 rounded-full bg-amber-200"
            style={{ animationDelay: '1.15s' }}
          />
        </>
      )}

      {/* Layered perpetually burning & swaying SVG flame */}
      <svg viewBox="0 0 64 64" className={`relative z-10 ${dim.svg} overflow-visible`}>
        <defs>
          <linearGradient id="burnOuter" x1="32" y1="6" x2="32" y2="58" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#FEF08A" />
            <stop offset="45%" stopColor="#F97316" />
            <stop offset="100%" stopColor="#DC2626" />
          </linearGradient>
          <linearGradient id="burnInner" x1="32" y1="22" x2="32" y2="56" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#FEF9C3" />
            <stop offset="55%" stopColor="#FBBF24" />
            <stop offset="100%" stopColor="#F97316" />
          </linearGradient>
        </defs>
        <path
          className="flame-outer-burn"
          d="M33 6C33 6 48 20 48 35C48 46.5 41 55.5 32 58C23 55.5 16 46.5 16 35C16 27.5 19.5 21 24 16.5C24 22 27 25.5 27 25.5C27 16.5 33 6 33 6Z"
          fill="url(#burnOuter)"
        />
        <path
          className="flame-inner-burn"
          d="M32 24C32 24 40 31.5 40 40.5C40 47.5 36.5 53 32 55.5C27.5 53 24 47.5 24 40.5C24 34 27.5 28.5 32 24Z"
          fill="url(#burnInner)"
        />
      </svg>
    </div>
  );
}
