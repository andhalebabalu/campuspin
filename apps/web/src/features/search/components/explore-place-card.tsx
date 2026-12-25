import { displayName } from '@platform/contracts';
import type { PlaceCard as PlaceCardData } from '@platform/contracts';
import Link from 'next/link';
import { Icon } from '@/components/ui/icon';
import { ROUTES } from '@/constants/routes';
import { Icon3D, type IconTone } from '@/features/landing/components/icon-3d';
import { formatDistance } from '@/features/places/components/place-card';
import { PlacePhoto } from '@/features/places/components/place-photo';
import { categoryVisual } from '@/features/places/lib/category-visual';
import { SavePlaceButton } from '@/features/services/components/save-place-button';
import { formatPrice } from '@/utils/format-price';

/** Explore's colour for each kind of place (the 3D icon and the soft wash behind it). */
const TONE_BY_SLUG: Readonly<Record<string, IconTone>> = {
  food: 'orange',
  mess: 'orange',
  tiffin: 'orange',
  restaurants: 'orange',
  grocery: 'amber',
  cafes: 'pink',
  accommodation: 'blue',
  rooms: 'blue',
  pg: 'blue',
  hostels: 'blue',
  study: 'teal',
  libraries: 'teal',
  'reading-rooms': 'teal',
  stationery: 'teal',
  xerox: 'violet',
  printing: 'violet',
  csc: 'violet',
  gyms: 'green',
  laundry: 'blue',
  'daily-needs': 'amber',
  medical: 'pink',
  transport: 'blue',
  bus: 'blue',
  auto: 'amber',
  'bike-rentals': 'green',
  'car-rentals': 'blue',
};

/** 'r g b' of each tone, for the wash behind the icon. */
const WASH: Record<IconTone, string> = {
  green: '20 149 63',
  blue: '37 99 235',
  orange: '242 104 26',
  violet: '116 68 224',
  pink: '222 47 125',
  amber: '242 154 11',
  teal: '13 148 136',
};

export function exploreTone(slug: string | null | undefined): IconTone {
  return (slug && TONE_BY_SLUG[slug]) || 'green';
}

const PILL =
  'inline-flex items-center gap-1 rounded-full bg-surface/95 px-2 py-0.5 text-xs font-semibold text-ink shadow-sm backdrop-blur';

/**
 * A result on the Explore page. A place without a photo of its own gets its category's 3D icon on
 * a soft wash: never a stock photo, which could be mistaken for the place. On phones it is a
 * compact row (picture beside the details); from 640px a tall card.
 */
