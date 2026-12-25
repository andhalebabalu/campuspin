import type { PlaceCard } from '@platform/contracts';
import Link from 'next/link';
import type { CSSProperties } from 'react';
import { Icon, type IconName } from '@/components/ui/icon';
import { COVERAGE } from '@/constants/brand';
import { ROUTES } from '@/constants/routes';
import { AppHomePhone } from '@/features/landing/components/hero-showcase';
import { ApkButton, Icon3D, type IconTone } from '@/features/landing/components/icon-3d';
import { Container } from '@/features/landing/components/primitives';
import { StudentCharacter } from '@/features/landing/components/student-character';

/*
 * The home page in the green "campus companion" design. Every button and tile leads to a working
 * page. Deliberate differences from the design: no "Trusted by 50K+" line, no named student reviews
 * and no store badges. CampusPin has not launched, has no reviews to show, and the Android app is
 * downloaded from this website. Real facts and the features that exist are shown instead.
 */

const pill =
  'inline-flex items-center justify-center gap-2 rounded-full px-6 font-semibold transition-[background-color,border-color,color,box-shadow] duration-150';
const pillPrimary = `${pill} h-12 bg-brand text-white shadow-[0_12px_24px_-12px_rgb(23_138_62/0.8)] hover:bg-brand-hover`;

function Eyebrow({ children }: { children: string }) {
  return (
    <span className="inline-flex w-fit items-center rounded-full bg-primary-100 px-3 py-1 text-xs font-bold text-primary-800 sm:text-sm">
      {children}
    </span>
  );
}

// ── Hero ─────────────────────────────────────────────────────────────────────────────────────────

const countFormat = new Intl.NumberFormat('en-IN');

export function CompanionHero({
  collegeCount,
  placeCount,
  collegeName,
  places,
}: {
  /** Live totals from the API (0 when it could not be reached: the line is then left out). */
  collegeCount: number;
  placeCount: number;
  /** For the app screen on the phone. */
  collegeName: string | null;
  places: PlaceCard[];
}) {
  return (
    <section
      aria-labelledby="hero-title"
      className="relative isolate -mt-[72px] overflow-hidden bg-gradient-to-b from-primary-50/80 via-surface to-surface pt-[72px]"
    >
      <span
        aria-hidden="true"
        className="absolute top-24 -left-24 -z-10 size-72 rounded-full bg-primary-100/70 blur-2xl"
      />
      <Container className="grid items-center gap-10 pt-8 pb-16 lg:grid-cols-[0.95fr_1.15fr] lg:gap-6 lg:pt-14 lg:pb-24">
        <div className="flex min-w-0 animate-fade-up flex-col gap-5">
          <span className="inline-flex w-fit items-center gap-2 rounded-full border border-primary-200 bg-surface/80 py-1.5 pr-4 pl-2 text-sm font-semibold text-primary-800 shadow-sm">
            <span className="grid size-6 place-items-center rounded-full bg-brand text-white">
              <Icon name="sparkles" className="size-3.5" />
            </span>
            Your Campus Companion
          </span>
          <h1
            id="hero-title"
            className="font-display text-[2.6rem] leading-[1.05] font-extrabold tracking-tight text-ink sm:text-6xl lg:text-[3.5rem] xl:text-[3.9rem]"
          >
            Your Complete
            <br />
            <span className="relative inline-block text-brand">
              Campus
              <svg
                aria-hidden="true"
                viewBox="0 0 300 24"
                preserveAspectRatio="none"
                className="absolute -bottom-2 left-0 h-3 w-full text-primary-300"
              >
                <path
                  d="M4 16C80 4 190 2 296 12"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="7"
                  strokeLinecap="round"
                  className="animate-draw-line [stroke-dasharray:320] [animation-delay:500ms]"
                />
              </svg>
            </span>{' '}
            Companion
          </h1>
          <p className="max-w-[34rem] text-base leading-relaxed text-body sm:text-lg">
            Discover, connect, buy, sell, print and more: messes, rooms and xerox shops near your
            college, a verified student community and offers, all in one place.
          </p>
          <div className="flex flex-wrap items-center gap-3 pt-1">
            <Link href={ROUTES.search} className={pillPrimary}>
              Explore CampusPin
              <Icon name="arrowRight" className="size-4" />
            </Link>
            <Link
              href={ROUTES.features}
              className={`${pill} group h-12 pl-2 text-ink hover:text-brand`}
            >
              <span className="grid size-10 place-items-center rounded-full bg-surface text-brand shadow-[0_8px_20px_-8px_rgb(8_52_29/0.45)] transition-transform duration-200 group-hover:scale-110">
                <Icon name="sparkles" className="size-4" />
              </span>
              See how it works
            </Link>
          </div>
          {collegeCount > 0 && (
            <div className="flex items-center gap-3 pt-2">
              <span aria-hidden="true" className="flex -space-x-2">
                {(['green', 'blue', 'orange', 'violet'] as const).map((tone, index) => (
                  <Icon3D
                    key={tone}
                    tone={tone}
                    name={(['graduation', 'pin', 'printer', 'chats'] as const)[index] ?? 'pin'}
                    className="!size-9 !rounded-full ring-2 ring-white [&_svg]:!size-4"
                  />
                ))}
              </span>
              <p className="text-sm leading-snug text-body">
                <strong className="font-bold text-ink">
                  {countFormat.format(collegeCount)}+ colleges
                </strong>
                {placeCount > 0 && <> and {countFormat.format(placeCount)}+ places</>}
                <br />
                across {COVERAGE}
              </p>
            </div>
          )}
        </div>

        <HeroVisual collegeName={collegeName} places={places} />
      </Container>
    </section>
  );
}

