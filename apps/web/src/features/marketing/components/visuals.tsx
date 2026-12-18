import type { ReactNode } from 'react';
import { HandNote } from '@/features/landing/components/primitives';

/** Three phones fanned out, the middle one in front. */
export function PhoneFan({
  left,
  center,
  right,
  note,
}: {
  left: ReactNode;
  center: ReactNode;
  right: ReactNode;
  note?: string;
}) {
  return (
    <div className="relative mx-auto flex h-[30rem] max-w-xl items-center justify-center">
      <div
        aria-hidden="true"
        className="absolute inset-10 rounded-full bg-linear-to-br from-primary-300/40 to-accent-400/30 blur-3xl"
      />
      <div className="absolute left-[4%] top-12 hidden w-44 -rotate-6 animate-float sm:block [animation-delay:-2s]">
        {left}
      </div>
      <div className="relative z-10 w-52">{center}</div>
      <div className="absolute right-[4%] top-16 hidden w-44 rotate-6 animate-float sm:block [animation-delay:-4s]">
        {right}
      </div>
      {note && (
        <HandNote
          arrow="down-left"
          className="absolute -top-2 right-0 hidden text-[1.6rem] md:flex"
        >
          {note}
        </HandNote>
      )}
    </div>
  );
}

const MOSAIC = [
  { src: '/images/amenities/mess.jpg', label: 'Mess', className: 'col-span-2 row-span-2' },
  { src: '/images/amenities/libraries.jpg', label: 'Library', className: '' },
  { src: '/images/amenities/hostels.jpg', label: 'Hostel', className: '' },
  { src: '/images/amenities/cafes-2.jpg', label: 'Café', className: '' },
  { src: '/images/amenities/xerox.jpg', label: 'Xerox', className: '' },
];

/** A grid of the everyday places around a campus. Stock photos, labelled as such. */
export function PhotoMosaic() {
  return (
    <figure className="relative">
      <div className="grid aspect-square grid-cols-3 grid-rows-3 gap-3">
        {MOSAIC.map((tile, index) => (
          <div
            key={tile.src}
            className={`group relative animate-pop overflow-hidden rounded-2xl shadow-lg ${tile.className}`}
            style={{ animationDelay: `${200 + index * 90}ms` }}
          >
            {/* eslint-disable-next-line @next/next/no-img-element -- local stock photo. */}
            <img
              src={tile.src}
              alt=""
              className="size-full object-cover transition-transform duration-700 group-hover:scale-110"
            />
            <span className="absolute bottom-2 left-2 rounded-full bg-surface/90 px-2.5 py-0.5 text-xs font-semibold text-primary-800 backdrop-blur">
              {tile.label}
            </span>
          </div>
        ))}
        <div className="flex flex-col items-center justify-center gap-1 rounded-2xl bg-primary-800 p-3 text-center text-white shadow-lg">
          <span className="font-[family-name:var(--font-hand)] text-2xl leading-tight">
            All near
            <br />
            your gate
          </span>
        </div>
      </div>
      <figcaption className="mt-2 text-right text-[11px] text-muted">
        Illustrative photos
      </figcaption>
    </figure>
  );
}

/** A slow, endless row of names (colleges on CampusPin); pauses under the mouse. */
export function NameMarquee({ names }: { names: string[] }) {
  if (names.length === 0) return null;
  const row = (hidden: boolean) => (
    <ul aria-hidden={hidden || undefined} className="flex shrink-0 gap-3 pr-3">
      {names.map((name) => (
        <li
          key={name}
          className="rounded-full border border-line bg-surface px-4 py-2 text-sm font-medium whitespace-nowrap text-primary-800 shadow-xs"
        >
          {name}
        </li>
      ))}
    </ul>
  );
  return (
    <div className="group relative overflow-hidden [mask-image:linear-gradient(to_right,transparent,black_8%,black_92%,transparent)]">
      <div className="flex w-max animate-marquee group-hover:[animation-play-state:paused]">
        {row(false)}
        {row(true)}
      </div>
    </div>
  );
}
