import { displayName, type PlaceCard } from '@platform/contracts';
import type { CSSProperties } from 'react';
import Link from 'next/link';
import { Icon, type IconName } from '@/components/ui/icon';
import { ROUTES } from '@/constants/routes';
import { PlaceArtwork } from '@/features/places/components/place-artwork';
import { searchHref } from '@/features/search/lib/search-filters';
import { formatPrice } from '@/utils/format-price';

/*
 * The hero's right half: the CampusPin Android app's home screen in a phone, drawn in HTML so it
 * stays sharp, with what the platform does floating around it. The screen mirrors the real app
 * (apps/mobile/src/app/(student)/home.tsx): header, search, college card, quick actions, the
 * essentials banner, places and the five tabs. The college and the places in it are real ones from
 * the API, so nothing on it is invented.
 */

const QUICK_ACTIONS: Array<{ label: string; icon: IconName; tint: string }> = [
  { label: 'Market', icon: 'tag', tint: 'bg-rose-50 text-rose-600' },
  { label: 'Sell', icon: 'cart', tint: 'bg-accent-50 text-accent-600' },
  { label: 'Community', icon: 'users', tint: 'bg-primary-50 text-primary-700' },
  { label: 'Messages', icon: 'chat', tint: 'bg-amber-50 text-amber-600' },
];

const TABS: Array<{ label: string; icon: IconName }> = [
  { label: 'Home', icon: 'home' },
  { label: 'Explore', icon: 'search' },
  { label: 'Buy & Sell', icon: 'tag' },
  { label: 'Community', icon: 'users' },
  { label: 'Profile', icon: 'user' },
];

/** What a place card says under its name: the price when known, otherwise its kind. */
function placeLine(place: PlaceCard): string {
  if (place.priceMin !== null && place.priceUnit !== null) {
    return formatPrice(place.priceMin, null, place.priceUnit).replace(' / ', '/');
  }
  return place.primaryCategory?.name ?? place.city;
}

function AppPlace({ place }: { place: PlaceCard }) {
  return (
    <span className="flex min-w-0 flex-col overflow-hidden rounded-xl border border-line bg-surface shadow-sm">
      <span className="relative block h-[2.75rem]">
        {place.coverImageUrl ? (
          // eslint-disable-next-line @next/next/no-img-element -- the place's own photo, small.
          <img
            src={place.coverImageUrl}
            alt=""
            loading="lazy"
            decoding="async"
            className="size-full object-cover"
          />
        ) : (
          // No photo yet: the same category artwork the site and the app show (never a stock photo).
          <PlaceArtwork categorySlug={place.primaryCategory?.slug} size="fluid" />
        )}
        <span className="absolute top-1.5 right-1.5 flex size-5 items-center justify-center rounded-full bg-white/90 text-ink">
          <Icon name="heart" className="size-3" />
        </span>
      </span>
      <span className="flex flex-col gap-0.5 px-2 py-1.5">
        <span className="truncate text-[9.5px] font-bold text-ink">{displayName(place.name)}</span>
        <span className="flex items-center justify-between gap-1">
          <span className="truncate text-[8.5px] text-body">{placeLine(place)}</span>
          {place.ratingCount > 0 && (
            <span className="flex shrink-0 items-center gap-0.5 text-[8.5px] font-semibold text-ink">
              <Icon name="star" className="size-2.5 text-amber-600" />
              {place.ratingAverage.toFixed(1)}
            </span>
          )}
        </span>
      </span>
    </span>
  );
}

