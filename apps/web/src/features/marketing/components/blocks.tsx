import Link from 'next/link';
import type { ReactNode } from 'react';
import { CountUp } from '@/components/motion/count-up';
import { Icon, type IconName } from '@/components/ui/icon';
import { Container, CTA_CLASSES, stagger } from '@/features/landing/components/primitives';
import { CATEGORY_TONES, type CategoryTone } from '@/features/places/lib/category-visual';

/** A grid of icon cards that lift and glow under the mouse. */
export function IconCardGrid({
  items,
  columns = 3,
}: {
  items: Array<{ icon: IconName; tone: CategoryTone; title: string; body: string; href?: string }>;
  columns?: 2 | 3 | 4;
}) {
  const cols = {
    2: 'sm:grid-cols-2',
    3: 'sm:grid-cols-2 lg:grid-cols-3',
    4: 'sm:grid-cols-2 lg:grid-cols-4',
  }[columns];
  return (
    <ul className={`grid gap-5 ${cols}`}>
      {items.map((item, index) => {
        const body = (
          <>
            <span
              className={`flex size-12 items-center justify-center rounded-2xl transition-transform duration-500 group-hover:scale-110 group-hover:-rotate-6 ${CATEGORY_TONES[item.tone]}`}
            >
              <Icon name={item.icon} className="size-6" />
            </span>
            <h3 className="text-lg font-extrabold text-primary-800">{item.title}</h3>
            <p className="text-sm leading-relaxed text-body">{item.body}</p>
            {item.href && (
              <span className="mt-auto inline-flex items-center gap-1 text-sm font-semibold text-primary-700">
                Learn more
                <Icon
                  name="arrowRight"
                  className="size-4 transition-transform group-hover:translate-x-1"
                />
              </span>
            )}
          </>
        );
        const classes =
          'group flex h-full flex-col gap-3 rounded-2xl border border-line bg-surface p-6 shadow-xs transition-all duration-300 hover:-translate-y-1.5 hover:shadow-xl';
        return (
          <li key={item.title} data-reveal style={stagger(index % columns, 90)}>
            {item.href ? (
              <Link href={item.href} data-spotlight className={classes}>
                {body}
              </Link>
            ) : (
              <div data-spotlight className={classes}>
                {body}
              </div>
            )}
          </li>
        );
      })}
    </ul>
  );
}

/** Big numbers that count up when they come into view. */
export function StatStrip({
  stats,
}: {
  /** A number that counts up, or fixed `text`. */
  stats: Array<{ value?: number; text?: string; suffix?: string; label: string }>;
}) {
  return (
    <dl className="grid grid-cols-2 gap-4 lg:grid-cols-4">
      {stats.map((stat, index) => (
        <div
          key={stat.label}
          data-reveal
          data-spotlight
          style={stagger(index, 90)}
          className="flex flex-col gap-1 rounded-2xl border border-line bg-surface p-5 text-center shadow-xs"
        >
          <dt className="order-2 text-sm text-body">{stat.label}</dt>
          <dd className="order-1 font-display text-3xl font-extrabold text-primary-800 sm:text-4xl">
            {stat.text ?? (
              <>
                <CountUp value={stat.value ?? 0} />
                <span className="text-accent-600">{stat.suffix ?? '+'}</span>
              </>
            )}
          </dd>
        </div>
      ))}
    </dl>
  );
}

/** Numbered steps joined by a dashed line. */
export function StepRow({
  steps,
}: {
  steps: Array<{ icon: IconName; title: string; body: string }>;
}) {
  return (
    <ol className="relative grid gap-6 md:grid-cols-4">
      <span
        aria-hidden="true"
        className="absolute top-7 right-[12%] left-[12%] hidden border-t-2 border-dashed border-primary-200 md:block"
      />
      {steps.map((step, index) => (
        <li
          key={step.title}
          data-reveal
          style={stagger(index, 120)}
          className="relative flex flex-col items-center gap-3 text-center"
        >
          <span className="relative flex size-14 items-center justify-center rounded-2xl bg-primary-800 text-white shadow-lg shadow-primary-800/25">
            <Icon name={step.icon} className="size-6" />
            <span className="absolute -top-2 -right-2 flex size-6 items-center justify-center rounded-full bg-accent-600 text-xs font-bold">
              {index + 1}
            </span>
          </span>
          <h3 className="text-base font-extrabold text-primary-800">{step.title}</h3>
          <p className="max-w-56 text-sm leading-relaxed text-body">{step.body}</p>
        </li>
      ))}
    </ol>
  );
}