/**
 * The hero picture: a student in a CampusPin hoodie (public/images/hero/student-campuspin.webp, cut
 * out on a transparent background) with the app's real home screen floating beside them.
 */
function HeroVisual({ collegeName, places }: { collegeName: string | null; places: PlaceCard[] }) {
  return (
    <div className="relative mx-auto aspect-[1/0.92] w-full max-w-[36rem] animate-fade-up [animation-delay:120ms] lg:max-w-none">
      <span
        aria-hidden="true"
        className="absolute inset-x-[4%] top-[14%] bottom-[2%] rounded-[46%_54%_50%_50%] bg-gradient-to-br from-primary-200 via-primary-100 to-primary-50"
      />
      {/* eslint-disable-next-line @next/next/no-img-element -- one static, already-optimised picture */}
      <img
        src="/images/hero/student-campuspin.webp"
        width={900}
        height={947}
        alt="A smiling student in a CampusPin hoodie looking at the CampusPin app on a phone"
        fetchPriority="high"
        decoding="async"
        className="absolute bottom-0 left-0 h-full w-auto max-w-[78%] object-contain object-bottom drop-shadow-[0_24px_30px_rgb(8_52_29/0.25)]"
        style={{
          maskImage:
            'linear-gradient(to top, transparent 0, #000 9%), linear-gradient(to right, transparent 0, #000 8%)',
          maskComposite: 'intersect',
          WebkitMaskImage:
            'linear-gradient(to top, transparent 0, #000 9%), linear-gradient(to right, transparent 0, #000 8%)',
          WebkitMaskComposite: 'source-in',
        }}
      />
      <div className="absolute top-[4%] right-0 origin-top-right scale-[0.6] min-[480px]:scale-[0.8] sm:scale-100">
        <div className="phone-float h-[29rem] w-[14rem]">
          <AppHomePhone collegeName={collegeName} places={places} className="h-full" />
        </div>
      </div>
    </div>
  );
}

// ── Feature cards ────────────────────────────────────────────────────────────────────────────────

const FEATURES: { icon: IconName; tone: IconTone; label: string; note: string; href: string }[] = [
  {
    icon: 'cart',
    tone: 'violet',
    label: 'Buy & Sell',
    note: 'Books, gadgets & more',
    href: ROUTES.marketplace,
  },
  {
    icon: 'printer',
    tone: 'blue',
    label: 'Quick Print',
    note: 'Xerox & print near you',
    href: `${ROUTES.search}?category=xerox`,
  },
  {
    icon: 'pin',
    tone: 'green',
    label: 'Nearby Places',
    note: 'Cafés, mess & more',
    href: ROUTES.search,
  },
  {
    icon: 'chats',
    tone: 'pink',
    label: 'Community',
    note: 'Ask, share & connect',
    href: ROUTES.community,
  },
  {
    icon: 'bed',
    tone: 'amber',
    label: 'Room / PG',
    note: 'Find your stay',
    href: `${ROUTES.search}?category=accommodation`,
  },
  {
    icon: 'file',
    tone: 'teal',
    label: 'Digital Portfolio',
    note: 'Your CV as a link',
    href: ROUTES.mePortfolio,
  },
  {
    icon: 'tag',
    tone: 'orange',
    label: 'Student Offers',
    note: 'Deals near campus',
    href: ROUTES.offers,
  },
];

