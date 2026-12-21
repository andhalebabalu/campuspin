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

/** The small label above a section heading ("WHY CAMPUSPIN"). */
export function Eyebrow({ children, dark = false }: { children: ReactNode; dark?: boolean }) {
  return (
    <p
      className={`flex w-fit items-center gap-2 text-xs font-bold tracking-[0.12em] uppercase ${
        dark ? 'text-[#9fd8a8]' : 'text-brand'
      }`}
    >
      <span aria-hidden="true" className="h-px w-6 bg-current" />
      {children}
    </p>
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
      <Eyebrow>{eyebrow}</Eyebrow>
      <h2
        id={id}
        className="max-w-3xl text-3xl leading-[1.15] font-extrabold tracking-tight text-ink sm:text-4xl lg:text-[2.75rem]"
      >
        {title}
      </h2>
      {lead && <p className="measure text-base leading-relaxed text-body sm:text-lg">{lead}</p>}
    </div>
  );
}

/** A handwritten note with a curly arrow, like the ones pencilled around the mockups. */
export function HandNote({
  children,
  className = '',
  arrow = 'down-left',
  light = false,
}: {
  children: ReactNode;
  className?: string;
  arrow?: 'down-left' | 'up-right' | 'down-right' | 'none';
  light?: boolean;
}) {
  const stroke = light ? 'stroke-white' : 'stroke-primary-800';
  return (
    <div
      aria-hidden="true"
      className={`pointer-events-none flex flex-col font-[family-name:var(--font-hand)] text-2xl leading-tight ${
        light ? 'text-white' : 'text-primary-800'
      } ${className}`}
    >
      {arrow === 'up-right' && (
        <svg
          viewBox="0 0 60 50"
          className={`ml-auto h-10 w-12 fill-none ${stroke}`}
          strokeWidth="2"
        >
          <path d="M4 46 C 14 20, 30 30, 26 18 C 22 8, 40 6, 54 6" strokeLinecap="round" />
          <path d="M46 1 L55 6 L47 12" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      )}
      <span className="-rotate-6">{children}</span>
      {arrow === 'down-left' && (
        <svg viewBox="0 0 60 50" className={`h-10 w-12 fill-none ${stroke}`} strokeWidth="2">
          <path d="M56 4 C 40 10, 46 26, 34 30 C 22 34, 14 30, 6 44" strokeLinecap="round" />
          <path d="M3 34 L6 45 L16 41" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      )}
      {arrow === 'down-right' && (
        <svg
          viewBox="0 0 60 50"
          className={`ml-auto h-10 w-12 fill-none ${stroke}`}
          strokeWidth="2"
        >
          <path d="M4 4 C 20 10, 14 26, 26 30 C 38 34, 46 30, 54 44" strokeLinecap="round" />
          <path d="M44 41 L54 45 L57 34" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      )}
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
    <div className={`mx-auto w-full max-w-6xl px-4 sm:px-6 lg:px-8 ${className}`}>{children}</div>
  );
}
