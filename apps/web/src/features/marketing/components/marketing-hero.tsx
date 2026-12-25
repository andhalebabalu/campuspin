import Link from 'next/link';
import type { ReactNode } from 'react';
import { RevealTitle } from '@/components/motion/reveal-title';
import { Tilt } from '@/components/motion/tilt';
import { Icon, type IconName } from '@/components/ui/icon';
import { CTA_CLASSES, CTA_OUTLINE_CLASSES } from '@/features/landing/components/primitives';

export interface HeroAction {
  href: string;
  label: string;
  icon?: IconName;
}

/**
 * The top of a marketing page: an eyebrow, a headline that rises word by word, a lead and two
 * actions on the left; a picture (phones, a dashboard) on the right that leans towards the mouse.
 * Soft colour fields drift behind; the site-wide map network shows through.
 */
export function MarketingHero({
  eyebrow,
  eyebrowIcon = 'sparkles',
  title,
  highlight,
  lead,
  primary,
  secondary,
  visual,
  children,
}: {
  eyebrow: string;
  eyebrowIcon?: IconName;
  title: string;
  /** Words of the title drawn in green. */
  highlight: string[];
  lead: string;
  primary: HeroAction;
  secondary?: HeroAction;
  visual: ReactNode;
  /** Under the buttons (stats, a note). */
  children?: ReactNode;
}) {
  return (
    <section className="relative isolate overflow-hidden">
      <div aria-hidden="true" className="pointer-events-none absolute inset-0 -z-10">
        <div className="absolute inset-0 bg-linear-to-b from-primary-100/60 via-primary-50/30 to-transparent" />
        <div className="absolute -top-32 -left-24 size-[28rem] animate-blob rounded-full bg-primary-200/40 blur-3xl" />
        <div className="absolute top-24 -right-24 size-[26rem] animate-blob rounded-full bg-accent-400/15 blur-3xl [animation-delay:-6s]" />
        <div className="absolute inset-0 bg-[radial-gradient(var(--color-primary-200)_1px,transparent_1px)] [mask-image:radial-gradient(ellipse_at_top,black_25%,transparent_70%)] bg-[size:22px_22px] opacity-50" />
      </div>

      <div className="mx-auto grid w-full max-w-site items-center gap-12 px-4 pt-12 pb-16 sm:px-6 lg:grid-cols-[1.05fr_1fr] lg:px-8 lg:pt-16 lg:pb-20">
        <div className="flex min-w-0 flex-col gap-6">
          <span className="inline-flex w-fit animate-fade-up items-center gap-1.5 rounded-full border border-primary-200 bg-surface/90 px-3 py-1 text-xs font-semibold text-primary-800 shadow-xs">
            <Icon name={eyebrowIcon} className="size-3.5 text-accent-600" />
            {eyebrow}
          </span>
          <RevealTitle
            text={title}
            highlight={highlight}
            delayMs={80}
            className="text-4xl leading-[1.08] font-extrabold text-primary-800 sm:text-5xl lg:text-[3.3rem]"
          />
          <p className="max-w-lg animate-fade-up text-base leading-relaxed text-body [animation-delay:350ms] sm:text-lg">
            {lead}
          </p>
          <div className="flex animate-fade-up flex-wrap gap-3 [animation-delay:450ms]">
            <Link href={primary.href} className={CTA_CLASSES}>
              {primary.icon && <Icon name={primary.icon} className="size-4" />}
              {primary.label}
              {!primary.icon && <Icon name="arrowRight" className="size-4" />}
            </Link>
            {secondary && (
              <Link href={secondary.href} className={CTA_OUTLINE_CLASSES}>
                {secondary.icon && <Icon name={secondary.icon} className="size-4" />}
                {secondary.label}
              </Link>
            )}
          </div>
          {children && <div className="animate-fade-up [animation-delay:550ms]">{children}</div>}
        </div>

        <div className="animate-fade-up [animation-delay:200ms]">
          <Tilt max={6}>{visual}</Tilt>
        </div>
      </div>
    </section>
  );
}
