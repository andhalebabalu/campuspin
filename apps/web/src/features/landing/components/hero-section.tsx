import type { CollegeCard, PlaceCard } from '@platform/contracts';
import Link from 'next/link';
import { Tilt } from '@/components/motion/tilt';
import { Icon, type IconName } from '@/components/ui/icon';
import { COVERAGE } from '@/constants/brand';
import { ROUTES } from '@/constants/routes';
import { CampusSearch } from '@/features/landing/components/campus-search';
import { HeroShowcase } from '@/features/landing/components/hero-showcase';
import { Container, CTA_CLASSES } from '@/features/landing/components/primitives';

export interface HeroStats {
  colleges: number | null;
  places: number | null;
}

/** 4693 → "4,600+", 750 → "750+": a floor that stays true as the numbers grow. */
function atLeast(value: number): string {
  const step = value >= 1000 ? 100 : value >= 100 ? 50 : 10;
  return `${(Math.floor(value / step) * step || value).toLocaleString('en-IN')}+`;
}

function Stat({ icon, value, label }: { icon: IconName; value: string; label: string }) {
  return (
    <div className="flex flex-col items-start gap-1.5 sm:flex-row sm:items-center sm:gap-3 sm:border-l sm:border-line sm:pl-7 sm:first:border-l-0 sm:first:pl-0 lg:gap-2 lg:pl-4 xl:gap-3 xl:pl-7">
      <Icon
        name={icon}
        className="size-7 shrink-0 text-primary-700 sm:size-8 lg:size-6 xl:size-8"
      />
      <span className="flex flex-col leading-tight">
        <span className="font-display text-xl font-extrabold text-ink tabular-nums sm:text-2xl lg:text-xl xl:text-2xl">
          {value}
        </span>
        <span className="text-xs text-body sm:text-sm">{label}</span>
      </span>
    </div>
  );
}

/** The design's soft green wave along the bottom of the hero. */
function HeroWave() {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 1440 160"
      preserveAspectRatio="none"
      // Hangs a little below the stats, into the gap above the search card.
      style={{ bottom: '-3.5rem' }}
      className="pointer-events-none absolute inset-x-0 -z-10 h-24 w-full sm:h-32"
    >
      <path d="M0 112C240 40 520 24 780 70s470 78 660 10v80H0Z" className="fill-accent-50" />
      <path
        d="M0 128C260 66 540 58 800 98s450 54 640-2"
        className="fill-none stroke-accent-400/50"
        strokeWidth="3"
      />
    </svg>
  );
}