export function FeatureStrip() {
  return (
    <section aria-labelledby="features-title" className="relative z-10 -mt-8">
      <Container className="flex flex-col items-center gap-6">
        <div className="flex flex-col items-center gap-1 text-center">
          <span className="flex items-center gap-3 text-sm font-bold text-brand">
            <span aria-hidden="true" className="h-0.5 w-6 rounded-full bg-brand" />
            Explore CampusPin
            <span aria-hidden="true" className="h-0.5 w-6 rounded-full bg-brand" />
          </span>
          <h2
            id="features-title"
            className="font-display text-2xl font-extrabold text-ink sm:text-3xl"
          >
            Everything You Need, Right Here!
          </h2>
        </div>
        <ul className="grid w-full grid-cols-2 gap-3 sm:grid-cols-4 lg:grid-cols-7">
          {FEATURES.map((feature, index) => (
            <li
              key={feature.label}
              data-reveal
              style={{ '--reveal-delay': `${index * 60}ms` } as CSSProperties}
              className={index === FEATURES.length - 1 ? 'col-span-2 sm:col-span-1' : undefined}
            >
              <Link
                href={feature.href}
                className="group flex h-full flex-col items-center gap-2.5 rounded-3xl border border-line bg-surface px-3 pt-5 pb-4 text-center shadow-[0_18px_36px_-30px_rgb(8_52_29/0.55)] transition-[transform,box-shadow,border-color] duration-300 ease-brand hover:-translate-y-1.5 hover:border-primary-200 hover:shadow-[0_26px_44px_-28px_rgb(8_52_29/0.55)]"
              >
                <Icon3D name={feature.icon} tone={feature.tone} />
                <span className="flex flex-col gap-0.5">
                  <span className="font-display text-[0.95rem] font-bold text-ink">
                    {feature.label}
                  </span>
                  <span className="text-xs text-muted">{feature.note}</span>
                </span>
                <span className="mt-auto grid size-8 place-items-center rounded-full bg-primary-100 text-brand transition-[background-color,color,transform] duration-200 group-hover:translate-x-0.5 group-hover:bg-brand group-hover:text-white">
                  <Icon name="arrowRight" className="size-4" />
                </span>
              </Link>
            </li>
          ))}
        </ul>
      </Container>
    </section>
  );
}

// ── Why CampusPin + the student companion card ───────────────────────────────────────────────────

const WHY_POINTS = [
  'Find local services & amenities',
  'Explore the buy & sell marketplace',
  'Print notes at a xerox shop near you',
  'Be part of your campus community',
];

