import { BRAND } from '@/constants/brand';

/** Intrinsic size of public/logo-wordmark.webp, so the browser reserves the space (no layout shift). */
const WIDTH = 461;
const HEIGHT = 96;

/**
 * The CampusPin wordmark: the one logo used everywhere (header, footer, launch page, mockups).
 * The full lock-up with the "Discover. Connect. Experience." line stays in public/logo.png for
 * print (QR cards); on screen the wordmark stands alone. Size it by height (`h-8`).
 */
export function Logo({
  className = 'h-8',
  decorative = false,
  priority = false,
}: {
  className?: string;
  /** True inside a link that already names the brand, or inside a mockup. */
  decorative?: boolean;
  /** The header logo: fetched early, it is above the fold on every page. */
  priority?: boolean;
}) {
  return (
    // eslint-disable-next-line @next/next/no-img-element -- static brand asset, already sized.
    <img
      src="/logo-wordmark.webp"
      alt={decorative ? '' : BRAND.name}
      width={WIDTH}
      height={HEIGHT}
      decoding="async"
      fetchPriority={priority ? 'high' : undefined}
      className={`w-auto select-none ${className}`}
      draggable={false}
    />
  );
}
