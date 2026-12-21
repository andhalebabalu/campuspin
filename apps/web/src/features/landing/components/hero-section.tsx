import type { CollegeCard } from '@platform/contracts';
import type { CSSProperties } from 'react';
import Link from 'next/link';
import { Tilt } from '@/components/motion/tilt';
import { Icon, type IconName } from '@/components/ui/icon';
import { COVERAGE } from '@/constants/brand';
import { ROUTES } from '@/constants/routes';
import { CampusSearch } from '@/features/landing/components/campus-search';
import { JoinWaitlistButton } from '@/features/site-access/components/join-waitlist-button';
import { HeroPhone } from '@/features/landing/components/device-mockups';
import {
  Container,
  CTA_CLASSES,
  CTA_OUTLINE_CLASSES,
  IconChip,
} from '@/features/landing/components/primitives';
import { HERO_MAP_LABELS } from '@/features/landing/lib/landing-content';
import { searchHref } from '@/features/search/lib/search-filters';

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
    <div className="flex flex-col items-start gap-1.5 sm:flex-row sm:items-center sm:gap-2.5">
      <span className="flex size-9 shrink-0 items-center justify-center rounded-full bg-brand-tint text-ink sm:size-10">
        <Icon name={icon} className="size-5" />
      </span>
      <span className="flex flex-col leading-tight">
        <span className="font-display text-lg font-extrabold text-ink tabular-nums">{value}</span>
        <span className="text-xs text-muted">{label}</span>
      </span>
    </div>
  );
}

/**
 * Right half of the hero: the phone, with the five kinds of place a student looks for floating
 * around it at their distance from the gate. Faint rings behind it stand for that distance.
 */
function HeroVisual() {
  return (
    <div className="relative mx-auto aspect-square w-full max-w-[34rem]">
      <div aria-hidden="true" className="absolute inset-0 flex items-center justify-center">
        {[100, 74, 48].map((size) => (
          <span
            key={size}
            className="absolute rounded-full border border-primary-100"
            style={{ width: `${size}%`, height: `${size}%` }}
          />
        ))}
        <span className="absolute size-[46%] rounded-full bg-brand-tint blur-2xl" />
      </div>

      <div data-hero-phone className="absolute inset-y-[4%] left-1/2 w-[48%] -translate-x-1/2">
        <HeroPhone className="size-full" />
      </div>

      {HERO_MAP_LABELS.map((pin, index) => (
        <Link
          key={pin.label}
          href={searchHref({ category: pin.slug })}
          style={
            {
              left: `${pin.x}%`,
              top: `${pin.y}%`,
              '--bob-duration': `${4 + (index % 3)}s`,
              '--bob-delay': `${index * -0.9}s`,
            } as CSSProperties
          }
          className="hero-chip absolute z-10 hidden -translate-x-1/2 -translate-y-1/2 items-center gap-2 rounded-full border border-border bg-surface py-1.5 pr-3.5 pl-1.5 shadow-lg transition-colors duration-150 hover:border-brand/40 sm:flex"
        >
          <IconChip icon={pin.icon} size="sm" className="!rounded-full" />
          <span className="flex flex-col leading-tight">
            <span className="text-xs font-bold text-ink">{pin.label}</span>
            <span className="text-[11px] text-muted">{pin.distance}</span>
          </span>
        </Link>
      ))}
    </div>
  );
}

export function HeroSection({ colleges, stats }: { colleges: CollegeCard[]; stats: HeroStats }) {
  return (
    <section
      aria-labelledby="hero-title"
      // Starts under the transparent header (72px), so the soft background runs behind it.
      className="hero-bg relative isolate -mt-[72px] overflow-hidden pt-[72px]"
    >
      <Container className="grid items-center gap-10 pt-10 pb-12 lg:grid-cols-[1.05fr_1fr] lg:gap-6 lg:pt-16">
        <div className="flex min-w-0 animate-fade-up flex-col gap-6">
          <span className="inline-flex w-fit items-center gap-2 rounded-full border border-border bg-surface/90 px-3 py-1 text-xs font-semibold text-ink shadow-sm">
            <span className="size-2 rounded-full bg-brand" aria-hidden="true" />
            <span className="prelaunch-only">Launching 1 Jan 2027 · {COVERAGE}</span>
            <span className="launched-only">Now open in {COVERAGE}</span>
          </span>
          <h1
            id="hero-title"
            className="text-[2.5rem] leading-[1.06] font-extrabold tracking-tight text-ink sm:text-5xl lg:text-[3.6rem]"
          >
            <span className="sm:whitespace-nowrap">Everything you need</span>
            <br />
            around your
            <br />
            <span className="text-accent-600">campus.</span>
          </h1>
          <p className="max-w-[34rem] text-base leading-relaxed text-body sm:text-lg">
            Messes, rooms, libraries, xerox shops and cafés near your college, with distance, prices
            and timings. Plus a verified student community and a campus buy &amp; sell.
          </p>
          <div className="flex flex-wrap gap-3">
            <Link href={ROUTES.register} data-magnetic className={`launched-only ${CTA_CLASSES}`}>
              Get started free
            </Link>
            <JoinWaitlistButton />
            <Link href={ROUTES.features} className={CTA_OUTLINE_CLASSES}>
              Explore Features
              <Icon name="arrowRight" className="size-4" />
            </Link>
          </div>

          {/* Three across on a phone, a row with room to breathe from 640px. */}
          <div className="grid grid-cols-3 gap-3 pt-1 sm:flex sm:flex-wrap sm:items-center sm:gap-x-7 sm:gap-y-4">
            {stats.places !== null && stats.places > 0 && (
              <Stat icon="store" value={atLeast(stats.places)} label="Nearby Places" />
            )}
            {stats.colleges !== null && stats.colleges > 0 && (
              <Stat icon="graduation" value={atLeast(stats.colleges)} label="Colleges" />
            )}
            <Stat icon="pin" value="3" label="Districts covered" />
          </div>
        </div>

        {/* Decoration only: below 1024px it would push the search a screen down. */}
        <div data-hero-visual className="hidden lg:block">
          <Tilt max={6}>
            <HeroVisual />
          </Tilt>
        </div>
      </Container>

      <Container className="relative animate-fade-up pb-14 [animation-delay:300ms]">
        <CampusSearch colleges={colleges} />
      </Container>
    </section>
  );
}
