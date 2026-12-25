import type { RecentReview } from '@platform/contracts';
import Link from 'next/link';
import type { CSSProperties } from 'react';
import { Icon, type IconName } from '@/components/ui/icon';
import { ROUTES } from '@/constants/routes';
import { Icon3D, type IconTone } from '@/features/landing/components/icon-3d';
import { Container } from '@/features/landing/components/primitives';

const countFormat = new Intl.NumberFormat('en-IN');
const reveal = (index: number) => ({ '--reveal-delay': `${index * 70}ms` }) as CSSProperties;

function SectionEyebrow({ children, light = false }: { children: string; light?: boolean }) {
  return (
    <span
      className={`flex items-center gap-3 text-sm font-bold ${light ? 'text-primary-300' : 'text-brand'}`}
    >
      <span
        aria-hidden="true"
        className={`h-0.5 w-6 rounded-full ${light ? 'bg-primary-300' : 'bg-brand'}`}
      />
      {children}
    </span>
  );
}

// ── Explore nearby: the kinds of place, with live counts ───────────────────────────────────────

/** The kinds of place on the home page, in order. `category` may be a group (accommodation). */
export const NEARBY_KINDS = [
  { category: 'mess', label: 'Mess & Tiffin', image: 'mess', icon: 'utensils', tone: 'orange' },
  { category: 'accommodation', label: 'Rooms & PG', image: 'pg', icon: 'bed', tone: 'amber' },
  { category: 'cafes', label: 'Cafés', image: 'cafes', icon: 'coffee', tone: 'pink' },
  { category: 'xerox', label: 'Xerox & Print', image: 'xerox', icon: 'printer', tone: 'blue' },
  { category: 'libraries', label: 'Libraries', image: 'libraries', icon: 'book', tone: 'violet' },
  { category: 'gyms', label: 'Gyms', image: 'gyms', icon: 'dumbbell', tone: 'green' },
  { category: 'stationery', label: 'Stationery', image: 'stationery', icon: 'tag', tone: 'teal' },
  { category: 'laundry', label: 'Laundry', image: 'laundry', icon: 'shirt', tone: 'blue' },
] as const satisfies readonly {
  category: string;
  label: string;
  image: string;
  icon: IconName;
  tone: IconTone;
}[];