export function ExplorePlaceCard({ place, saved }: { place: PlaceCardData; saved?: boolean }) {
  const slug = place.primaryCategory?.slug;
  const visual = categoryVisual(slug);
  const tone = exploreTone(slug);
  const href = ROUTES.placeDetail(place.slug);
  const popular = !place.verified && place.ratingCount >= 25 && place.ratingAverage >= 4;
  const hasPrice = place.priceMin !== null && place.priceUnit !== null;
  const where = [place.city, place.state].filter(Boolean).join(', ');

  return (
    <article className="group relative flex h-full flex-row overflow-hidden rounded-2xl bg-surface shadow-[0_1px_2px_rgb(8_52_29/0.06),0_10px_30px_-18px_rgb(8_52_29/0.25)] ring-1 ring-border transition duration-200 hover:-translate-y-1 hover:shadow-[0_2px_4px_rgb(8_52_29/0.06),0_24px_44px_-20px_rgb(8_52_29/0.35)] hover:ring-primary-200 sm:flex-col">
      <div className="relative m-2.5 aspect-square w-24 shrink-0 self-start overflow-hidden rounded-xl sm:m-2 sm:mb-0 sm:aspect-[16/11] sm:w-auto sm:self-auto">
        {place.coverImageUrl ? (
          <div className="absolute inset-0 transition-transform duration-500 group-hover:scale-105">
            <PlacePhoto src={place.coverImageUrl} />
          </div>
        ) : (
          <div
            role="img"
            aria-label={`${place.primaryCategory?.name ?? 'Place'} (no photo yet)`}
            className="absolute inset-0 flex flex-col items-center justify-center gap-2"
            style={{
              backgroundColor: `rgb(${WASH[tone]} / 0.07)`,
              backgroundImage: `radial-gradient(circle at 50% 42%, rgb(${WASH[tone]} / 0.18), transparent 62%), radial-gradient(rgb(${WASH[tone]} / 0.16) 1px, transparent 1px)`,
              backgroundSize: '100% 100%, 14px 14px',
            }}
          >
            <Icon3D
              name={visual.icon}
              tone={tone}
              className="!size-11 transition-transform duration-300 group-hover:-translate-y-1 group-hover:rotate-[-6deg] sm:!size-16 sm:!rounded-2xl [&_svg]:!size-5 sm:[&_svg]:!size-7"
            />
            <span className="hidden text-[11px] font-semibold tracking-wide text-body/70 uppercase sm:block">
              No photo yet
            </span>
          </div>
        )}

        <div className="absolute top-2 left-2 hidden flex-col items-start gap-1 sm:flex">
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

        <div className="absolute inset-x-2 bottom-2 hidden items-center justify-between gap-2 sm:flex">
          {place.distanceMeters !== null ? (
            <span className={PILL}>
              <Icon name="pin" className="size-3.5 text-brand" />
              {formatDistance(place.distanceMeters)}
            </span>
          ) : (
            <span />
          )}
          {place.ratingCount > 0 && (
            <span className={PILL}>
              <Icon name="star" className="size-3.5 fill-current text-[#f59e0b]" />
              {place.ratingAverage.toFixed(1)}
              <span className="font-normal text-muted">({place.ratingCount})</span>
            </span>
          )}
        </div>
      </div>

      <div className="flex min-w-0 flex-1 flex-col gap-1 py-3 pr-12 pl-1 sm:px-4 sm:pt-3.5 sm:pb-4">
        {place.primaryCategory && (
          <p className="flex items-center gap-1.5 text-xs font-semibold text-body">
            <span
              className="size-2 rounded-full"
              style={{ backgroundColor: `rgb(${WASH[tone]})` }}
            />
            {place.primaryCategory.name}
          </p>
        )}
        <h3 className="line-clamp-2 text-base leading-snug font-bold text-ink sm:line-clamp-1">
          {/* The whole card is the link; the heart sits above it. */}
          <Link href={href} className="after:absolute after:inset-0 after:content-['']">
            {displayName(place.name)}
          </Link>
        </h3>
        {where && (
          <p className="flex items-center gap-1 text-sm text-body">
            <Icon name="pin" className="size-3.5 shrink-0 text-muted" />
            <span className="line-clamp-1">{where}</span>
          </p>
        )}
        {/* Phone row: what the tall card shows on the picture. */}
        <p className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs font-medium text-ink sm:hidden">
          {place.verified && (
            <span className="inline-flex items-center gap-1 text-brand">
              <Icon name="shield" className="size-3.5" /> Verified
            </span>
          )}
          {place.distanceMeters !== null && (
            <span className="inline-flex items-center gap-1">
              <Icon name="navigation" className="size-3.5 text-brand" />
              {formatDistance(place.distanceMeters)}
            </span>
          )}
          {place.ratingCount > 0 && (
            <span className="inline-flex items-center gap-1">
              <Icon name="star" className="size-3.5 fill-current text-[#f59e0b]" />
              {place.ratingAverage.toFixed(1)}
              <span className="font-normal text-muted">({place.ratingCount})</span>
            </span>
          )}
        </p>
        <div
          className={`mt-auto items-center justify-between gap-2 border-border pt-2 sm:mt-auto sm:flex sm:border-t sm:pt-3 ${hasPrice ? 'flex' : 'hidden'}`}
        >
          <p className={hasPrice ? 'text-sm font-bold text-ink' : 'text-sm text-muted'}>
            {formatPrice(place.priceMin, place.priceMax, place.priceUnit)}
          </p>
          <span className="hidden items-center gap-1 text-sm font-semibold text-brand transition-transform duration-150 group-hover:translate-x-0.5 sm:inline-flex">
            View
            <Icon name="arrowRight" className="size-4" />
          </span>
        </div>
      </div>

      {saved !== undefined && (
        <div className="absolute top-2.5 right-2.5 z-10 sm:top-3.5 sm:right-3.5">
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
