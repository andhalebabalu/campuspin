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
 * New around campus → For business → Early access.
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
                className="card-link flex h-full flex-col gap-4 p-6"
              >
                <IconChip icon={feature.icon} />
                <span className="flex flex-col gap-2">
                  <h3 className="text-lg font-bold">{feature.label}</h3>
                  <p className="text-[0.9375rem] leading-relaxed text-body">{feature.body}</p>
                </span>
                <span className="mt-auto inline-flex items-center gap-1 text-sm font-semibold text-brand">
                  Learn more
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