export function ExploreNearbySection({ counts }: { counts: Record<string, number> }) {
  const total = Object.values(counts).reduce((sum, value) => sum + value, 0);
  return (
    <section aria-labelledby="nearby-title" className="section-y">
      <Container className="flex flex-col gap-8">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div className="flex max-w-xl flex-col gap-3">
            <SectionEyebrow>Explore Nearby</SectionEyebrow>
            <h2
              id="nearby-title"
              className="font-display text-3xl leading-tight font-extrabold text-ink sm:text-4xl"
            >
              Find What You Need Around Campus
            </h2>
            <p className="text-base leading-relaxed text-body">
              From a mess for lunch to a xerox shop before your exam: every place shows its distance
              from your college, prices and timings.
              {total > 0 && (
                <>
                  {' '}
                  <strong className="font-semibold text-ink">
                    {countFormat.format(total)}+ places
                  </strong>{' '}
                  in these eight kinds alone.
                </>
              )}
            </p>
          </div>
          <Link
            href={ROUTES.search}
            className="inline-flex h-11 items-center gap-2 rounded-full border border-line bg-surface px-5 text-sm font-semibold text-ink transition-colors duration-150 hover:border-brand/50 hover:text-brand"
          >
            View all places
            <Icon name="arrowRight" className="size-4" />
          </Link>
        </div>

        <ul className="grid auto-rows-[10.5rem] grid-cols-2 gap-3 sm:auto-rows-[12rem] sm:gap-4 lg:grid-cols-4">
          {NEARBY_KINDS.map((kind, index) => {
            const count = counts[kind.category] ?? 0;
            const big = index === 0;
            return (
              <li
                key={kind.category}
                data-reveal
                style={reveal(index)}
                className={
                  big
                    ? 'col-span-2 row-span-2'
                    : index === NEARBY_KINDS.length - 1
                      ? 'col-span-2'
                      : undefined
                }
              >
                <Link
                  href={`${ROUTES.search}?category=${kind.category}`}
                  className="group relative flex size-full flex-col justify-end overflow-hidden rounded-3xl bg-ink-900 shadow-[0_20px_40px_-30px_rgb(8_52_29/0.7)]"
                >
                  {/* Stock photo of the kind of place (CREDITS.md), never of a listed place. */}
                  {/* eslint-disable-next-line @next/next/no-img-element -- small static stock photo */}
                  <img
                    src={`/images/amenities/${kind.image}.jpg`}
                    alt=""
                    loading="lazy"
                    decoding="async"
                    className="absolute inset-0 size-full object-cover transition-transform duration-500 ease-brand group-hover:scale-110"
                  />
                  <span className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/40 to-black/5 transition-opacity duration-300 group-hover:opacity-90" />
                  <span className="absolute top-3 left-3">
                    <Icon3D
                      name={kind.icon}
                      tone={kind.tone}
                      className={big ? '' : '!size-10 !rounded-xl [&_svg]:!size-5'}
                    />
                  </span>
                  <span className="relative flex items-end justify-between gap-2 p-4 [text-shadow:0_1px_8px_rgb(0_0_0/0.45)]">
                    <span className="flex flex-col">
                      <span
                        className={`font-display font-extrabold text-white ${big ? 'text-2xl sm:text-3xl' : 'text-base sm:text-lg'}`}
                      >
                        {kind.label}
                      </span>
                      <span className="text-xs font-medium text-white/80 sm:text-sm">
                        {count > 0 ? `${countFormat.format(count)} places` : 'Near your college'}
                      </span>
                    </span>
                    <span className="grid size-9 shrink-0 place-items-center rounded-full bg-white/20 text-white ring-1 ring-white/30 transition-[background-color,transform] duration-200 group-hover:translate-x-0.5 group-hover:bg-brand">
                      <Icon name="arrowRight" className="size-4" />
                    </span>
                  </span>
                </Link>
              </li>
            );
          })}
        </ul>
      </Container>
    </section>
  );
}

// ── For businesses ───────────────────────────────────────────────────────────────────────────────

const BUSINESS_TOOLS = [
  {
    icon: 'store',
    tone: 'green',
    title: 'Your own business page',
    text: 'Photos, hours, prices and reviews at a link you can share.',
  },
  {
    icon: 'cart',
    tone: 'pink',
    title: 'Live orders board',
    text: 'Accept, prepare and mark food and service orders ready.',
  },
  {
    icon: 'qr',
    tone: 'violet',
    title: 'Table QR & menu',
    text: 'Post today’s menu; students order from a QR on the table.',
  },
  {
    icon: 'printer',
    tone: 'blue',
    title: 'Quick Print',
    text: 'Students scan your counter code and send files to print.',
  },
  {
    icon: 'tag',
    tone: 'orange',
    title: 'Student offers',
    text: 'Run deals that show up for students near you.',
  },
  {
    icon: 'chart',
    tone: 'teal',
    title: 'Invoices & insights',
    text: 'Bills for every order, plus page visits and calls.',
  },
] as const satisfies readonly { icon: IconName; tone: IconTone; title: string; text: string }[];

const BUSINESS_PERKS = ['₹0 to get started', 'No commission on orders', 'No setup fee'];

const BUSINESS_STEPS = [
  { icon: 'user', title: 'Create an account', text: 'Your name, phone and kind of business.' },
  { icon: 'store', title: 'Set up your page', text: 'Location, hours, photos and prices.' },
  { icon: 'shield', title: 'Get approved', text: 'Our staff check it before it goes live.' },
  { icon: 'cart', title: 'Serve students', text: 'Orders, enquiries and reviews come in.' },
] as const satisfies readonly { icon: IconName; title: string; text: string }[];