/** Questions that open smoothly, one at a time or several. */
export function Faq({ items }: { items: Array<{ q: string; a: string }> }) {
  return (
    <div className="flex flex-col gap-3">
      {items.map((item, index) => (
        <details
          key={item.q}
          data-reveal
          style={stagger(index, 60)}
          className="group rounded-2xl border border-line bg-surface shadow-xs transition-shadow open:shadow-md"
        >
          <summary className="flex cursor-pointer list-none items-center justify-between gap-4 px-5 py-4 text-left text-base font-bold text-primary-800 [&::-webkit-details-marker]:hidden">
            {item.q}
            <span className="flex size-8 shrink-0 items-center justify-center rounded-full bg-primary-50 text-primary-600 transition-transform duration-300 group-open:rotate-45">
              <Icon name="plus" className="size-4" />
            </span>
          </summary>
          <p className="animate-fade-down px-5 pb-5 text-sm leading-relaxed text-body">{item.a}</p>
        </details>
      ))}
    </div>
  );
}

/** A section heading for the marketing pages, centred or left. */
export function Heading({
  eyebrow,
  title,
  lead,
  center = false,
  dark = false,
}: {
  eyebrow: string;
  title: ReactNode;
  lead?: ReactNode;
  center?: boolean;
  dark?: boolean;
}) {
  return (
    <div
      data-reveal
      className={`flex flex-col gap-3 ${center ? 'mx-auto max-w-2xl items-center text-center' : ''}`}
    >
      <p
        className={`w-fit rounded-full px-2.5 py-1 text-[11px] font-bold tracking-[0.08em] uppercase ${
          dark ? 'bg-accent-600 text-white' : 'bg-accent-50 text-accent-600'
        }`}
      >
        {eyebrow}
      </p>
      <h2
        className={`text-3xl leading-tight font-extrabold sm:text-4xl ${dark ? 'text-white' : 'text-primary-800'}`}
      >
        {title}
      </h2>
      {lead && (
        <p
          className={`max-w-xl text-base leading-relaxed ${dark ? 'text-primary-100' : 'text-body'}`}
        >
          {lead}
        </p>
      )}
    </div>
  );
}

/** The closing band on every marketing page: solid navy, one brand-green button. */
export function ClosingCta({
  title,
  lead,
  primary,
  secondary,
}: {
  title: string;
  lead: string;
  primary: { href: string; label: string };
  secondary?: { href: string; label: string };
}) {
  return (
    <section className="section-y">
      <Container>
        <div
          data-reveal
          className="rounded-3xl bg-ink px-6 py-16 text-center text-white sm:px-12 lg:py-20"
        >
          <h2 className="mx-auto max-w-2xl text-3xl leading-tight font-extrabold tracking-tight !text-white sm:text-4xl">
            {title}
          </h2>
          <p className="mx-auto mt-3 max-w-xl text-primary-100">{lead}</p>
          <div className="mt-8 flex flex-wrap justify-center gap-3">
            <Link href={primary.href} data-magnetic className={CTA_CLASSES}>
              {primary.label}
              <Icon name="arrowRight" data-arrow className="size-4" />
            </Link>
            {secondary && (
              <Link href={secondary.href} className="btn-on-dark">
                {secondary.label}
              </Link>
            )}
          </div>
        </div>
      </Container>
    </section>
  );
}

/** A centred row of pill links under a features section: the pages it leads on to. */
export function FeatureLinks({
  label,
  links,
}: {
  label: string;
  links: Array<{ href: string; label: string; icon: IconName }>;
}) {
  return (
    <nav aria-label={label} className="flex flex-wrap items-center justify-center gap-2">
      <span className="mr-1 text-sm font-semibold text-muted">{label}:</span>
      {links.map((link) => (
        <Link
          key={link.href}
          href={link.href}
          className="inline-flex items-center gap-1.5 rounded-full border border-line bg-surface px-4 py-2 text-sm font-semibold text-primary-800 shadow-xs transition-colors hover:border-primary-200 hover:bg-primary-50"
        >
          <Icon name={link.icon} className="size-4 text-primary-700" />
          {link.label}
        </Link>
      ))}
    </nav>
  );
}
