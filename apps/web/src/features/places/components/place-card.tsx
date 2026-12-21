import { displayName } from '@platform/contracts';
import type { PlaceCard as PlaceCardData } from '@platform/contracts';
import Link from 'next/link';
import { Icon } from '@/components/ui/icon';
import { ROUTES } from '@/constants/routes';
import { CATEGORY_TONES, categoryVisual } from '@/features/places/lib/category-visual';
import { PlaceArtwork } from '@/features/places/components/place-artwork';
import { PlacePhoto } from '@/features/places/components/place-photo';
import { SavePlaceButton } from '@/features/services/components/save-place-button';
import { formatPrice } from '@/utils/format-price';

/** "350 m", "1.2 km". */
export function formatDistance(meters: number): string {
  return meters < 1000 ? `${Math.round(meters / 10) * 10} m` : `${(meters / 1000).toFixed(1)} km`;
}

const PILL =
  'inline-flex items-center gap-1 rounded-full bg-surface/95 px-2 py-0.5 text-xs font-semibold text-ink shadow-sm';

/**
 * A place in a list: photo with its badges, category, name, where it is and the price. `saved`
 * shows the heart: pass the student's saved state (from `useSavedPlaceIds`) so a grid makes one
 * request, not one per card.
 *
 * `layout="list"` (result lists): on phones a compact row (small square picture, details beside
 * it) so a screen shows five results instead of one; from 640px the usual tall card. `"card"`
 * (carousels) is the tall card at every size.
 */
export function PlaceCard({
  place,
  saved,
  layout = 'card',
}: {
  place: PlaceCardData;
  saved?: boolean;
  layout?: 'card' | 'list';
}) {
  const image = place.coverImageUrl;
  const visual = categoryVisual(place.primaryCategory?.slug);
  const href = ROUTES.placeDetail(place.slug);
  const popular = !place.verified && place.ratingCount >= 25 && place.ratingAverage >= 4;
  const list = layout === 'list';
  const hasPrice = place.priceMin !== null && place.priceUnit !== null;
  /** In the phone row these sit in the text, not on the picture. */
  const onPhoto = list ? 'hidden sm:flex' : 'flex';

  return (
    <article
      data-reveal
      data-spotlight
      data-cursor="View"
      className={`card-link group relative h-full overflow-hidden ${list ? 'flex-row sm:flex-col' : 'flex-col'}`}
    >
      <div
        className={`card-media relative bg-subtle ${
          list
            ? 'm-2.5 aspect-square w-24 shrink-0 self-start rounded-lg sm:m-0 sm:aspect-[4/3] sm:w-auto sm:self-auto sm:rounded-none'
            : 'aspect-[4/3]'
        }`}
      >
        {image ? (
          <div className="absolute inset-0">
            <PlacePhoto src={image} />
          </div>
        ) : (
          <PlaceArtwork categorySlug={place.primaryCategory?.slug} size={list ? 'fluid' : 'card'} />
        )}

        <div className={`absolute top-2.5 left-2.5 flex-col items-start gap-1 ${onPhoto}`}>
          {place.verified ? (
            <span className={`${PILL} !text-brand`}>
              <Icon name="shield" className="size-3.5" /> Verified
            </span>
          ) : popular ? (
            <span className={`${PILL} !bg-ink !text-white`}>
              <Icon name="trending" className="size-3.5" /> Popular
            </span>
          ) : null}
        </div>

        <div
          className={`absolute inset-x-2.5 bottom-2.5 items-center justify-between gap-2 ${onPhoto}`}
        >
          {place.distanceMeters !== null ? (
            <span className={PILL}>
              <Icon name="pin" className="size-3.5 text-body" />
              {formatDistance(place.distanceMeters)}
            </span>
          ) : (
            <span />
          )}
          {place.ratingCount > 0 && (
            <span className={PILL}>
              <Icon name="star" className="size-3.5 fill-current text-ink" />
              {place.ratingAverage.toFixed(1)}
              <span className="font-normal text-muted">({place.ratingCount})</span>
            </span>
          )}
        </div>
      </div>

      <div
        className={`flex min-w-0 flex-1 flex-col gap-1 ${list ? 'py-3 pr-12 pl-1 sm:p-4' : 'p-4'}`}
      >
        {place.primaryCategory && (
          <p className="flex items-center gap-1.5 text-xs font-medium text-body">
            <span
              className={`inline-flex size-5 items-center justify-center rounded ${CATEGORY_TONES[visual.tone]}`}
            >
              <Icon name={visual.icon} className="size-3" />
            </span>
            {place.primaryCategory.name}
          </p>
        )}
        <h3
          className={`text-base font-bold text-ink ${list ? 'line-clamp-2 sm:line-clamp-1' : 'line-clamp-1'}`}
        >
          {/* The whole card is the link; the heart sits above it. */}
          <Link href={href} className="after:absolute after:inset-0 after:content-['']">
            {displayName(place.name)}
          </Link>
        </h3>
        <p className="line-clamp-1 text-sm text-body">
          {[place.city, place.state].filter(Boolean).join(', ')}
        </p>
        {list && (
          // Phone row: what the tall card shows on the picture.
          <p className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs font-medium text-ink sm:hidden">
            {place.verified && (
              <span className="inline-flex items-center gap-1 text-brand">
                <Icon name="shield" className="size-3.5" /> Verified
              </span>
            )}
            {place.distanceMeters !== null && (
              <span className="inline-flex items-center gap-1">
                <Icon name="pin" className="size-3.5 text-body" />
                {formatDistance(place.distanceMeters)}
              </span>
            )}
            {place.ratingCount > 0 && (
              <span className="inline-flex items-center gap-1">
                <Icon name="star" className="size-3.5 fill-current" />
                {place.ratingAverage.toFixed(1)}
                <span className="font-normal text-muted">({place.ratingCount})</span>
              </span>
            )}
          </p>
        )}
        <div
          className={`mt-auto items-center justify-between gap-2 pt-2 ${
            list ? (hasPrice ? 'flex sm:flex' : 'hidden sm:flex') : 'flex'
          }`}
        >
          <p className="text-sm font-bold text-ink">
            {formatPrice(place.priceMin, place.priceMax, place.priceUnit)}
          </p>
          <span
            className={`size-8 shrink-0 items-center justify-center rounded-full bg-brand-tint text-ink transition-colors duration-150 group-hover:bg-brand group-hover:text-white ${
              list ? 'hidden sm:flex' : 'flex'
            }`}
          >
            <Icon name="arrowRight" className="size-4" />
          </span>
        </div>
      </div>

      {saved !== undefined && (
        <div className="absolute top-2.5 right-2.5 z-10">
          {/* Keyed by the state so it resets once the saved list has loaded. */}
          <SavePlaceButton
            key={String(saved)}
            placeId={place.id}
            initialSaved={saved}
            look="overlay"
          />
        </div>
      )}
    </article>
  );
}
