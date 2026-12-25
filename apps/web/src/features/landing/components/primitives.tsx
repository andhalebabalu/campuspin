import type { CSSProperties, ReactNode } from 'react';
import { Icon, type IconName } from '@/components/ui/icon';
import { TONES, type Tone } from '@/features/landing/lib/landing-content';

const CHIP_SIZES = {
  sm: 'size-8 rounded-lg [&>svg]:size-4',
  md: 'size-11 rounded-xl [&>svg]:size-5',
  lg: 'size-14 rounded-xl [&>svg]:size-6',
} as const;

/** The primary call-to-action link: a brand-green pill (lift, press and shine in globals.css). */
export const CTA_CLASSES = 'btn-primary';

/** The outlined companion to {@link CTA_CLASSES}. */
export const CTA_OUTLINE_CLASSES = 'btn-secondary';

/** A tinted square with an outline icon in it: one style on every page. */
export function IconChip({
  icon,
  tone = 'blue',
  size = 'md',
  className = '',
}: {
  icon: IconName;
  tone?: Tone;
  size?: keyof typeof CHIP_SIZES;
  className?: string;
}) {
  return (
    <span
      className={`inline-flex shrink-0 items-center justify-center ${CHIP_SIZES[size]} ${TONES[tone]} ${className}`}
    >
      <Icon name={icon} />
    </span>
  );
}

/** Style for the nth item of a row that reveals on scroll: each one a beat after the last. */
export function stagger(index: number, stepMs = 80): CSSProperties {
  return { '--reveal-delay': `${index * stepMs}ms` } as CSSProperties;
}

/** The small label above a section heading ("— WHY CAMPUSPIN? —"); centred ones get a line each side. */
export function Eyebrow({
  children,
  dark = false,
  centered = false,
}: {
  children: ReactNode;
  dark?: boolean;
  centered?: boolean;
}) {
  return (
    <p
      className={`flex w-fit items-center gap-2 text-xs font-bold tracking-[0.12em] uppercase ${
        dark ? 'text-[#9fd8a8]' : 'text-brand'
      }`}
    >
      <span aria-hidden="true" className="h-px w-6 bg-current" />
      {children}
      {centered && <span aria-hidden="true" className="h-px w-6 bg-current" />}
    </p>
  );
}

/** A word or two of a heading in green with a hand-drawn yellow underline ("one platform"). */
export function Highlight({ children }: { children: ReactNode }) {
  return (
    <span className="relative inline-block text-accent-600">
      {children}
      <svg
        aria-hidden="true"
        viewBox="0 0 200 12"
        preserveAspectRatio="none"
        className="absolute -bottom-1.5 left-0 h-2.5 w-full text-amber-600/80"
      >
        <path
          d="M3 9C50 3 120 2 197 6"
          fill="none"
          stroke="currentColor"
          strokeWidth="4"
          strokeLinecap="round"
        />
      </svg>
    </span>
  );
}

/** A handwritten aside next to a heading ("It's that Simple!"). Decorative. */
export function ScriptNote({
  children,
  className = '',
}: {
  children: ReactNode;
  className?: string;
}) {
  return (
    <span
      aria-hidden="true"
      className={`pointer-events-none font-display text-2xl leading-tight font-extrabold text-primary-700 italic select-none ${className}`}
    >
      {children}
      <svg viewBox="0 0 120 10" className="mt-0.5 block h-2 w-full text-primary-500">
        <path
          d="M2 7C40 2 80 2 118 5"
          fill="none"
          stroke="currentColor"
          strokeWidth="3"
          strokeLinecap="round"
        />
      </svg>
    </span>
  );
}

/** Eyebrow pill + heading + optional lead, used at the top of every section. */
export function SectionHeading({
  eyebrow,
  title,
  lead,
  id,
  align = 'left',
}: {
  eyebrow: string;
  title: ReactNode;
  lead?: ReactNode;
  id?: string;
  align?: 'left' | 'center';
}) {
  return (
    <div
      data-reveal
      className={`flex flex-col gap-4 ${align === 'center' ? 'items-center text-center' : ''}`}
    >
      <Eyebrow centered={align === 'center'}>{eyebrow}</Eyebrow>
      <h2
        id={id}
        className="max-w-3xl text-3xl leading-[1.15] font-extrabold tracking-tight !text-primary-800 sm:text-4xl lg:text-[2.6rem]"
      >
        {title}
      </h2>
      {lead && <p className="measure text-base leading-relaxed text-body sm:text-lg">{lead}</p>}
    </div>
  );
}

/** Page-width container shared by every section so edges line up. */
export function Container({
  children,
  className = '',
}: {
  children: ReactNode;
  className?: string;
}) {
  return (
    <div className={`mx-auto w-full max-w-site px-4 sm:px-6 lg:px-8 ${className}`}>{children}</div>
  );
}
