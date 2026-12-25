import type { Metadata } from 'next';
import Link from 'next/link';
import { Icon, type IconName } from '@/components/ui/icon';
import { BRAND } from '@/constants/brand';
import { CONTACT_EMAIL } from '@/constants/legal';
import { ROUTES } from '@/constants/routes';
import type { CSSProperties } from 'react';
import { Icon3D } from '@/features/landing/components/icon-3d';
import { Container } from '@/features/landing/components/primitives';
import { ClosingCta, Heading } from '@/features/marketing/components/blocks';
import { MarketingHero } from '@/features/marketing/components/marketing-hero';
import { categoriesService } from '@/services/categories.service';
import { collegesService } from '@/services/colleges.service';
import { placesService } from '@/services/places.service';

export const metadata: Metadata = {
  title: 'About',
  description: `Why ${BRAND.name} exists, where it works and how listings are kept honest.`,
};

const VALUES = [
  {
    icon: 'graduation' as const,
    tone: 'blue' as const,
    title: 'Students first',
    body: 'Every feature starts with a real student problem: a new city, a tight budget, no time.',
  },
  {
    icon: 'shield' as const,
    tone: 'green' as const,
    title: 'Honest by default',
    body: 'Verified means staff checked it. Open-map places say unverified. Sample content says sample.',
  },
  {
    icon: 'store' as const,
    tone: 'orange' as const,
    title: 'Good for local shops',
    body: 'The mess owner and the xerox uncle get the same tools as a big chain, free to start.',
  },
  {
    icon: 'heart' as const,
    tone: 'pink' as const,
    title: 'Community powered',
    body: 'Students suggest the places they know and review the ones they use.',
  },
];

const HONEST = [
  {
    icon: 'globe' as const,
    tone: 'teal' as const,
    title: 'Real data, credited',
    body: 'Colleges come from official government lists; nearby places from OpenStreetMap, credited on every page.',
  },
  {
    icon: 'userCheck' as const,
    tone: 'blue' as const,
    title: 'Checked by people',
    body: 'Staff review businesses, student verifications and suggested places by hand.',
  },
  {
    icon: 'flag' as const,
    tone: 'pink' as const,
    title: 'Easy to report',
    body: 'Something wrong in a listing, a review or a post? Report it and staff take a look.',
  },
];

/** How CampusPin grew, as the mission text tells it. */
const JOURNEY: Array<{ icon: IconName; title: string; body: string }> = [
  {
    icon: 'globe',
    title: 'Five regions',
    body: 'Pune, Navi Mumbai, Nashik, Ahilyanagar (Ahmednagar) and Chhatrapati Sambhajinagar (Aurangabad), from the official college lists.',
  },
  {
    icon: 'graduation',
    title: 'College by college',
    body: 'The places around each college, with the distance from its gate.',
  },
  {
    icon: 'store',
    title: 'Local businesses on board',
    body: 'A page and the tools to serve students, free to start.',
  },
];

const CONTACTS = [
  {
    href: ROUTES.contact,
    icon: 'mail' as const,
    tone: 'green' as const,
    title: 'Contact us',
    body: 'Questions, feedback or a college we are missing.',
  },
  {
    href: ROUTES.grievance,
    icon: 'shield' as const,
    tone: 'blue' as const,
    title: 'Grievance Officer',
    body: 'A complaint about a listing, a review or your account.',
  },
  {
    href: ROUTES.suggestPlace,
    icon: 'plus' as const,
    tone: 'orange' as const,
    title: 'Suggest a place',
    body: 'Know a mess, PG or shop near your college? Add it.',
  },
];

const reveal = (index: number) => ({ '--reveal-delay': `${index * 80}ms` }) as CSSProperties;

/** A row of college names that scrolls sideways (paused on hover; still under reduced motion). */
function CollegeMarquee({ names, reverse = false }: { names: string[]; reverse?: boolean }) {
  if (names.length === 0) return null;
  const row = (hidden: boolean) => (
    <ul aria-hidden={hidden || undefined} className="flex shrink-0 gap-3 pr-3">
      {names.map((name) => (
        <li
          key={name}
          className="inline-flex items-center gap-2 rounded-full bg-surface py-1.5 pr-4 pl-1.5 text-sm font-semibold whitespace-nowrap text-ink shadow-xs ring-1 ring-border"
        >
          <span className="grid size-7 place-items-center rounded-full bg-primary-50 text-primary-700">
            <Icon name="graduation" className="size-3.5" />
          </span>
          {name}
        </li>
      ))}
    </ul>
  );
  return (
    <div className="group relative overflow-hidden [mask-image:linear-gradient(to_right,transparent,black_8%,black_92%,transparent)]">
      <div
        className={`flex w-max animate-marquee group-hover:[animation-play-state:paused] ${reverse ? '[animation-direction:reverse]' : ''}`}
      >
        {row(false)}
        {row(true)}
      </div>
    </div>
  );
}