export function HeroSection({
  colleges,
  stats,
  places,
}: {
  colleges: CollegeCard[];
  stats: HeroStats;
  /** Real places with photos, shown inside the phone. */
  places: PlaceCard[];
}) {
  return (
    <section
      aria-labelledby="hero-title"
      // Starts under the transparent header (72px), so the soft background runs behind it.
      className="hero-bg relative isolate -mt-[72px] overflow-hidden pt-[72px]"
    >
      {/* Stock campus photo (CREDITS.md), faded in from the right behind the phone. */}
      {/* eslint-disable-next-line @next/next/no-img-element -- static stock photo with an 800 px copy */}
      <img
        src="/images/hero/campus-800.jpg"
        srcSet="/images/hero/campus-800.jpg 800w, /images/hero/campus.jpg 1600w"
        sizes="60vw"
        alt=""
        fetchPriority="low"
        decoding="async"
        className="hero-campus pointer-events-none absolute inset-y-0 right-0 -z-20 hidden h-full w-[64%] object-cover opacity-35 lg:block"
      />
      <div className="relative isolate">
        <HeroWave />
        <Container className="grid items-center gap-10 pt-10 pb-12 lg:grid-cols-[1.05fr_1fr] lg:gap-6 lg:pt-16">
          <div className="flex min-w-0 animate-fade-up flex-col gap-6">
            <span className="inline-flex w-fit items-center gap-2 rounded-full border border-accent-400/30 bg-accent-50/90 px-3.5 py-1.5 text-sm font-semibold text-ink shadow-sm">
              <span className="size-2.5 rounded-full bg-accent-600" aria-hidden="true" />
              <span className="prelaunch-only">Launching 1 Jan 2027 · {COVERAGE}</span>
              <span className="launched-only">Now open in {COVERAGE}</span>
              <Icon name="pin" className="size-4 text-accent-600" />
            </span>
            <h1
              id="hero-title"
              className="text-[2.6rem] leading-[1.04] font-extrabold tracking-tight !text-primary-800 sm:text-[3.4rem] lg:text-[2.75rem] xl:text-[3.5rem]"
            >
              <span className="relative sm:whitespace-nowrap">
                Everything you need
                {/* The design's little burst of light by the first line. */}
                <svg
                  aria-hidden="true"
                  viewBox="0 0 40 40"
                  className="absolute -top-3 -right-9 hidden size-9 text-amber-600 sm:block"
                >
                  <path
                    d="M8 20 3 14M17 12l-2-9M27 15l6-7M24 26l12-2"
                    stroke="currentColor"
                    strokeWidth="3.5"
                    strokeLinecap="round"
                  />
                </svg>
              </span>
              <br />
              around your
              <br />
              <span className="relative inline-block text-accent-600">
                campus.
                <svg
                  aria-hidden="true"
                  viewBox="0 0 300 24"
                  preserveAspectRatio="none"
                  className="absolute -bottom-3 left-[6%] h-3.5 w-[88%] text-amber-600/80"
                >
                  <path
                    d="M4 18C70 6 170 2 296 12"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="6"
                    strokeLinecap="round"
                  />
                </svg>
              </span>
            </h1>
            <p className="max-w-[36rem] text-base leading-relaxed text-body sm:text-[1.2rem]">
              Messes, rooms, libraries, xerox shops and cafés near your college, with distance,
              prices and timings. Plus a verified student community and a campus buy &amp; sell.
            </p>
            <div className="flex flex-wrap gap-3">
              <Link
                href={ROUTES.search}
                data-magnetic
                className={`${CTA_CLASSES} !h-14 !px-7 !text-base shadow-[0_14px_30px_-12px_rgb(31_122_46/0.7)]`}
              >
                <Icon name="search" className="size-5" />
                Explore Now
                <Icon name="arrowRight" className="size-5" />
              </Link>
              <Link
                href={ROUTES.registerBusiness}
                className="btn-secondary !h-14 !border-white !bg-surface !px-7 !text-base shadow-[0_14px_30px_-16px_rgb(4_35_73/0.35)]"
              >
                <Icon name="store" className="size-5 text-primary-700" />
                List Your Property
              </Link>
            </div>

            {/* Three across on a phone, a row with room to breathe from 640px. */}
            <div className="grid grid-cols-3 gap-3 pt-1 sm:flex sm:flex-wrap sm:items-center sm:gap-x-7 sm:gap-y-4 lg:flex-nowrap lg:gap-x-4 xl:gap-x-7">
              {stats.places !== null && stats.places > 0 && (
                <Stat icon="store" value={atLeast(stats.places)} label="Nearby Places" />
              )}
              {stats.colleges !== null && stats.colleges > 0 && (
                <Stat icon="graduation" value={atLeast(stats.colleges)} label="Colleges" />
              )}
              <Stat icon="pin" value="3" label="Districts Covered" />
            </div>
          </div>

          {/* Decoration only: below 1024px it would push the search a screen down. */}
          <div data-hero-visual className="hidden lg:block">
            <Tilt max={4}>
              <HeroShowcase collegeName={colleges[0]?.name ?? null} places={places} />
            </Tilt>
          </div>
        </Container>
      </div>

      <Container className="relative animate-fade-up pb-14 [animation-delay:300ms]">
        <CampusSearch colleges={colleges} />
      </Container>
    </section>
  );
}