export function BusinessSection({ placeCount }: { placeCount: number }) {
  return (
    <section aria-labelledby="business-title" className="pb-[var(--section-y)]">
      <Container>
        <div className="relative isolate overflow-hidden rounded-[2rem] bg-gradient-to-br from-primary-900 via-primary-800 to-[#062615] px-5 py-10 text-white sm:px-10 lg:px-14 lg:py-14">
          <span
            aria-hidden="true"
            className="absolute inset-0 -z-10 bg-[radial-gradient(rgb(255_255_255/0.07)_1px,transparent_1px)] [background-size:22px_22px] [mask-image:linear-gradient(to_bottom,#000,transparent_75%)]"
          />
          <span
            aria-hidden="true"
            className="absolute -top-28 -right-24 -z-10 size-[26rem] rounded-full bg-primary-500/25"
          />
          <span
            aria-hidden="true"
            className="absolute -bottom-36 -left-24 -z-10 size-96 rounded-full bg-[#3ddc84]/10"
          />

          <div className="grid items-center gap-12 lg:grid-cols-[1.1fr_1fr]">
            <div className="flex flex-col gap-5">
              <SectionEyebrow light>For Local Businesses</SectionEyebrow>
              <h2
                id="business-title"
                className="font-display text-3xl leading-tight font-extrabold !text-white sm:text-4xl"
              >
                Own a mess, PG, café or xerox shop?{' '}
                <span className="bg-gradient-to-r from-[#7ee2a1] to-[#3ddc84] bg-clip-text text-transparent">
                  Grow with the students around you.
                </span>
              </h2>
              <p className="max-w-xl leading-relaxed text-white/75">
                Turn on the tools that fit your counter: a mess uses menus and orders, a xerox shop
                takes print jobs, a PG answers enquiries. All of it is free.
              </p>
              <ul className="flex flex-wrap gap-2">
                {BUSINESS_PERKS.map((perk) => (
                  <li
                    key={perk}
                    className="inline-flex items-center gap-1.5 rounded-full bg-white/10 px-3 py-1.5 text-xs font-semibold text-white ring-1 ring-white/15"
                  >
                    <span className="grid size-4 place-items-center rounded-full bg-[#3ddc84] text-primary-900">
                      <Icon name="check" className="size-3" />
                    </span>
                    {perk}
                  </li>
                ))}
              </ul>
              <ul className="grid gap-3 sm:grid-cols-2">
                {BUSINESS_TOOLS.map((tool, index) => (
                  <li
                    key={tool.title}
                    data-reveal
                    style={reveal(index)}
                    className="group flex gap-3 rounded-2xl bg-white/[0.06] p-3.5 ring-1 ring-white/10 transition duration-200 hover:-translate-y-0.5 hover:bg-white/10 hover:ring-white/25"
                  >
                    <Icon3D
                      name={tool.icon}
                      tone={tool.tone}
                      className="!size-11 shrink-0 !rounded-xl [&_svg]:!size-5"
                    />
                    <span className="flex flex-col gap-0.5">
                      <span className="text-sm font-bold text-white">{tool.title}</span>
                      <span className="text-xs leading-relaxed text-white/70">{tool.text}</span>
                    </span>
                  </li>
                ))}
              </ul>
              <div className="flex flex-wrap items-center gap-3 pt-1">
                <Link
                  href={ROUTES.registerBusiness}
                  className="inline-flex h-12 items-center gap-2 rounded-full bg-[#3ddc84] px-6 font-bold text-primary-900 shadow-[0_14px_30px_-12px_rgb(61_220_132/0.7)] transition duration-150 hover:-translate-y-0.5 hover:bg-[#5fe69b]"
                >
                  List your business free
                  <Icon name="arrowRight" className="size-4" />
                </Link>
                <Link
                  href={ROUTES.businessLogin}
                  className="inline-flex h-12 items-center rounded-full px-5 font-semibold text-white ring-1 ring-white/30 transition-colors duration-150 hover:bg-white/10"
                >
                  Business login
                </Link>
              </div>
            </div>

            {/* The owner's picture of a shop owner at a counter, with CampusPin's business tools
                around him; cut off at the table, so it fades out there. */}
            <div
              data-reveal
              style={reveal(2)}
              className="relative isolate mx-auto w-full max-w-[40rem]"
            >
              <span
                aria-hidden="true"
                className="absolute inset-x-[12%] top-[8%] bottom-[10%] -z-10 rounded-full bg-[#3ddc84]/15 blur-2xl"
              />
              <div className="about-parallax">
                {/* eslint-disable-next-line @next/next/no-img-element -- one static, already-optimised picture */}
                <img
                  src="/images/hero/business-home.webp"
                  width={1100}
                  height={721}
                  alt="A smiling shop owner at his counter with a CampusPin tablet, a receipt printer and a Scan to Order QR stand, surrounded by labels for his business page, live orders board, table QR and menu, Quick Print, student offers and invoices"
                  loading="lazy"
                  decoding="async"
                  className="h-auto w-full [mask-image:linear-gradient(to_bottom,black_80%,transparent)]"
                />
              </div>
            </div>
          </div>

          <div className="mt-12 border-t border-white/10 pt-8">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <p className="text-sm font-semibold text-white/80">
                Live in four steps
                {placeCount > 0 && (
                  <span className="font-normal text-white/60">
                    {' '}
                    · {countFormat.format(placeCount)}+ places are already on CampusPin
                  </span>
                )}
              </p>
              <Link
                href={ROUTES.forBusinesses}
                className="inline-flex items-center gap-1.5 text-sm font-semibold text-white/80 underline-offset-4 hover:text-white hover:underline"
              >
                See every tool
                <Icon name="arrowRight" className="size-3.5" />
              </Link>
            </div>
            <ol className="mt-5 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
              {BUSINESS_STEPS.map((step, index) => (
                <li
                  key={step.title}
                  data-reveal
                  style={reveal(index)}
                  className="relative flex gap-3"
                >
                  <span className="relative grid size-11 shrink-0 place-items-center rounded-full bg-white/10 text-[#7ee2a1] ring-1 ring-white/20">
                    <Icon name={step.icon} className="size-5" />
                    <span className="absolute -top-1 -right-1 grid size-5 place-items-center rounded-full bg-[#3ddc84] text-[10px] font-extrabold text-primary-900">
                      {index + 1}
                    </span>
                  </span>
                  <span className="flex flex-col gap-0.5">
                    <span className="text-sm font-bold text-white">{step.title}</span>
                    <span className="text-xs leading-relaxed text-white/65">{step.text}</span>
                  </span>
                </li>
              ))}
            </ol>
          </div>
        </div>
      </Container>
    </section>
  );
}

