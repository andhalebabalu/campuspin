import type { CollegeFacets } from '@platform/contracts';
import { Icon, type IconName } from '@/components/ui/icon';
import { Icon3D, type IconTone } from '@/features/landing/components/icon-3d';
import { STREAM_STYLE } from '../lib/college-streams';
import { STREAM_TONE } from '../lib/stream-tone';

function Stat({
  icon,
  tone,
  value,
  label,
}: {
  icon: IconName;
  tone: IconTone;
  value: number;
  label: string;
}) {
  return (
    <div className="flex items-center gap-3 rounded-2xl bg-surface p-3.5 shadow-[0_10px_30px_-20px_rgb(8_52_29/0.35)] ring-1 ring-border">
      <Icon3D name={icon} tone={tone} className="!size-11 [&_svg]:!size-5" />
      <div>
        <p className="font-display text-xl leading-tight font-extrabold text-ink">
          {value.toLocaleString('en-IN')}
        </p>
        <p className="text-xs text-muted">{label}</p>
      </div>
    </div>
  );
}

/**
 * A drawn campus scene (no photo of any real college), matching the placeholder drawing used on
 * college cards: a main building, two wings, trees and a flag.
 */
function CampusIllustration() {
  return (
    <svg
      viewBox="0 0 520 300"
      className="h-full w-full"
      fill="none"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <circle cx="430" cy="70" r="34" className="text-amber-600/25" fill="currentColor" />
      <path d="M30 262h460" className="text-accent-700" stroke="currentColor" strokeWidth="3" />
      <path d="M20 270h480" className="text-accent-400/40" stroke="currentColor" strokeWidth="8" />
      {/* wings */}
      {[
        [70, 150, 110],
        [340, 150, 110],
      ].map(([x, y, w]) => (
        <g key={x} className="text-primary-600" stroke="currentColor" strokeWidth="3">
          <rect
            x={x}
            y={y}
            width={w}
            height={112}
            className="text-primary-100"
            fill="currentColor"
          />
          <rect x={x} y={y} width={w} height={112} />
          {[0, 1, 2].map((row) =>
            [0, 1, 2].map((col) => (
              <rect
                key={`${row}-${col}`}
                x={(x ?? 0) + 14 + col * 32}
                y={(y ?? 0) + 16 + row * 30}
                width="18"
                height="18"
                rx="2"
                className="text-white"
                fill="currentColor"
              />
            )),
          )}
        </g>
      ))}
      {/* main building */}
      <g className="text-primary-700" stroke="currentColor" strokeWidth="3">
        <path d="M160 118 260 72l100 46Z" className="text-primary-200" fill="currentColor" />
        <path d="M160 118 260 72l100 46" />
        <path d="M152 118h216" />
        <rect x="170" y="118" width="180" height="144" className="text-white" fill="currentColor" />
        <rect x="170" y="118" width="180" height="144" />
        <path d="M196 134v104M222 134v104M298 134v104M324 134v104" />
        <path
          d="M242 262v-50a18 18 0 0 1 36 0v50"
          className="text-primary-200"
          fill="currentColor"
        />
        <path d="M242 262v-50a18 18 0 0 1 36 0v50" />
        <path d="M160 246h200M150 254h220" />
        <path d="M260 72V38" />
        <path d="M260 38h26l-6 7 6 7h-26" className="text-accent-600" fill="currentColor" />
      </g>
      {/* trees */}
      {[40, 470, 200, 320].map((x, index) => (
        <g key={x} className="text-accent-700" stroke="currentColor" strokeWidth="3">
          <circle
            cx={x}
            cy={index < 2 ? 214 : 236}
            r={index < 2 ? 26 : 14}
            className="text-accent-400/50"
            fill="currentColor"
          />
          <path d={`M${x} ${index < 2 ? 238 : 250}v24`} />
        </g>
      ))}
    </svg>
  );
}

