'use client';

import { displayName, type CollegeCard } from '@platform/contracts';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useEffect, useId, useMemo, useState, type FormEvent } from 'react';
import { Icon } from '@/components/ui/icon';
import { useToast } from '@/components/ui/toast';
import { collegesService } from '@/services/colleges.service';
import { SearchBox, rememberSearch } from '@/features/landing/components/search-box';
import { CollegePicker, type PickedCollege } from '@/features/colleges/components/college-picker';
import { IconChip } from '@/features/landing/components/primitives';
import { QUICK_CATEGORIES } from '@/features/landing/lib/landing-content';
import { searchHref } from '@/features/search/lib/search-filters';
import { gatedNavigation } from '@/lib/site-access/launch';

const FIELD =
  'h-14 w-full rounded-lg border border-line bg-surface text-sm text-ink placeholder:text-muted';
/** Inside the hero's single search bar: softer fields that sit on the bar's white. */
const HERO_FIELD =
  'h-12 w-full rounded-xl border border-transparent bg-surface-2 text-sm font-medium text-ink placeholder:text-muted hover:border-line focus:border-primary-300';

/**
 * "Find what you need, close to you": city + college + keyword, handed off to `/search`. The city
 * narrows the college suggestions; the quick-category chips carry the chosen college too, so
 * "Mess" after picking a college means "messes near that college".
 */
/** The last city and college chosen here, so a returning student starts where they left off. */
const CHOICE_KEY = 'cp-campus-choice';

function readChoice(): { city: string; college: PickedCollege | null } | null {
  try {
    const parsed = JSON.parse(window.localStorage.getItem(CHOICE_KEY) ?? 'null') as {
      city?: unknown;
      college?: { slug?: unknown; name?: unknown; city?: unknown } | null;
    } | null;
    if (!parsed) return null;
    const college =
      parsed.college &&
      typeof parsed.college.slug === 'string' &&
      typeof parsed.college.name === 'string' &&
      typeof parsed.college.city === 'string'
        ? { slug: parsed.college.slug, name: parsed.college.name, city: parsed.college.city }
        : null;
    return { city: typeof parsed.city === 'string' ? parsed.city : '', college };
  } catch {
    return null;
  }
}

function saveChoice(city: string, college: PickedCollege | null) {
  try {
    window.localStorage.setItem(
      CHOICE_KEY,
      JSON.stringify({
        city,
        college: college ? { slug: college.slug, name: college.name, city: college.city } : null,
      }),
    );
  } catch {
    /* storage blocked */
  }
}

