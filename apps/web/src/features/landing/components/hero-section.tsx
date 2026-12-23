import type { CollegeCard, PlaceCard } from '@platform/contracts';
import { Tilt } from '@/components/motion/tilt';
import { CampusSearch } from '@/features/landing/components/campus-search';
import { HeroShowcase } from '@/features/landing/components/hero-showcase';
import { Container, ScriptNote } from '@/features/landing/components/primitives';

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
  places,
}: {
  colleges: CollegeCard[];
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
        <Container className="grid items-center gap-10 pt-10 pb-12 hero-grid lg:gap-5 lg:pt-14">
          <div className="flex min-w-0 animate-fade-up flex-col gap-6">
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
            <div className="animate-fade-up [animation-delay:200ms]">
              <CampusSearch colleges={colleges} variant="hero" />
            </div>
          </div>

          {/* Decoration only: below 1024px it would push the search a screen down. */}
          <div data-hero-visual className="relative hidden lg:block">
            <ScriptNote className="absolute -right-6 bottom-[3%] z-20 rotate-[-10deg] !text-[1.35rem] xl:-right-10">
              Campus Life
              <br />
              Made Easy!
            </ScriptNote>
            <Tilt max={4}>
              <HeroShowcase collegeName={colleges[0]?.name ?? null} places={places} />
            </Tilt>
          </div>
        </Container>
      </div>
    </section>
  );
}
