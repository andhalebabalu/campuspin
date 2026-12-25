import Link from 'next/link';
import type { CSSProperties } from 'react';
import { Icon, type IconName } from '@/components/ui/icon';
import { ROUTES } from '@/constants/routes';

/** Light and deep stop of each tile's gradient, and the colour of its glow. */
const TONES = {
  green: ['#5ee08a', '#14953f', '20 149 63'],
  blue: ['#7cb8ff', '#2563eb', '37 99 235'],
  orange: ['#ffc078', '#f2681a', '242 104 26'],
  violet: ['#c7b3ff', '#7444e0', '116 68 224'],
  pink: ['#ffa8cf', '#de2f7d', '222 47 125'],
  amber: ['#ffe066', '#f29a0b', '242 154 11'],
  teal: ['#6ee7d8', '#0d9488', '13 148 136'],
} as const;

export type IconTone = keyof typeof TONES;

const SIZES = {
  md: { tile: 'size-14 rounded-2xl', glyph: 'size-7' },
  lg: { tile: 'size-16 rounded-[1.25rem]', glyph: 'size-8' },
} as const;

/**
 * A glossy "3D" icon tile: a gradient lit from the top left, a soft gloss on top, a shadow inside
 * the bottom edge and a coloured glow below. It tilts and lifts when its card (`group`) is hovered.
 */
export function Icon3D({
  name,
  tone,
  size = 'md',
  className = '',
}: {
  name: IconName;
  tone: IconTone;
  size?: keyof typeof SIZES;
  className?: string;
}) {
  const [light, deep, glow] = TONES[tone];
  return (
    <span
      aria-hidden="true"
      style={
        {
          background: `linear-gradient(145deg, ${light} 0%, ${deep} 100%)`,
          boxShadow: `inset 0 2px 1px rgb(255 255 255 / 0.55), inset 0 -5px 10px rgb(0 0 0 / 0.18), 0 14px 22px -10px rgb(${glow} / 0.65)`,
        } as CSSProperties
      }
      className={`icon-3d relative grid shrink-0 place-items-center ${SIZES[size].tile} ${className}`}
    >
      <span className="absolute inset-x-[18%] top-[8%] h-[34%] rounded-full bg-white/40" />
      <Icon
        name={name}
        className={`relative ${SIZES[size].glyph} text-white drop-shadow-[0_2px_1px_rgb(0_0_0/0.25)]`}
      />
    </span>
  );
}

/** A phone with a download arrow: our own mark for the APK (no store badge: not on Google Play). */
function ApkGlyph({ className = '' }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true" className={className} fill="none">
      <rect x="6" y="2" width="12" height="20" rx="3" fill="currentColor" />
      <rect x="10" y="4" width="4" height="1.2" rx=".6" fill="#3ddc84" />
      <path
        d="M12 8.5v6.2m0 0-2.6-2.6M12 14.7l2.6-2.6"
        stroke="#3ddc84"
        strokeWidth="1.8"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <rect x="9" y="17.4" width="6" height="1.4" rx=".7" fill="#3ddc84" />
    </svg>
  );
}

/** "Download for Android": opens the website's APK download page. */
export function ApkButton({
  dark = false,
  className = '',
}: {
  dark?: boolean;
  className?: string;
}) {
  return (
    <Link
      href={ROUTES.download}
      className={`group inline-flex h-14 items-center gap-3 rounded-2xl whitespace-nowrap px-4 pr-5 transition-[background-color,transform,box-shadow] duration-200 hover:-translate-y-0.5 ${
        dark
          ? 'bg-ink-900 text-white ring-1 ring-white/20 hover:bg-black'
          : 'bg-ink-900 text-white shadow-[0_14px_24px_-14px_rgb(10_23_16/0.8)] hover:bg-black'
      } ${className}`}
    >
      <span className="grid size-9 place-items-center rounded-xl bg-[#3ddc84] text-ink-900 transition-transform duration-300 group-hover:rotate-[-8deg]">
        <ApkGlyph className="size-6" />
      </span>
      <span className="flex flex-col text-left leading-tight">
        <span className="text-[0.65rem] font-medium tracking-wide text-white/70 uppercase">
          Download for
        </span>
        <span className="text-[1.05rem] font-bold">Android · APK</span>
      </span>
      <Icon
        name="download"
        className="ml-1 size-4 text-white/70 transition-transform duration-200 group-hover:translate-y-0.5"
      />
    </Link>
  );
}