export function CampusSearch({
  colleges,
  variant = 'card',
}: {
  colleges: CollegeCard[];
  /** card: its own panel with a heading; hero: one bar plus category tiles, inside the hero. */
  variant?: 'card' | 'hero';
}) {
  const hero = variant === 'hero';
  const field = hero ? HERO_FIELD : FIELD;
  const router = useRouter();
  const toast = useToast();
  const [q, setQ] = useState('');
  const [city, setCityState] = useState('');
  const [picked, setPickedState] = useState<PickedCollege | null>(null);
  const [locating, setLocating] = useState(false);
  const college = picked?.slug ?? '';
  const cityId = useId();

  // Restore the last choice after hydration (the server cannot know it).
  useEffect(() => {
    const saved = readChoice();
    if (!saved) return;
    // eslint-disable-next-line react-hooks/set-state-in-effect -- one-time restore from storage.
    setCityState(saved.city);
    setPickedState(saved.college);
  }, []);

  const setCity = (value: string) => {
    setCityState(value);
    setPickedState(null);
    saveChoice(value, null);
  };
  const setPicked = (value: PickedCollege | null) => {
    setPickedState(value);
    saveChoice(value ? city || value.city : city, value);
  };

  /** "Use my location": the nearest college to where the visitor is. */
  function locateMe() {
    if (!('geolocation' in navigator)) {
      toast.show('This browser cannot share a location.', 'error');
      return;
    }
    setLocating(true);
    navigator.geolocation.getCurrentPosition(
      (position) => {
        collegesService
          .list({
            sort: 'nearest',
            lat: Number(position.coords.latitude.toFixed(5)),
            lng: Number(position.coords.longitude.toFixed(5)),
            limit: 1,
          })
          .then((result) => {
            const nearest = result.data[0];
            if (!nearest) {
              toast.show('No college found near you yet.', 'error');
              return;
            }
            setCityState('');
            setPicked(nearest);
            toast.show(`Nearest college: ${displayName(nearest.name)}`);
          })
          .catch(() => toast.show('Could not find colleges near you. Try again.', 'error'))
          .finally(() => setLocating(false));
      },
      () => {
        setLocating(false);
        toast.show('Location is off. Pick your college instead.', 'error');
      },
      { enableHighAccuracy: false, timeout: 10_000, maximumAge: 300_000 },
    );
  }

  function go(href: string) {
    if (gatedNavigation(href)) return;
    router.push(href);
  }

  const cities = useMemo(
    () => [...new Set(colleges.map((c) => c.city).filter(Boolean))].sort(),
    [colleges],
  );
  const suggestions = city ? colleges.filter((c) => c.city === city) : colleges;

  function handleSubmit(event: FormEvent) {
    event.preventDefault();
    rememberSearch(q);
    go(searchHref({ q: q.trim(), college }));
  }

  return (
    <div
      data-spotlight={hero ? undefined : true}
      className={
        hero
          ? 'flex flex-col'
          : 'rounded-2xl border border-line bg-surface p-5 shadow-[0_24px_60px_-28px_rgb(8_52_29/0.35)] sm:p-7'
      }
    >
      {!hero && (
        <>
          <h2 className="text-xl font-extrabold text-primary-800 sm:text-2xl">
            Find what you need, close to you.
          </h2>
          <p className="mt-1 text-sm text-body">
            Search by your <span className="text-accent-600">college</span>, explore listings, check
            distance and location.
          </p>
        </>
      )}

      <form
        onSubmit={handleSubmit}
        role="search"
        className={
          hero
            ? 'grid gap-2 rounded-2xl border border-white/80 bg-surface p-2 shadow-[0_24px_50px_-26px_rgb(8_52_29/0.45)] sm:grid-cols-2 2xl:grid-cols-[1.3fr_1fr_0.95fr_auto]'
            : 'mt-5 grid gap-3 md:grid-cols-2 lg:grid-cols-[0.8fr_1fr_1.5fr_auto]'
        }
      >
        <div className={`relative ${hero ? 'order-2' : ''}`}>
          <label htmlFor={cityId} className="sr-only">
            Select city
          </label>
          <Icon
            name="pin"
            className={`pointer-events-none absolute top-1/2 size-5 -translate-y-1/2 text-primary-800 ${hero ? 'left-3.5' : 'left-4'}`}
          />
          <select
            id={cityId}
            value={city}
            onChange={(event) => setCity(event.target.value)}
            className={`${field} appearance-none font-medium ${hero ? 'pr-8 pl-10' : 'pr-10 pl-12'}`}
          >
            <option value="">{hero ? 'Select City' : 'All cities'}</option>
            {cities.map((name) => (
              <option key={name} value={name}>
                {name}
              </option>
            ))}
          </select>
          <Icon
            name="chevronDown"
            className="pointer-events-none absolute top-1/2 right-4 size-4 -translate-y-1/2 text-muted"
          />
        </div>

        {/* In the hero bar the college comes first, as designed. */}
        <div className={hero ? 'order-1' : undefined}>
          <CollegePicker
            value={picked}
            onChange={setPicked}
            suggestions={suggestions}
            label="Select college"
            hideLabel
            icon="graduation"
            placeholder="Select College"
            inputClassName={`${field} ${hero ? 'pr-8 pl-10' : 'pr-10 pl-12'}`}
          />
        </div>

        <div className={hero ? 'order-3' : 'md:col-span-2 lg:col-span-1'}>
          <SearchBox
            value={q}
            onChange={setQ}
            onSubmitText={(text) => {
              rememberSearch(text);
              go(searchHref({ q: text, college }));
            }}
            onPickCategory={(slug) => go(searchHref({ category: slug, college }))}
            categories={QUICK_CATEGORIES.flatMap((chip) =>
              chip.slug ? [{ label: chip.label, icon: chip.icon, slug: chip.slug }] : [],
            )}
            className={`${field} pr-4 ${hero ? 'pl-10' : 'pl-12'}`}
          />
        </div>

        <button
          type="submit"
          className={`inline-flex items-center justify-center gap-2 bg-accent-600 px-7 text-sm font-semibold text-white shadow-md shadow-accent-600/25 transition-colors hover:bg-accent-650 md:col-span-2 lg:col-span-1 ${
            hero ? 'order-4 h-12 rounded-xl !px-5' : 'h-14 rounded-lg'
          }`}
        >
          {hero && <Icon name="search" className="size-4" />}
          Search
          <Icon name={hero ? 'arrowRight' : 'navigation'} className="size-4" />
        </button>
      </form>

      <div className={`flex flex-wrap items-center gap-x-5 gap-y-2 ${hero ? 'mt-3 px-1' : 'mt-4'}`}>
        <button
          type="button"
          onClick={locateMe}
          disabled={locating}
          aria-busy={locating || undefined}
          className="inline-flex items-center gap-1.5 text-sm font-semibold text-ink disabled:opacity-60"
        >
          <Icon name="navigation" className="size-4 text-brand" />
          <span className="link-draw">
            {locating ? 'Finding the nearest college…' : 'Use my location'}
          </span>
        </button>
        {picked && (
          <button
            type="button"
            onClick={() => setPicked(null)}
            className="text-sm text-muted hover:text-ink"
          >
            Clear college
          </button>
        )}
      </div>

      {hero ? (
        // The design's row of category tiles: icon over label, in one white strip.
        <ul
          className="mt-4 grid grid-cols-4 gap-1 rounded-2xl border border-white/80 bg-surface/95 p-2 shadow-[0_18px_40px_-28px_rgb(8_52_29/0.5)] sm:grid-cols-8"
          aria-label="Popular categories"
        >
          {QUICK_CATEGORIES.map((chip) => (
            <li key={chip.label}>
              <Link
                href={searchHref({ category: chip.slug ?? '', college })}
                className="flex flex-col items-center gap-1.5 rounded-xl px-1 py-2 text-xs font-semibold text-primary-800 transition-all hover:-translate-y-0.5 hover:bg-surface-2"
              >
                <IconChip icon={chip.icon} tone={chip.tone} size="sm" />
                {chip.label}
              </Link>
            </li>
          ))}
        </ul>
      ) : (
        <ul className="mt-5 flex flex-wrap gap-2.5" aria-label="Popular categories">
          {QUICK_CATEGORIES.map((chip) => (
            <li key={chip.label}>
              <Link
                href={searchHref({ category: chip.slug ?? '', college })}
                className="inline-flex items-center gap-2 rounded-lg border border-line bg-surface py-1.5 pr-4 pl-1.5 text-sm font-medium text-ink transition-all hover:-translate-y-0.5 hover:border-primary-200 hover:shadow-sm"
              >
                <IconChip icon={chip.icon} tone={chip.tone} size="sm" />
                {chip.label}
              </Link>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