// ── Reviews: real ones, from students, about places ──────────────────────────────────────────────

const AVATAR_TONES: IconTone[] = ['green', 'violet', 'orange', 'blue', 'pink', 'teal'];
const dateFormat = new Intl.DateTimeFormat('en-IN', { day: 'numeric', month: 'short' });

function Stars({ rating }: { rating: number }) {
  return (
    <span className="flex gap-0.5" aria-label={`${rating} out of 5 stars`}>
      {[1, 2, 3, 4, 5].map((star) => (
        <svg
          key={star}
          viewBox="0 0 20 20"
          aria-hidden="true"
          className={`size-4 ${star <= rating ? 'text-[#f5a524]' : 'text-line'}`}
        >
          <path
            fill="currentColor"
            d="M10 1.6l2.6 5.3 5.8.8-4.2 4.1 1 5.8L10 14.9l-5.2 2.7 1-5.8L1.6 7.7l5.8-.8Z"
          />
        </svg>
      ))}
    </span>
  );
}

export function ReviewsSection({ reviews }: { reviews: RecentReview[] }) {
  const shown = reviews.slice(0, 3);
  return (
    <section aria-labelledby="reviews-title" className="pb-[var(--section-y)]">
      <Container className="flex flex-col gap-8">
        <div className="flex flex-col items-center gap-2 text-center">
          <SectionEyebrow>What Students Say</SectionEyebrow>
          <h2
            id="reviews-title"
            className="font-display text-3xl font-extrabold text-ink sm:text-4xl"
          >
            Reviews from Real Students
          </h2>
          <p className="max-w-xl text-sm text-body sm:text-base">
            The latest 4★ and 5★ reviews students wrote about places near their college. Every
            review is from a signed-in student.
          </p>
        </div>

        <ul className="grid gap-4 md:grid-cols-3">
          {shown.map((review, index) => (
            <li
              key={review.id}
              data-reveal
              style={reveal(index)}
              className="flex flex-col gap-4 rounded-3xl border border-line bg-surface p-6 shadow-[0_18px_36px_-30px_rgb(8_52_29/0.55)]"
            >
              <span
                aria-hidden="true"
                className="font-display text-5xl leading-none text-primary-200"
              >
                &ldquo;
              </span>
              <p className="-mt-4 line-clamp-4 text-[0.95rem] leading-relaxed text-ink">
                {review.comment}
              </p>
              <div className="mt-auto flex items-center gap-3 border-t border-line pt-4">
                <Icon3D
                  name="user"
                  tone={AVATAR_TONES[index % AVATAR_TONES.length] ?? 'green'}
                  className="!size-11 !rounded-full [&_svg]:!size-5"
                />
                <span className="flex min-w-0 flex-1 flex-col">
                  <span className="text-sm font-bold text-ink">{review.authorName}</span>
                  <Link
                    href={ROUTES.placeDetail(review.place.slug)}
                    className="truncate text-xs text-muted hover:text-brand"
                  >
                    on {review.place.name} · {dateFormat.format(new Date(review.createdAt))}
                  </Link>
                </span>
                <Stars rating={review.rating} />
              </div>
            </li>
          ))}

          {shown.length < 3 && (
            <li
              data-reveal
              style={reveal(shown.length)}
              className={`flex flex-col items-start justify-center gap-4 rounded-3xl border-2 border-dashed border-primary-200 bg-primary-50/60 p-6 ${
                shown.length === 0 ? 'md:col-span-3 md:items-center md:text-center' : ''
              } ${shown.length === 1 ? 'md:col-span-2' : ''}`}
            >
              <Icon3D name="star" tone="amber" />
              <span className="flex flex-col gap-1">
                <span className="font-display text-lg font-bold text-ink">
                  Been to a place near your college?
                </span>
                <span className="text-sm text-body">
                  Rate the food, price and hygiene, and help the next student choose. Your review
                  shows here.
                </span>
              </span>
              <Link
                href={ROUTES.search}
                className="inline-flex h-11 items-center gap-2 rounded-full bg-brand px-5 text-sm font-semibold text-white transition-colors duration-150 hover:bg-brand-hover"
              >
                Find a place to review
                <Icon name="arrowRight" className="size-4" />
              </Link>
            </li>
          )}
        </ul>
      </Container>
    </section>
  );
}

