import { Icon } from '@/components/ui/icon';
import { categoryVisual, type CategoryTone } from '@/features/places/lib/category-visual';

/**
 * Rich gradients per category tone. Literal class strings so Tailwind's scanner sees every class.
 * Hex stops, not palette names: the theme resets the default palette (`--color-*: initial`) and
 * keeps only a few shades of each tone, so names like `orange-500` would not exist.
 */
const BACKDROPS: Record<CategoryTone, string> = {
  blue: 'from-[#5ab4ff] via-primary-500 to-primary-800',
  green: 'from-[#a3e36a] via-[#1f9d55] to-[#0b5b3a]',
  amber: 'from-[#ffc36b] via-[#f07a1f] to-[#b83a0c]',
  violet: 'from-[#cf9bff] via-[#7c4ddb] to-[#35188a]',
  rose: 'from-[#ffa9b4] via-[#e23d5e] to-[#8f1035]',
  teal: 'from-[#6fe3f2] via-[#0ea5a0] to-[#065a56]',
};

/**
 * Busy categories that share a tone get their own backdrop here, so a results grid does not turn
 * into one colour (restaurants, cafes, medical and gyms are all "rose" in the icon chips).
 */
const CATEGORY_BACKDROPS: Readonly<Record<string, string>> = {
  cafes: 'from-[#f3c27f] via-[#b0672e] to-[#4d2410]',
  medical: 'from-[#86ecd0] via-[#13a383] to-[#065448]',
  gyms: 'from-[#ffb27a] via-[#ea4d2a] to-[#6e1020]',
  grocery: 'from-[#d8ec7a] via-[#5fae2e] to-[#1f5a17]',
};

/** A small, stable number from a seed (the place id), so each place gets its own composition. */
function hashOf(seed: string): number {
  let hash = 2166136261;
  for (const char of seed) hash = Math.imul(hash ^ char.charCodeAt(0), 16777619) >>> 0;
  return hash;
}

/**
 * The picture shown for a place that has no photo of its own: a designed artwork of its category
 * (gradient, map-like contours and the category icon on a glass tile), never a stock photo that
 * could be mistaken for the real place. Pure SVG/CSS: sharp at any size, nothing to download.
 *
 * `size="hero"` is the big business-page cover; `"card"` fills a list card.
 */
export function PlaceArtwork({
  categorySlug,
  categoryName,
  seed,
  size = 'card',
  className = '',
}: {
  categorySlug: string | null | undefined;
  categoryName?: string | null | undefined;
  seed: string;
  size?: 'card' | 'hero';
  className?: string;
}) {
  const { icon, tone } = categoryVisual(categorySlug);
  const hash = hashOf(seed || categorySlug || 'place');
  // Seeded variation: where the glow sits and how the contours turn.
  const glowX = 15 + (hash % 70);
  const glowY = 10 + ((hash >>> 8) % 40);
  const rotation = (hash >>> 16) % 360;
  const hero = size === 'hero';
  const patternId = `artwork-dots-${hash.toString(36)}`;

  return (
    <div
      role="img"
      aria-label={categoryName ? `${categoryName} (no photo yet)` : 'No photo yet'}
      className={`relative isolate size-full overflow-hidden bg-linear-to-br ${
        (categorySlug && CATEGORY_BACKDROPS[categorySlug]) || BACKDROPS[tone]
      } ${className}`}
    >
      {/* Soft light and depth */}
      <div
        aria-hidden="true"
        className="absolute size-[70%] rounded-full bg-white/35 blur-3xl"
        style={{ left: `${glowX - 35}%`, top: `${glowY - 35}%` }}
      />
      <div
        aria-hidden="true"
        className="absolute -right-[15%] -bottom-[30%] size-[75%] rounded-full bg-black/20 blur-3xl"
      />

      {/* Map-like contours and a dot grid */}
      <svg
        aria-hidden="true"
        className="absolute inset-0 size-full text-white"
        viewBox="0 0 400 250"
        preserveAspectRatio="xMidYMid slice"
      >
        <defs>
          <pattern id={patternId} width="16" height="16" patternUnits="userSpaceOnUse">
            <circle cx="2" cy="2" r="1.1" fill="currentColor" opacity="0.22" />
          </pattern>
        </defs>
        <rect width="400" height="250" fill={`url(#${patternId})`} />
        <g
          transform={`rotate(${rotation} 200 125)`}
          fill="none"
          stroke="currentColor"
          strokeLinecap="round"
        >
          {[0, 1, 2, 3, 4].map((ring) => (
            <ellipse
              key={ring}
              cx="200"
              cy="125"
              rx={70 + ring * 46}
              ry={40 + ring * 30}
              strokeWidth={1.2}
              opacity={0.28 - ring * 0.045}
            />
          ))}
          <path
            d="M-40 190 C 60 150, 120 230, 220 170 S 380 120, 460 160"
            strokeWidth="10"
            opacity="0.14"
          />
          <path
            d="M-40 190 C 60 150, 120 230, 220 170 S 380 120, 460 160"
            strokeWidth="1.5"
            strokeDasharray="6 8"
            opacity="0.45"
          />
        </g>
      </svg>

      {/* The category icon on a glass tile */}
      <div className="absolute inset-0 flex flex-col items-center justify-center gap-2">
        <div
          className={`relative flex items-center justify-center rounded-[28%] bg-white/25 shadow-[0_10px_30px_-8px_rgba(0,0,0,0.45)] ring-1 ring-white/50 ${
            hero ? 'size-24 sm:size-28' : 'size-16'
          }`}
        >
          <span
            aria-hidden="true"
            className="absolute inset-0 rounded-[28%] bg-linear-to-b from-white/45 to-transparent opacity-70"
          />
          <Icon
            name={icon}
            strokeWidth={1.6}
            className={`relative text-white drop-shadow-[0_2px_6px_rgba(0,0,0,0.35)] ${
              hero ? 'size-12 sm:size-14' : 'size-8'
            }`}
          />
        </div>
        {categoryName && (
          <span
            className={`rounded-full bg-black/25 px-2.5 py-0.5 font-semibold tracking-wide text-white/95 ${
              hero ? 'text-sm' : 'text-[11px]'
            }`}
          >
            {categoryName}
          </span>
        )}
      </div>
    </div>
  );
}
