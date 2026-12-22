import Link from 'next/link';
import { Tilt } from '@/components/motion/tilt';
import { Icon } from '@/components/ui/icon';
import { ROUTES } from '@/constants/routes';
import { LaptopDashboard } from '@/features/landing/components/device-mockups';
import {
  Container,
  IconChip,
  SectionHeading,
  stagger,
} from '@/features/landing/components/primitives';
import { HOW_IT_WORKS, PLATFORM_FEATURES } from '@/features/landing/lib/landing-content';

/**
 * The home page, one job per section: Hero (with search) → Why CampusPin → How it works →
 * New around campus → Student portfolio → For business → Early access.
 */

/** "Why CampusPin": the four things CampusPin is, each a card that links to it. */
export function WhySection() {
  return (
    <section id="about" aria-labelledby="why-title" className="section-y scroll-mt-20">
      <Container className="flex flex-col gap-12">
        <SectionHeading
          id="why-title"
          eyebrow="Why CampusPin"
          title="Your campus, on one platform."
          lead="Everything a student looks for in the first week, and every week after: nearby, checked and in one place."
        />
        <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {PLATFORM_FEATURES.map((feature, index) => (
            <li key={feature.label} data-reveal style={stagger(index, 60)}>
              <Link
                href={feature.href}
                data-spotlight
                className="card-link flex h-full flex-col overflow-hidden"
              >
                <span className="card-media relative block aspect-[16/10] bg-surface-2">
                  {/* eslint-disable-next-line @next/next/no-img-element -- static stock photo with an 800 px copy */}
                  <img
                    src={feature.photo.small}
                    srcSet={`${feature.photo.small} 800w, ${feature.photo.src} 1400w`}
                    sizes="(min-width: 1024px) 25vw, (min-width: 640px) 50vw, 100vw"
                    alt={feature.photo.alt}
                    width={800}
                    height={500}
                    loading="lazy"
                    decoding="async"
                    className="size-full object-cover"
                  />
                  <span
                    aria-hidden
                    className="absolute inset-x-0 bottom-0 h-1/2 bg-gradient-to-t from-ink/45 to-transparent"
                  />
                  <span className="absolute bottom-3 left-4 rounded-xl bg-surface/95 p-0.5 shadow-md">
                    <IconChip icon={feature.icon} />
                  </span>
                </span>
                <span className="flex flex-1 flex-col gap-4 p-6 pt-5">
                  <span className="flex flex-col gap-2">
                    <h3 className="text-lg font-bold">{feature.label}</h3>
                    <p className="text-[0.9375rem] leading-relaxed text-body">{feature.body}</p>
                  </span>
                  <span className="mt-auto inline-flex items-center gap-1 text-sm font-semibold text-brand">
                    Learn more
                    <Icon name="arrowRight" className="size-4" />
                  </span>
                </span>
              </Link>
            </li>
          ))}
        </ul>
      </Container>
    </section>
  );
}

/** "How it works": three numbered steps. */
export function HowItWorksSection() {
  return (
    <section
      aria-labelledby="how-title"
      className="section-y border-y border-border bg-surface-2/70"
    >
      <Container className="flex flex-col gap-12">
        <SectionHeading
          id="how-title"
          eyebrow="How it works"
          title="Three steps. No calls around town."
          align="center"
        />
        <ol className="grid gap-4 md:grid-cols-3 md:gap-6">
          {HOW_IT_WORKS.map((step, index) => (
            <li
              key={step.title}
              data-reveal
              style={stagger(index, 60)}
              className="relative flex flex-col gap-4 rounded-xl border border-border bg-surface p-6 shadow-sm"
            >
              <span className="flex items-center justify-between">
                <IconChip icon={step.icon} />
                <span
                  aria-hidden="true"
                  className="font-display text-4xl font-extrabold text-primary-100 tabular-nums"
                >
                  {index + 1}
                </span>
              </span>
              <h3 className="text-lg font-bold">
                <span className="sr-only">Step {index + 1}: </span>
                {step.title}
              </h3>
              <p className="text-[0.9375rem] leading-relaxed text-body">{step.body}</p>
            </li>
          ))}
        </ol>
      </Container>
    </section>
  );
}

/** "For business": what a shop owner gets, with the dashboard. */
export function BusinessSection() {
  return (
    <section
      id="for-businesses"
      aria-labelledby="business-title"
      className="section-y scroll-mt-20"
    >
      <Container className="grid items-center gap-12 lg:grid-cols-[1fr_1.15fr] lg:gap-16">
        <div data-reveal className="flex flex-col gap-6">
          <SectionHeading
            id="business-title"
            eyebrow="For business"
            title="Order. Print. Book. Skip the queue."
            lead="Messes, xerox shops, PGs and cafés near a college get a free page, take orders and enquiries, and see what students look at."
          />
          <ul className="flex flex-col gap-3 text-[0.9375rem] text-body">
            {[
              'Free listing with photos, prices and timings',
              'Orders, print jobs and room enquiries in one dashboard',
              'A printed QR code that opens your page',
            ].map((point) => (
              <li key={point} className="flex items-start gap-3">
                <span className="mt-0.5 flex size-5 shrink-0 items-center justify-center rounded-full bg-brand-tint text-brand">
                  <Icon name="check" className="size-3.5" />
                </span>
                {point}
              </li>
            ))}
          </ul>
          <div className="flex flex-wrap items-center gap-3">
            <Link href={ROUTES.registerBusiness} data-magnetic className="btn-primary">
              List your business free
            </Link>
            <Link href={ROUTES.forBusinesses} className="btn-secondary">
              How it works
              <Icon name="arrowRight" data-arrow className="size-4" />
            </Link>
          </div>
        </div>

        <div data-reveal className="px-2 pt-8 sm:px-10">
          <Tilt max={6}>
            <LaptopDashboard />
          </Tilt>
        </div>
      </Container>
    </section>
  );
}