// ── About CampusPin ──────────────────────────────────────────────────────────────────────────────

const ABOUT_POINTS = [
  {
    icon: 'pin',
    tone: 'green',
    title: 'Real places, near your gate',
    text: 'Open map data and owners’ own pages, each with its distance from your college.',
  },
  {
    icon: 'shield',
    tone: 'blue',
    title: 'Verified students only',
    text: 'Your college community and the marketplace are for checked students.',
  },
  {
    icon: 'heart',
    tone: 'pink',
    title: 'Free for students',
    text: 'Finding places, ordering, printing and the community cost nothing.',
  },
] as const satisfies readonly { icon: IconName; tone: IconTone; title: string; text: string }[];

/**
 * Who CampusPin is for, with the owner's picture of students around a phone. The picture drifts
 * up a little as the section scrolls past (CSS scroll timeline, globals.css `.about-parallax`);
 * small cards float over it.
 */
export function AboutSection({ collegeCount }: { collegeCount: number }) {
  return (
    <section
      aria-labelledby="about-title"
      className="relative isolate overflow-hidden py-[var(--section-y)]"
    >
      <span
        aria-hidden="true"
        className="absolute top-1/2 -left-40 -z-10 size-[34rem] -translate-y-1/2 rounded-full bg-primary-100/60"
      />
      <Container className="grid items-center gap-12 lg:grid-cols-[1fr_1fr] lg:gap-16">
        <div data-reveal className="relative mx-auto w-full max-w-[34rem]">
          <span
            aria-hidden="true"
            className="about-spin absolute inset-[6%] -z-10 rounded-full border-2 border-dashed border-primary-300/70"
          />
          <span
            aria-hidden="true"
            className="absolute inset-[14%] -z-10 rounded-full bg-gradient-to-br from-primary-200 via-primary-100 to-surface"
          />
          <div className="about-parallax">
            {/* eslint-disable-next-line @next/next/no-img-element -- one static, already-optimised picture */}
            <img
              src="/images/hero/about-students.webp"
              width={900}
              height={785}
              alt="Four smiling students with backpacks and books looking at the CampusPin app on a phone, with an About Us banner"
              loading="lazy"
              decoding="async"
              className="h-auto w-full drop-shadow-[0_30px_40px_rgb(8_52_29/0.25)]"
            />
          </div>

          {collegeCount > 0 && (
            <span className="phone-float absolute top-[8%] -left-2 flex items-center gap-2.5 rounded-2xl bg-surface py-2 pr-4 pl-2 shadow-[0_20px_40px_-18px_rgb(8_52_29/0.5)] ring-1 ring-border sm:-left-6">
              <Icon3D name="graduation" tone="green" className="!size-10 [&_svg]:!size-5" />
              <span className="flex flex-col leading-tight">
                <span className="font-display text-lg font-extrabold text-ink">
                  {countFormat.format(collegeCount)}+
                </span>
                <span className="text-xs text-muted">colleges</span>
              </span>
            </span>
          )}
          <span
            className="phone-float absolute top-[44%] -right-2 flex items-center gap-2 rounded-full bg-surface py-1.5 pr-3.5 pl-1.5 text-sm font-semibold text-ink shadow-[0_20px_40px_-18px_rgb(8_52_29/0.5)] ring-1 ring-border sm:-right-6"
            style={{ animationDelay: '-2s' }}
          >
            <Icon3D name="shield" tone="blue" className="!size-8 !rounded-full [&_svg]:!size-4" />
            Verified students
          </span>
        </div>

        <div className="flex flex-col gap-5">
          <div data-reveal>
            <SectionEyebrow>About CampusPin</SectionEyebrow>
          </div>
          <h2
            id="about-title"
            data-reveal
            style={reveal(1)}
            className="font-display text-3xl leading-tight font-extrabold text-ink sm:text-4xl lg:text-[2.75rem]"
          >
            Every question a fresher asks,{' '}
            <span className="text-brand">answered around your college.</span>
          </h2>
          <p data-reveal style={reveal(2)} className="text-lg leading-relaxed text-body">
            Where do I eat? Where can I stay? Which xerox shop is open before the exam? CampusPin
            puts the messes, PGs, libraries, cafés and shops around colleges in Pune, Navi Mumbai,
            Nashik, Ahilyanagar and Chhatrapati Sambhajinagar on one map, with how far each one is
            from your gate.
          </p>
          <p data-reveal style={reveal(3)} className="leading-relaxed text-body">
            Verified students also get their own college community and a campus buy &amp; sell, and
            the local businesses that serve them get free tools to do it better.
          </p>
          <ul className="grid gap-3 sm:grid-cols-3">
            {ABOUT_POINTS.map((point, index) => (
              <li
                key={point.title}
                data-reveal
                style={reveal(4 + index)}
                className="flex flex-col gap-2 rounded-2xl bg-surface p-4 shadow-[0_10px_30px_-20px_rgb(8_52_29/0.35)] ring-1 ring-border transition duration-200 hover:-translate-y-1 hover:ring-primary-200"
              >
                <Icon3D name={point.icon} tone={point.tone} className="!size-10 [&_svg]:!size-5" />
                <span className="text-sm font-bold text-ink">{point.title}</span>
                <span className="text-xs leading-relaxed text-body">{point.text}</span>
              </li>
            ))}
          </ul>
          <div data-reveal style={reveal(7)} className="flex flex-wrap items-center gap-3 pt-1">
            <Link
              href={ROUTES.about}
              className="inline-flex h-12 items-center gap-2 rounded-full bg-brand px-6 font-semibold text-white shadow-[0_14px_28px_-14px_rgb(8_52_29/0.7)] transition duration-150 hover:-translate-y-0.5 hover:bg-brand-hover"
            >
              Read our story
              <Icon name="arrowRight" className="size-4" />
            </Link>
            <Link
              href={ROUTES.search}
              className="inline-flex h-12 items-center gap-2 rounded-full bg-surface px-6 font-semibold text-ink shadow-xs ring-1 ring-border transition duration-150 hover:-translate-y-0.5 hover:ring-primary-200"
            >
              <Icon name="search" className="size-4 text-brand" />
              Explore your campus
            </Link>
          </div>
        </div>
      </Container>
    </section>
  );
}