/** The app's student home, at phone proportions. Decorative: hidden from screen readers. */
export function AppHomePhone({
  collegeName,
  places,
  className = '',
}: {
  collegeName: string | null;
  places: PlaceCard[];
  className?: string;
}) {
  // Places with a photo first; the rest show their category's artwork.
  const shown = [...places]
    .sort((a, b) => Number(!a.coverImageUrl) - Number(!b.coverImageUrl))
    .slice(0, 2);
  return (
    <div
      aria-hidden="true"
      className={`rounded-[2.6rem] bg-ink-900 p-[0.55rem] shadow-[0_40px_80px_-24px_rgb(4_35_73/0.6)] ring-1 ring-white/10 ${className}`}
    >
      <div className="relative flex h-full flex-col overflow-hidden rounded-[2.1rem] bg-surface-2">
        <div className="absolute top-2 left-1/2 z-10 h-5 w-24 -translate-x-1/2 rounded-full bg-ink-900" />
        <div className="flex items-center justify-between px-6 pt-2.5 pb-1 text-[10px] font-semibold text-ink">
          <span>9:41</span>
          <span className="flex items-center gap-1">
            <span className="flex items-end gap-px">
              {[3, 5, 7, 9].map((h) => (
                <span key={h} className="w-[2px] rounded-sm bg-ink" style={{ height: h }} />
              ))}
            </span>
            <span className="h-2 w-4 rounded-[3px] border border-ink p-px">
              <span className="block h-full w-3/4 rounded-[1px] bg-ink" />
            </span>
          </span>
        </div>

        <div className="flex min-h-0 flex-1 flex-col gap-2 overflow-hidden px-3.5 pt-1.5 [&>*]:shrink-0">
          <div className="flex items-center justify-between">
            {/* eslint-disable-next-line @next/next/no-img-element -- static brand asset. */}
            <img
              src="/logo-wordmark.webp"
              alt=""
              width={461}
              height={96}
              className="h-[1.05rem] w-auto"
            />
            <span className="flex items-center gap-2">
              <span className="relative flex size-7 items-center justify-center rounded-full bg-surface text-ink shadow-sm">
                <Icon name="bell" className="size-3.5" />
                <span className="absolute top-1 right-1.5 size-1.5 rounded-full bg-danger-600" />
              </span>
              <span className="flex size-7 items-center justify-center rounded-full bg-primary-100 text-primary-800 ring-2 ring-accent-400">
                <Icon name="user" className="size-3.5" />
              </span>
            </span>
          </div>

          <span className="flex flex-col leading-tight">
            <span className="text-[9.5px] text-body">Good morning,</span>
            <span className="text-[15px] font-extrabold text-primary-800">Welcome 👋</span>
          </span>

          <span className="flex items-center gap-2 truncate rounded-full border border-line bg-surface px-3 py-2 text-[10px] whitespace-nowrap text-muted shadow-sm">
            <Icon name="search" className="size-3.5" />
            What do you need today?
          </span>

          <span className="flex items-center gap-2 rounded-xl border border-accent-400/40 bg-accent-50 px-2.5 py-2">
            <span className="flex size-6 shrink-0 items-center justify-center rounded-full bg-accent-600 text-white">
              <Icon name="check" className="size-3.5" />
            </span>
            <span className="flex min-w-0 flex-1 flex-col leading-tight">
              <span className="text-[9px] font-bold text-accent-700">Verified College</span>
              <span className="truncate text-[9.5px] text-ink">
                {collegeName ?? 'Your college'}
              </span>
            </span>
            <Icon name="chevronRight" className="size-3 text-muted" />
          </span>

          <span className="grid grid-cols-4 gap-1.5">
            {QUICK_ACTIONS.map((action) => (
              <span key={action.label} className="flex flex-col items-center gap-1">
                <span
                  className={`flex size-9 items-center justify-center rounded-xl ${action.tint}`}
                >
                  <Icon name={action.icon} className="size-4" />
                </span>
                <span className="max-w-full truncate text-[8px] font-medium text-ink">
                  {action.label}
                </span>
              </span>
            ))}
          </span>

          <span className="relative block overflow-hidden rounded-2xl">
            {/* eslint-disable-next-line @next/next/no-img-element -- the app's own banner photo. */}
            <img
              src="/images/amenities/libraries.jpg"
              alt=""
              loading="lazy"
              decoding="async"
              className="absolute inset-0 size-full object-cover"
            />
            <span className="absolute inset-0 bg-gradient-to-r from-primary-800 via-primary-800/85 to-primary-800/25" />
            <span className="relative flex flex-col gap-1 p-3">
              <span className="text-[12.5px] leading-tight font-extrabold text-white">
                Student Essentials
                <br />
                Near You
              </span>
              <span className="text-[8.5px] text-white/85">Mess • Rooms • Study • More</span>
              <span className="mt-1 flex w-fit items-center gap-1 rounded-full bg-accent-600 px-2.5 py-1 text-[8.5px] font-bold text-white">
                Explore Now <Icon name="arrowRight" className="size-2.5" />
              </span>
            </span>
          </span>

          {shown.length > 0 && (
            <span className="flex flex-col gap-1.5">
              <span className="flex items-center justify-between">
                <span className="text-[11px] font-extrabold text-ink">New around campus</span>
                <span className="text-[8.5px] font-semibold text-primary-700">See all ›</span>
              </span>
              <span className="grid grid-cols-2 gap-2">
                {shown.map((place) => (
                  <AppPlace key={place.id} place={place} />
                ))}
              </span>
            </span>
          )}
        </div>

        <div className="mt-2 grid grid-cols-5 border-t border-line bg-surface px-1.5 pt-2 pb-3">
          {TABS.map((tab, index) => (
            <span
              key={tab.label}
              className={`flex min-w-0 flex-col items-center gap-0.5 overflow-hidden text-[7.5px] whitespace-nowrap ${index === 0 ? 'font-bold text-primary-800' : 'text-muted'}`}
            >
              <Icon name={tab.icon} className="size-4" />
              <span className="max-w-full truncate">{tab.label}</span>
            </span>
          ))}
        </div>
      </div>
    </div>
  );
}