const PORTFOLIO_POINTS = [
  'Projects, skills, internships, education and certificates on one page',
  'Your own link to paste in a job or internship application',
  'Saves as a clean PDF, and shows the Verified Student badge',
];

/** "Your portfolio": the shareable CV page, with a sample of what it looks like. */
export function PortfolioSection() {
  return (
    <section
      aria-labelledby="portfolio-title"
      className="section-y relative overflow-hidden border-y border-border bg-gradient-to-b from-surface-2/60 to-surface"
    >
      <Container className="grid items-center gap-12 lg:grid-cols-[1.05fr_1fr] lg:gap-16">
        <div data-reveal className="flex flex-col gap-6 lg:order-2">
          <SectionHeading
            id="portfolio-title"
            eyebrow="New · Student portfolio"
            title="Your CV, as a link you can share."
            lead="Build a portfolio page in the app or on the website, publish it, and send the link with your applications. Free for every student."
          />
          <ul className="flex flex-col gap-3 text-[0.9375rem] text-body">
            {PORTFOLIO_POINTS.map((point) => (
              <li key={point} className="flex items-start gap-3">
                <span className="mt-0.5 flex size-5 shrink-0 items-center justify-center rounded-full bg-brand-tint text-brand">
                  <Icon name="check" className="size-3.5" />
                </span>
                {point}
              </li>
            ))}
          </ul>
          <div className="flex flex-wrap items-center gap-3">
            <Link href={ROUTES.mePortfolio} data-magnetic className="btn-primary">
              Make my portfolio
            </Link>
            <Link href={ROUTES.forStudents} className="btn-secondary">
              More for students
              <Icon name="arrowRight" data-arrow className="size-4" />
            </Link>
          </div>
        </div>

        {/* A sample of the page (placeholder text, not a real student). */}
        <div data-reveal className="relative mx-auto w-full max-w-md lg:order-1">
          <div
            aria-hidden
            className="absolute -inset-6 -z-10 rounded-[40px] bg-gradient-to-br from-primary-200/60 via-transparent to-accent-400/20 blur-2xl"
          />
          <Tilt>
            <figure
              aria-label="Example of a student portfolio page"
              className="overflow-hidden rounded-[26px] bg-surface shadow-[0_30px_70px_-30px_rgb(5_47_99/0.45)] ring-1 ring-border"
            >
              <div className="relative h-20 bg-gradient-to-br from-primary-900 via-primary-700 to-[#1d6b4f]">
                <div className="absolute inset-0 bg-[radial-gradient(circle_at_1px_1px,rgb(255_255_255/0.16)_1px,transparent_0)] [background-size:16px_16px]" />
                <span className="absolute top-3 right-3 rounded-full bg-white/15 px-2.5 py-0.5 text-[11px] font-semibold text-white">
                  Example
                </span>
              </div>
              <div className="px-5 pb-6">
                <div className="relative -mt-9 flex items-end gap-3">
                  <span className="flex size-[72px] items-center justify-center rounded-full bg-primary-100 font-display text-2xl font-extrabold text-primary-700 ring-4 ring-surface">
                    YN
                  </span>
                </div>
                <p className="mt-3 font-display text-xl font-extrabold text-ink">Your name</p>
                <p className="text-sm text-body">B.Sc. Computer Science · Web developer</p>
                <p className="mt-2 inline-flex items-center gap-1.5 rounded-full bg-accent-50 px-2.5 py-0.5 text-xs font-medium text-accent-700">
                  <Icon name="userCheck" className="size-3.5" />
                  Verified student · Your college
                </p>
                <p className="mt-5 text-[10px] font-bold tracking-[0.18em] text-primary-700 uppercase">
                  Projects
                </p>
                <div className="mt-2 grid grid-cols-2 gap-2">
                  {['Canteen pre-order app', 'Library seat finder'].map((title) => (
                    <div key={title} className="rounded-xl border border-border p-2.5">
                      <p className="text-xs font-bold text-ink">{title}</p>
                      <div className="mt-2 flex flex-col gap-1">
                        <span className="h-1.5 w-full rounded-full bg-surface-2" />
                        <span className="h-1.5 w-2/3 rounded-full bg-surface-2" />
                      </div>
                    </div>
                  ))}
                </div>
                <p className="mt-5 text-[10px] font-bold tracking-[0.18em] text-primary-700 uppercase">
                  Skills
                </p>
                <div className="mt-2 flex flex-wrap gap-1.5">
                  {['React', 'Python', 'Excel', 'Public speaking'].map((skill) => (
                    <span
                      key={skill}
                      className="rounded-full border border-primary-200 bg-primary-50 px-2.5 py-0.5 text-xs font-medium text-primary-800"
                    >
                      {skill}
                    </span>
                  ))}
                </div>
                <div className="mt-5 flex gap-2">
                  <span className="inline-flex h-8 items-center gap-1.5 rounded-full bg-primary-800 px-3 text-xs font-semibold text-white">
                    <Icon name="share" className="size-3.5" /> Share
                  </span>
                  <span className="inline-flex h-8 items-center gap-1.5 rounded-full border border-border px-3 text-xs font-semibold text-ink">
                    <Icon name="file" className="size-3.5" /> Save as PDF
                  </span>
                </div>
              </div>
            </figure>
          </Tilt>
        </div>
      </Container>
    </section>
  );
}