/**
 * The owner's picture of five students around a phone showing CampusPin, standing on a green
 * panel, with two small cards floating over it (the numbers are in the stats row just below). The picture is cut off at the bottom, so it
 * fades out there.
 */
function AboutHeroVisual() {
  return (
    <div className="relative isolate mx-auto w-full max-w-[40rem] pt-6">
      <div
        aria-hidden="true"
        className="absolute inset-x-[4%] top-[22%] bottom-0 -z-10 overflow-hidden rounded-t-[3rem] bg-linear-to-b from-primary-200 via-primary-100 to-transparent"
      >
        <span className="absolute -top-16 -right-10 size-48 rounded-full bg-surface/40" />
        <span className="absolute top-1/3 -left-12 size-32 rounded-full bg-surface/30" />
      </div>
      {/* eslint-disable-next-line @next/next/no-img-element -- one static, already-optimised picture */}
      <img
        src="/images/hero/about-hero-students.webp"
        width={1100}
        height={647}
        alt="Five smiling college students gathered around a phone showing the CampusPin app, one with a laptop"
        fetchPriority="high"
        decoding="async"
        className="h-auto w-full [mask-image:linear-gradient(to_bottom,black_80%,transparent)]"
      />
      <span className="phone-float absolute top-[8%] left-0 flex items-center gap-2.5 rounded-2xl bg-surface py-2 pr-4 pl-2 shadow-[0_20px_40px_-18px_rgb(8_52_29/0.5)] ring-1 ring-border">
        <Icon3D name="heart" tone="pink" className="!size-10 [&_svg]:!size-5" />
        <span className="flex flex-col leading-tight">
          <span className="text-sm font-bold text-ink">Free for students</span>
          <span className="text-xs text-muted">to search, save &amp; join in</span>
        </span>
      </span>
      <span
        className="phone-float absolute right-0 bottom-[14%] flex items-center gap-2 rounded-full bg-surface py-1.5 pr-3.5 pl-1.5 text-sm font-semibold text-ink shadow-[0_20px_40px_-18px_rgb(8_52_29/0.5)] ring-1 ring-border"
        style={{ animationDelay: '-2s' }}
      >
        <Icon3D name="shield" tone="blue" className="!size-8 !rounded-full [&_svg]:!size-4" />
        Verified students only
      </span>
    </div>
  );
}