/** The directory header: title, real counts from `GET /colleges/facets`, and a drawn campus. */
export function CollegesHero({ facets }: { facets: CollegeFacets | null }) {
  const streams = facets?.streams.filter((s) => s.key !== 'other' && s.count > 0) ?? [];
  const top = [...streams].sort((a, b) => b.count - a.count).slice(0, 3);
  return (
    <section className="relative isolate overflow-hidden pb-10">
      <div
        aria-hidden="true"
        className="absolute inset-0 -z-10 bg-linear-to-b from-primary-100/70 via-primary-50/40 to-transparent"
      />
      <div className="mx-auto grid w-full max-w-site items-center gap-8 px-4 pt-8 sm:px-6 lg:grid-cols-[minmax(0,1.15fr)_minmax(0,1fr)] lg:px-8 lg:pt-12">
        <div className="flex animate-fade-up flex-col gap-4">
          <span className="inline-flex w-fit items-center gap-1.5 rounded-full bg-surface px-3 py-1 text-xs font-semibold text-primary-700 shadow-xs ring-1 ring-primary-100">
            <Icon name="graduation" className="size-3.5" />
            Explore colleges
          </span>
          <h1 className="font-display text-4xl leading-[1.05] font-extrabold text-ink sm:text-5xl lg:text-[3.4rem]">
            Discover colleges in{' '}
            <span className="relative inline-block text-brand">
              five regions
              <svg
                aria-hidden="true"
                viewBox="0 0 200 12"
                preserveAspectRatio="none"
                className="absolute -bottom-1 left-0 h-3 w-full text-primary-300"
              >
                <path
                  d="M2 9c40-6 120-8 196-3"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="5"
                  strokeLinecap="round"
                />
              </svg>
            </span>
          </h1>
          <p className="max-w-xl text-base text-body sm:text-lg">
            Pune, Navi Mumbai, Nashik, Ahilyanagar and Chhatrapati Sambhajinagar, from the official
            government lists: see what each college teaches, then check the hostels, messes,
            libraries and buses around it.
          </p>
          {facets && (
            <div className="mt-1 grid grid-cols-2 gap-3 sm:grid-cols-4">
              <Stat icon="building" tone="green" value={facets.total} label="Colleges" />
              <Stat icon="book" tone="violet" value={streams.length} label="Streams" />
              <Stat icon="pin" tone="orange" value={facets.cities.length} label="Talukas covered" />
              <Stat icon="shield" tone="blue" value={facets.verified} label="Staff-verified" />
            </div>
          )}
        </div>

        <div className="relative hidden animate-fade-up [animation-delay:120ms] lg:block">
          <div className="relative overflow-hidden rounded-[2rem] bg-linear-to-br from-surface via-primary-50 to-primary-100 p-6 shadow-[0_40px_80px_-40px_rgb(8_52_29/0.45)] ring-1 ring-primary-100">
            <div className="aspect-[52/30]">
              <CampusIllustration />
            </div>
            <p className="absolute top-5 right-6 -rotate-6 font-serif text-xl text-primary-700 italic">
              Better education,
              <br />
              brighter future
            </p>
          </div>
          {top.map((stream, index) => (
            <span
              key={stream.key}
              className={`phone-float absolute flex items-center gap-2 rounded-2xl bg-surface py-2 pr-3.5 pl-2 shadow-[0_20px_40px_-18px_rgb(8_52_29/0.45)] ring-1 ring-border ${
                ['-top-4 left-8', 'top-1/2 -left-8', '-bottom-5 right-10'][index]
              }`}
              style={{ animationDelay: `${index * -1.4}s` }}
            >
              <Icon3D
                name={STREAM_STYLE[stream.key].icon}
                tone={STREAM_TONE[stream.key]}
                className="!size-9 [&_svg]:!size-4"
              />
              <span className="flex flex-col leading-tight">
                <span className="text-sm font-bold text-ink">
                  {stream.count.toLocaleString('en-IN')}
                </span>
                <span className="text-[11px] text-muted">{stream.label}</span>
              </span>
            </span>
          ))}
        </div>
      </div>
    </section>
  );
}