export function WhyCompanionSection({
  collegeName,
  places,
}: {
  collegeName: string | null;
  places: PlaceCard[];
}) {
  return (
    <section aria-labelledby="why-title" className="section-y">
      <Container className="grid items-center gap-10 lg:grid-cols-[1fr_0.8fr_1.1fr] lg:gap-8">
        <div data-reveal className="flex flex-col gap-5">
          <span className="flex items-center gap-3 text-sm font-bold text-brand">
            <span aria-hidden="true" className="h-0.5 w-6 rounded-full bg-brand" />
            Why CampusPin?
          </span>
          <h2
            id="why-title"
            className="font-display text-3xl leading-tight font-extrabold text-ink sm:text-4xl"
          >
            Because College Life is Better{' '}
            <span className="relative inline-block text-brand">
              Together!
              <svg
                aria-hidden="true"
                viewBox="0 0 200 14"
                preserveAspectRatio="none"
                className="absolute -bottom-2 left-0 h-2.5 w-full text-primary-300"
              >
                <path
                  d="M3 10C60 3 140 2 197 7"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="5"
                  strokeLinecap="round"
                />
              </svg>
            </span>
          </h2>
          <ul className="flex flex-col gap-3">
            {WHY_POINTS.map((point) => (
              <li
                key={point}
                className="flex items-center gap-3 text-[0.95rem] font-medium text-ink"
              >
                <span className="grid size-6 shrink-0 place-items-center rounded-full bg-brand text-white shadow-[0_6px_12px_-6px_rgb(23_138_62/0.9)]">
                  <Icon name="check" className="size-3.5" />
                </span>
                {point}
              </li>
            ))}
          </ul>
          <Link href={ROUTES.register} className={`${pillPrimary} w-fit`}>
            Join CampusPin
            <Icon name="arrowRight" className="size-4" />
          </Link>
        </div>

        <div
          data-reveal
          style={{ '--reveal-delay': '120ms' } as CSSProperties}
          className="relative mx-auto hidden h-[30rem] w-full max-w-[16rem] lg:block"
        >
          <span
            aria-hidden="true"
            className="absolute inset-x-[-20%] top-[12%] bottom-[8%] rounded-[45%_55%_50%_50%] bg-gradient-to-br from-primary-200 to-primary-50"
          />
          <div className="phone-float relative h-full">
            <AppHomePhone collegeName={collegeName} places={places} className="h-full" />
          </div>
        </div>

        <div
          data-reveal
          style={{ '--reveal-delay': '200ms' } as CSSProperties}
          className="relative isolate overflow-hidden rounded-[2rem] bg-gradient-to-br from-primary-100 via-primary-50 to-surface p-7 shadow-[0_30px_60px_-40px_rgb(8_52_29/0.6)] ring-1 ring-primary-200/70 sm:p-9"
        >
          <span
            aria-hidden="true"
            className="absolute -top-16 -right-16 -z-10 size-64 rounded-full bg-primary-200/70"
          />
          <div className="grid grid-cols-[1fr_auto] items-start gap-2">
            <div className="flex flex-col gap-3 pt-1">
              <h3 className="font-display text-[1.65rem] leading-[1.1] font-extrabold !text-primary-800 sm:text-[1.9rem]">
                A Smart Student Companion
              </h3>
              <p className="font-semibold text-ink">Smarter. Easier. Better.</p>
            </div>
            <StudentCharacter className="-mt-3 -mr-4 h-44 w-auto sm:h-52" />
          </div>
          <ul className="mt-3 flex flex-col gap-2 text-sm font-medium text-ink">
            {['Stay updated', 'Find what you need', 'Make campus life easy'].map((point) => (
              <li key={point} className="flex items-center gap-2">
                <Icon name="check" className="size-4 text-brand" />
                {point}
              </li>
            ))}
          </ul>
          <ApkButton className="mt-5 w-fit" />
        </div>
      </Container>
    </section>
  );
}

// ── Community ────────────────────────────────────────────────────────────────────────────────────

const COMMUNITY_POINTS = [
  'Ask questions & get answers',
  'Share updates & moments',
  'Find your people',
  'Stay informed',
];

export function CommunitySection() {
  return (
    <section
      aria-labelledby="community-title"
      className="section-y relative overflow-hidden bg-gradient-to-b from-surface via-primary-50/60 to-surface"
    >
      <Container className="grid items-center gap-12 lg:grid-cols-2">
        {/* The owner's picture of students talking around a phone. */}
        <div data-reveal className="relative isolate mx-auto w-full max-w-[36rem]">
          <span
            aria-hidden="true"
            className="absolute inset-[10%] -z-10 rounded-full bg-gradient-to-br from-primary-200/80 via-primary-100/70 to-transparent"
          />
          <div className="about-parallax">
            {/* eslint-disable-next-line @next/next/no-img-element -- one static, already-optimised picture */}
            <img
              src="/images/hero/community-students.webp"
              width={900}
              height={939}
              alt="Illustration of four students chatting, one showing the CampusPin community on a phone, with a college pin, a verified badge and chat bubbles around them"
              loading="lazy"
              decoding="async"
              className="phone-float h-auto w-full"
            />
          </div>
        </div>

        <div className="flex flex-col gap-5">
          <Eyebrow>Campus Community</Eyebrow>
          <h2
            id="community-title"
            className="font-display text-3xl leading-tight font-extrabold text-ink sm:text-4xl"
          >
            Connect with
            <br />
            Fellow Students
          </h2>
          <p className="max-w-md text-base leading-relaxed text-body">
            Share your thoughts, ask questions, and be a part of your college&rsquo;s CampusPin
            community. Only verified students of the college can post.
          </p>
          <ul className="grid gap-3 sm:grid-cols-2">
            {COMMUNITY_POINTS.map((point) => (
              <li key={point} className="flex items-center gap-2.5 text-sm font-semibold text-ink">
                <span className="grid size-5 place-items-center rounded-full bg-brand text-white">
                  <Icon name="check" className="size-3" />
                </span>
                {point}
              </li>
            ))}
          </ul>
          <Link
            href={ROUTES.community}
            className={`${pill} h-11 w-fit bg-primary-900 text-sm text-white hover:bg-primary-800`}
          >
            Join Community
            <Icon name="arrowRight" className="size-4" />
          </Link>
        </div>
      </Container>
    </section>
  );
}