export default async function AboutPage() {
  const [colleges, places, categories, popular] = await Promise.all([
    collegesService.list({ limit: 1 }).catch(() => null),
    placesService.list({ limit: 1 }).catch(() => null),
    categoriesService.list().catch(() => null),
    collegesService.list({ sort: 'popular', limit: 30 }).catch(() => null),
  ]);
  const categoryCount =
    categories?.data.reduce((sum, group) => sum + group.children.length, 0) ?? 0;
  const names = (popular?.data ?? []).map((college) => college.shortName || college.name);

  return (
    <main className="flex-1">
      <MarketingHero
        eyebrow="About CampusPin"
        eyebrowIcon="heart"
        title="Built for students. Powered by community."
        highlight={['students', 'community']}
        lead="Moving to a new college means a new city: where to eat, where to stay, where to print, who to ask. CampusPin puts all of it around your college, in one place."
        primary={{ href: ROUTES.search, label: 'Explore your campus' }}
        secondary={{ href: ROUTES.forStudents, label: 'What students get' }}
        visual={<AboutHeroVisual />}
      />

      <section className="py-8">
        <Container className="grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-4">
          {(
            [
              {
                icon: 'graduation',
                tone: 'green',
                value: colleges?.meta?.total ?? 0,
                plus: true,
                label: 'colleges',
              },
              {
                icon: 'pin',
                tone: 'orange',
                value: places?.meta?.total ?? 0,
                plus: true,
                label: 'places around them',
              },
              {
                icon: 'layers',
                tone: 'violet',
                value: categoryCount,
                plus: true,
                label: 'kinds of places',
              },
              {
                icon: 'globe',
                tone: 'blue',
                value: 5,
                plus: false,
                label: 'regions: Pune, Navi Mumbai, Nashik, Ahilyanagar & Sambhajinagar',
              },
            ] satisfies Array<{
              icon: IconName;
              tone: 'green' | 'orange' | 'violet' | 'blue';
              value: number;
              plus: boolean;
              label: string;
            }>
          ).map((stat, index) => (
            <div
              key={stat.label}
              data-reveal
              style={reveal(index)}
              className="flex items-center gap-3 rounded-2xl bg-surface p-4 shadow-[0_10px_30px_-20px_rgb(8_52_29/0.35)] ring-1 ring-border sm:gap-4 sm:p-5"
            >
              <Icon3D name={stat.icon} tone={stat.tone} className="shrink-0" />
              <div className="min-w-0">
                <p className="font-display text-2xl leading-tight font-extrabold text-ink sm:text-3xl">
                  {stat.value.toLocaleString('en-IN')}
                  {stat.plus && stat.value > 0 && <span className="text-brand">+</span>}
                </p>
                <p className="text-xs text-muted sm:text-sm">{stat.label}</p>
              </div>
            </div>
          ))}
        </Container>
      </section>

      <section className="py-12 lg:py-20">
        <Container className="grid items-center gap-10 lg:grid-cols-[1fr_1.1fr] lg:gap-16">
          <div className="flex flex-col gap-5">
            <Heading
              eyebrow="Our mission"
              title={
                <>
                  Make every campus feel like <span className="text-brand">home</span> from day one.
                </>
              }
            />
            <div
              data-reveal
              className="flex flex-col gap-4 text-base leading-relaxed text-body sm:text-lg"
            >
              <p>
                Seniors know the good mess, the honest PG owner and the xerox shop that binds in ten
                minutes. Freshers don&rsquo;t. CampusPin is that senior, for everyone.
              </p>
              <p>
                We started in Pune, Navi Mumbai, Nashik, Ahilyanagar and Chhatrapati Sambhajinagar,
                college by college, with the places around each one and the distance from its gate.
                Local businesses get a page and the tools to serve students, free to start.
              </p>
            </div>
          </div>

          <div data-reveal className="relative">
            <div className="relative overflow-hidden rounded-[2rem] bg-gradient-to-br from-primary-800 via-primary-900 to-[#062615] p-7 text-white shadow-[0_40px_80px_-40px_rgb(8_52_29/0.7)] sm:p-9">
              <span
                aria-hidden="true"
                className="absolute -top-20 -right-16 size-64 rounded-full bg-primary-500/25"
              />
              <Icon name="chat" className="relative size-9 text-[#7ee2a1]" />
              <p className="relative mt-4 font-display text-2xl leading-snug font-extrabold !text-white sm:text-3xl">
                &ldquo;Where to eat, where to stay, where to print: all of it around your
                college.&rdquo;
              </p>
              <ol className="relative mt-8 flex flex-col gap-5">
                {JOURNEY.map((step, index) => (
                  <li key={step.title} className="flex gap-4">
                    <span className="relative flex flex-col items-center">
                      <span className="grid size-10 shrink-0 place-items-center rounded-full bg-white/10 text-[#7ee2a1] ring-1 ring-white/20">
                        <Icon name={step.icon} className="size-5" />
                      </span>
                      {index < JOURNEY.length - 1 && (
                        <span className="mt-1 w-px flex-1 bg-white/15" />
                      )}
                    </span>
                    <span className="flex flex-col gap-0.5 pb-1">
                      <span className="font-bold text-white">{step.title}</span>
                      <span className="text-sm leading-relaxed text-white/70">{step.body}</span>
                    </span>
                  </li>
                ))}
              </ol>
            </div>
          </div>
        </Container>
      </section>

      {names.length > 0 && (
        <section className="py-12">
          <Container className="flex flex-col gap-6">
            <Heading center eyebrow="Where we are" title="Colleges already on CampusPin" />
          </Container>
          <div className="mt-8 flex flex-col gap-3">
            <CollegeMarquee names={names.slice(0, Math.ceil(names.length / 2))} />
            <CollegeMarquee names={names.slice(Math.ceil(names.length / 2))} reverse />
          </div>
          <p className="mt-6 text-center text-sm">
            <Link
              href={ROUTES.colleges}
              className="inline-flex h-11 items-center gap-1.5 rounded-full bg-surface px-5 font-semibold text-primary-800 shadow-xs ring-1 ring-border transition hover:-translate-y-0.5 hover:ring-primary-200"
            >
              See all colleges <Icon name="arrowRight" className="size-4" />
            </Link>
          </p>
        </section>
      )}

      <section className="py-12 lg:py-16">
        <Container className="flex flex-col gap-10">
          <Heading center eyebrow="What we believe" title="Four things we will not compromise on" />
          <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {VALUES.map((value, index) => (
              <li
                key={value.title}
                data-reveal
                style={reveal(index)}
                className="group relative flex flex-col gap-3 overflow-hidden rounded-2xl bg-surface p-6 shadow-[0_10px_30px_-20px_rgb(8_52_29/0.35)] ring-1 ring-border transition duration-200 hover:-translate-y-1 hover:ring-primary-200"
              >
                <span className="absolute top-4 right-5 font-display text-5xl leading-none font-extrabold text-transparent [-webkit-text-stroke:1px_rgb(8_52_29/0.12)]">
                  {String(index + 1).padStart(2, '0')}
                </span>
                <Icon3D name={value.icon} tone={value.tone} size="lg" />
                <h3 className="mt-2 text-lg font-bold text-ink">{value.title}</h3>
                <p className="text-sm leading-relaxed text-body">{value.body}</p>
              </li>
            ))}
          </ul>
        </Container>
      </section>

      <section className="py-12 lg:py-16">
        <Container>
          <div className="relative isolate overflow-hidden rounded-[2rem] bg-gradient-to-br from-primary-900 via-primary-800 to-[#062615] px-6 py-12 text-white sm:px-10 lg:px-14">
            <span
              aria-hidden="true"
              className="absolute inset-0 -z-10 bg-[radial-gradient(rgb(255_255_255/0.07)_1px,transparent_1px)] [background-size:22px_22px] [mask-image:linear-gradient(to_bottom,#000,transparent_80%)]"
            />
            <span
              aria-hidden="true"
              className="absolute -right-24 -bottom-32 -z-10 size-96 rounded-full bg-primary-500/20"
            />
            <div className="mx-auto flex max-w-2xl flex-col items-center gap-3 text-center">
              <span className="inline-flex items-center gap-2 text-sm font-semibold text-[#7ee2a1]">
                <span className="h-px w-8 bg-[#7ee2a1]/60" />
                Trust
                <span className="h-px w-8 bg-[#7ee2a1]/60" />
              </span>
              <h2 className="font-display text-3xl font-extrabold !text-white sm:text-4xl">
                How we keep listings honest
              </h2>
              <p className="text-white/75">A directory is only useful if you can believe it.</p>
            </div>
            <ul className="mt-10 grid gap-4 md:grid-cols-3">
              {HONEST.map((item, index) => (
                <li
                  key={item.title}
                  data-reveal
                  style={reveal(index)}
                  className="flex flex-col gap-3 rounded-2xl bg-white/[0.06] p-6 ring-1 ring-white/10 transition-colors duration-200 hover:bg-white/10"
                >
                  <Icon3D name={item.icon} tone={item.tone} />
                  <h3 className="text-lg font-bold !text-white">{item.title}</h3>
                  <p className="text-sm leading-relaxed text-white/70">{item.body}</p>
                </li>
              ))}
            </ul>
          </div>
        </Container>
      </section>

      <section className="py-12 lg:py-16">
        <Container className="flex flex-col gap-8">
          <Heading
            center
            eyebrow="Talk to us"
            title="We read everything"
            lead="Questions, feedback, a college we are missing or a complaint."
          />
          <ul className="grid gap-4 md:grid-cols-3">
            {CONTACTS.map((contact, index) => (
              <li key={contact.title} data-reveal style={reveal(index)}>
                <Link
                  href={contact.href}
                  className="group flex h-full items-start gap-4 rounded-2xl bg-surface p-5 shadow-[0_10px_30px_-20px_rgb(8_52_29/0.35)] ring-1 ring-border transition duration-200 hover:-translate-y-1 hover:ring-primary-200"
                >
                  <Icon3D name={contact.icon} tone={contact.tone} className="shrink-0" />
                  <span className="flex min-w-0 flex-col gap-1">
                    <span className="flex items-center gap-1.5 font-bold text-ink">
                      {contact.title}
                      <Icon
                        name="arrowRight"
                        className="size-4 text-brand transition-transform duration-150 group-hover:translate-x-0.5"
                      />
                    </span>
                    <span className="text-sm text-body">{contact.body}</span>
                  </span>
                </Link>
              </li>
            ))}
          </ul>
          {CONTACT_EMAIL && (
            <p className="text-center text-sm text-body">
              Or write to{' '}
              <a
                href={`mailto:${CONTACT_EMAIL}`}
                className="font-semibold text-brand hover:underline"
              >
                {CONTACT_EMAIL}
              </a>
            </p>
          )}
        </Container>
      </section>

      <ClosingCta
        title="Find your campus on CampusPin"
        lead="Pick your college and see everything around it."
        primary={{ href: ROUTES.colleges, label: 'Find your college' }}
        secondary={{ href: ROUTES.register, label: 'Create a free account' }}
      />
    </main>
  );
}
