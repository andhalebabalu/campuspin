import { Fragment } from 'react';
import Link from 'next/link';
import { Icon } from '@/components/ui/icon';
import { ROUTES } from '@/constants/routes';
import {
  Container,
  Eyebrow,
  Highlight,
  IconChip,
  ScriptNote,
  SectionHeading,
  stagger,
} from '@/features/landing/components/primitives';
import { HOW_IT_WORKS, PLATFORM_FEATURES } from '@/features/landing/lib/landing-content';

/**
 * The home page, one job per section: Hero (with search) → Why CampusPin → How it works →
 * New around campus → Portfolio + Print & book → Get started.
 */

/** "Why CampusPin": the four things CampusPin is, each a card that links to it. */
export function WhySection() {
  return (
    <section id="about" aria-labelledby="why-title" className="section-y scroll-mt-20">
      <Container className="flex flex-col gap-10">
        <SectionHeading
          id="why-title"
          eyebrow="Why CampusPin?"
          title={
            <>
              Your campus, on <Highlight>one platform</Highlight>.
            </>
          }
          align="center"
        />
        <ul className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {PLATFORM_FEATURES.map((feature, index) => (
            <li key={feature.label} data-reveal style={stagger(index, 60)}>
              <Link
                href={feature.href}
                data-spotlight
                className="card-link group flex h-full flex-col overflow-hidden"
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
                </span>
                <span className="relative flex flex-1 flex-col gap-2 px-5 pt-9 pb-5">
                  {/* The icon sits on the photo's edge, as in the design. */}
                  <span className="absolute -top-6 left-5 rounded-2xl bg-surface p-1 shadow-md ring-1 ring-line">
                    <IconChip icon={feature.icon} tone={feature.tone} />
                  </span>
                  <h3 className="text-lg font-bold !text-primary-800">{feature.label}</h3>
                  <p className="text-[0.9375rem] leading-relaxed text-body">{feature.body}</p>
                  <span className="mt-auto inline-flex items-center gap-1 pt-2 text-sm font-bold text-accent-600">
                    {feature.cta}
                    <Icon
                      name="arrowRight"
                      className="size-4 transition-transform duration-200 group-hover:translate-x-1"
                    />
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

/** "How it works": three numbered steps with arrows between them. */
export function HowItWorksSection() {
  return (
    <section aria-labelledby="how-title" className="pb-16 lg:pb-20">
      <Container>
        <div className="relative overflow-hidden rounded-[28px] border border-primary-100 bg-gradient-to-br from-primary-50 via-surface to-accent-50/70 px-5 py-12 sm:px-10 lg:py-14">
          <ScriptNote className="absolute top-8 right-8 hidden rotate-[-8deg] lg:block">
            It&rsquo;s that
            <br />
            Simple!
          </ScriptNote>
          <SectionHeading
            id="how-title"
            eyebrow="How it works"
            title={
              <>
                Three steps. <Highlight>No calls</Highlight> around town.
              </>
            }
            align="center"
          />
          <ol className="mt-10 grid gap-8 md:grid-cols-[1fr_auto_1fr_auto_1fr] md:items-start md:gap-4">
            {HOW_IT_WORKS.map((step, index) => (
              <Fragment key={step.title}>
                {index > 0 && (
                  <li aria-hidden="true" className="hidden pt-9 text-accent-600 md:block">
                    <Icon name="arrowRight" className="size-8" />
                  </li>
                )}
                <li
                  data-reveal
                  style={stagger(index, 80)}
                  className="flex flex-col items-center gap-3 text-center"
                >
                  <span className="relative">
                    <span className="flex size-20 items-center justify-center rounded-3xl bg-surface shadow-md ring-1 ring-line">
                      <IconChip icon={step.icon} size="lg" className="!bg-transparent" />
                    </span>
                    <span className="absolute -top-2 -left-3 flex size-8 items-center justify-center rounded-full bg-primary-800 text-sm font-extrabold text-white shadow-md ring-4 ring-surface">
                      {index + 1}
                    </span>
                  </span>
                  <h3 className="text-lg font-bold !text-primary-800">
                    <span className="sr-only">Step {index + 1}: </span>
                    {step.title}
                  </h3>
                  <p className="max-w-xs text-[0.9375rem] leading-relaxed text-body">{step.body}</p>
                </li>
              </Fragment>
            ))}
          </ol>
        </div>
      </Container>
    </section>
  );
}

/** The two smaller things a student can do here: a CV page, and print or book without queueing. */
export function PortfolioPrintSection() {
  return (
    <section aria-label="Student portfolio and print & book" className="pb-16 lg:pb-20">
      <Container className="grid gap-5 lg:grid-cols-2">
        <article
          data-reveal
          aria-labelledby="portfolio-title"
          className="grid items-center gap-6 rounded-[26px] border border-line bg-surface p-5 shadow-sm sm:grid-cols-[0.9fr_1fr] sm:p-6"
        >
          <PortfolioSample />
          <div className="flex flex-col gap-3">
            <Eyebrow>Student portfolio</Eyebrow>
            <h2
              id="portfolio-title"
              className="text-2xl leading-tight font-extrabold !text-primary-800 sm:text-[1.7rem]"
            >
              Your CV, as a link you can share.
            </h2>
            <p className="text-[0.9375rem] leading-relaxed text-body">
              Build your student profile, show your skills and projects, and send the link with
              internship and job applications. It also saves as a clean PDF.
            </p>
            <Link href={ROUTES.mePortfolio} className="btn-primary mt-1 !h-11 w-fit !px-5 !text-sm">
              Create Your Profile
              <Icon name="arrowRight" className="size-4" />
            </Link>
          </div>
        </article>

        <article
          data-reveal
          style={stagger(1, 80)}
          aria-labelledby="print-title"
          className="grid items-center gap-6 rounded-[26px] border border-line bg-surface p-5 shadow-sm sm:grid-cols-[0.9fr_1fr] sm:p-6"
        >
          <span className="relative block aspect-[4/3] overflow-hidden rounded-2xl bg-surface-2">
            {/* eslint-disable-next-line @next/next/no-img-element -- static stock photo (CREDITS.md) */}
            <img
              src="/images/amenities/xerox.jpg"
              alt="A photocopier with stacks of printed pages"
              loading="lazy"
              decoding="async"
              className="size-full object-cover"
            />
          </span>
          <div className="flex flex-col gap-3">
            <Eyebrow>Print &amp; book</Eyebrow>
            <h2
              id="print-title"
              className="text-2xl leading-tight font-extrabold !text-primary-800 sm:text-[1.7rem]"
            >
              Order. Print. Book. Skip the queue.
            </h2>
            <p className="text-[0.9375rem] leading-relaxed text-body">
              Send your notes to a xerox shop near college, order from a mess or café, or book an
              appointment, and collect it when it is ready.
            </p>
            <Link
              href={ROUTES.serviceType('PRINT')}
              className="mt-1 inline-flex h-11 w-fit items-center gap-2 rounded-full bg-primary-800 px-5 text-sm font-semibold text-white shadow-sm transition-colors hover:bg-primary-900"
            >
              Explore Services
              <Icon name="arrowRight" className="size-4" />
            </Link>
          </div>
        </article>
      </Container>
    </section>
  );
}

/** A small sample of a portfolio page: placeholder text, never a real student. */
function PortfolioSample() {
  return (
    <figure
      aria-label="Example of a student portfolio page"
      className="relative overflow-hidden rounded-2xl bg-surface shadow-[0_20px_50px_-26px_rgb(11_74_40/0.5)] ring-1 ring-line"
    >
      <div className="relative h-14 bg-gradient-to-br from-primary-900 via-primary-700 to-[#1d6b4f]">
        <span className="absolute top-2 right-2 rounded-full bg-white/15 px-2 py-0.5 text-[10px] font-semibold text-white">
          Example
        </span>
      </div>
      <div className="px-4 pb-4">
        <span className="relative -mt-7 flex size-14 items-center justify-center rounded-full bg-primary-100 font-display text-lg font-extrabold text-primary-700 ring-4 ring-surface">
          YN
        </span>
        <p className="mt-2 font-display text-base font-extrabold text-ink">Your name</p>
        <p className="text-xs text-body">Full stack developer</p>
        <ul className="mt-3 flex flex-col gap-1.5 text-xs text-ink">
          {['React · Next.js', 'Node.js · Express', 'Web developer'].map((line) => (
            <li key={line} className="flex items-center gap-2">
              <span className="flex size-4 items-center justify-center rounded-full bg-accent-50 text-accent-600">
                <Icon name="check" className="size-3" />
              </span>
              {line}
            </li>
          ))}
        </ul>
        <span className="mt-3 inline-flex items-center gap-1.5 rounded-full bg-accent-50 px-2 py-0.5 text-[10px] font-medium text-accent-700">
          <Icon name="userCheck" className="size-3" />
          Verified student
        </span>
      </div>
    </figure>
  );
}
