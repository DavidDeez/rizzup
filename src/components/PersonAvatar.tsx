interface PersonAvatarProps {
  name: string;
  color: string;
  size?: 'sm' | 'md';
}

function hashSeed(str: string): number {
  let h = 0;
  for (let i = 0; i < str.length; i++) {
    h = (h * 31 + str.charCodeAt(i)) >>> 0;
  }
  return h;
}

export function PersonAvatar({ name, color, size = 'sm' }: PersonAvatarProps) {
  const variant = hashSeed(name || 'a') % 3;
  const dim = size === 'md' ? 'h-14 w-14 rounded-2xl' : 'h-11 w-11 rounded-xl';

  return (
    <div
      className={`relative flex shrink-0 items-center justify-center overflow-hidden border ${dim}`}
      style={{
        backgroundColor: `${color}22`,
        borderColor: `${color}45`,
      }}
      aria-hidden="true"
    >
      <svg viewBox="0 0 64 64" className="h-full w-full">
        {/* Hair back silhouette */}
        {variant === 0 && (
          <path
            d="M18 28 C18 16 24 10 32 10 C40 10 46 16 46 28 L48 44 L16 44 Z"
            fill={color}
            opacity="0.45"
          />
        )}
        {variant === 1 && (
          <circle cx="32" cy="24" r="15" fill={color} opacity="0.4" />
        )}
        {variant === 2 && (
          <path
            d="M19 29 C19 15 25 11 32 11 C39 11 45 15 45 29 C45 36 43 41 43 41 L21 41 C21 41 19 36 19 29 Z"
            fill={color}
            opacity="0.45"
          />
        )}

        {/* Shoulders */}
        <path
          d="M12 60 C13 46 21 41 32 41 C43 41 51 46 52 60 Z"
          fill={color}
          opacity="0.9"
        />

        {/* Head */}
        <circle cx="32" cy="26" r="10.5" fill="#F4F4F5" opacity="0.92" />

        {/* Subtle hair bangs */}
        <path
          d="M21.5 24 C22.5 16.5 27 14 32 14 C37 14 41.5 16.5 42.5 24 C39 20.5 36 19.5 32 19.5 C28 19.5 25 20.5 21.5 24 Z"
          fill={color}
        />
      </svg>
    </div>
  );
}