interface Highlight {
  label: [string, string];
  icon: IconName;
  tint: string;
  href: string;
  /** Centre of the card, in % of the showcase box. */
  x: number;
  y: number;
}

/** What the platform does, each card a link to where it is explained or used. */
const HIGHLIGHTS: Highlight[] = [
  {
    label: ['Student', 'Community'],
    icon: 'users',
    tint: 'text-primary-600',
    href: ROUTES.forStudents,
    x: 13,
    y: 20,
  },
  {
    label: ['Verified', 'Listings'],
    icon: 'shield',
    tint: 'text-accent-600',
    href: ROUTES.features,
    x: 11,
    y: 49,
  },
  {
    label: ['Quick', 'Search'],
    icon: 'search',
    tint: 'text-amber-600',
    href: ROUTES.search,
    x: 14,
    y: 76,
  },
  {
    label: ['Grow Your', 'Business'],
    icon: 'trending',
    tint: 'text-primary-700',
    href: ROUTES.forBusinesses,
    x: 88,
    y: 15,
  },
  {
    label: ['Accurate', 'Location'],
    icon: 'pin',
    tint: 'text-primary-600',
    href: searchHref({}),
    x: 89,
    y: 50,
  },
];

export function HeroShowcase({
  collegeName,
  places,
}: {
  collegeName: string | null;
  places: PlaceCard[];
}) {
  return (
    <div className="relative mx-auto aspect-[0.95] w-full max-w-[40rem]">
      <span
        aria-hidden="true"
        className="absolute inset-[14%] rounded-full bg-brand-tint blur-3xl"
      />
      <div data-hero-phone className="absolute inset-y-0 left-1/2 w-[46%] -translate-x-1/2">
        <AppHomePhone collegeName={collegeName} places={places} className="h-full" />
      </div>
      {HIGHLIGHTS.map((card, index) => (
        <Link
          key={card.href + card.label[0]}
          href={card.href}
          style={
            {
              left: `${card.x}%`,
              top: `${card.y}%`,
              '--bob-duration': `${4.5 + (index % 3)}s`,
              '--bob-delay': `${index * -1.1}s`,
            } as CSSProperties
          }
          className="hero-chip absolute z-10 flex -translate-x-1/2 -translate-y-1/2 items-center gap-3 rounded-2xl border border-white/70 bg-surface/95 py-3 pr-5 pl-3.5 shadow-[0_18px_40px_-18px_rgb(4_35_73/0.45)] transition-[border-color,box-shadow] duration-150 hover:border-brand/40 hover:shadow-xl"
        >
          <Icon name={card.icon} className={`size-8 ${card.tint}`} />
          <span className="flex flex-col text-[0.95rem] leading-tight font-bold text-ink">
            <span>{card.label[0]}</span>
            <span>{card.label[1]}</span>
          </span>
        </Link>
      ))}
    </div>
  );
}
