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
