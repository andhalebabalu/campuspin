import { Icon } from '@/components/ui/icon';
import { categoryVisual } from '@/features/places/lib/category-visual';

/**
 * The picture shown for a place that has no photo of its own: one calm, brand-tinted placeholder
 * with the category's outline icon (never a stock photo that could be mistaken for the place,
 * and no per-category colours). Pure CSS/SVG: sharp at any size, nothing to download.
 *
 * `size="hero"` is the big business-page cover; `"card"` fills a list card; `"fluid"` is a small
 * phone thumbnail that grows into the card size from 640px. `seed` is accepted for
 * older call sites; every placeholder now looks the same on purpose.
 */
export function PlaceArtwork({
  categorySlug,
  categoryName,
  size = 'card',
  className = '',
}: {
  categorySlug: string | null | undefined;
  categoryName?: string | null | undefined;
  seed?: string;
  size?: 'card' | 'hero' | 'fluid';
  className?: string;
}) {
  const { icon } = categoryVisual(categorySlug);
  const hero = size === 'hero';

  return (
    <div
      role="img"
      aria-label={categoryName ? `${categoryName} (no photo yet)` : 'No photo yet'}
      className={`placeholder-art relative isolate flex size-full flex-col items-center justify-center gap-2 ${className}`}
    >
      <span
        className={`flex items-center justify-center rounded-xl bg-surface text-ink shadow-sm ring-1 ring-border ${
          hero ? 'size-20 sm:size-24' : size === 'fluid' ? 'size-10 sm:size-14' : 'size-14'
        }`}
      >
        <Icon
          name={icon}
          className={hero ? 'size-9 sm:size-10' : size === 'fluid' ? 'size-5 sm:size-6' : 'size-6'}
        />
      </span>
      {categoryName && (
        <span className={`font-medium text-muted ${hero ? 'text-sm' : 'text-xs'}`}>
          {categoryName}
        </span>
      )}
    </div>
  );
}
