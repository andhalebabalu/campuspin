import type { CollegeCard as CollegeCardData } from '@platform/contracts';
import Link from 'next/link';
import { VerifiedBadge } from '@/components/ui/badge';
import { Icon } from '@/components/ui/icon';
import { ROUTES } from '@/constants/routes';
import { Icon3D } from '@/features/landing/components/icon-3d';
import { collegePhoto } from '../lib/college-profile';
import { STREAM_STYLE, managementLabel, streamLabel } from '../lib/college-streams';
import { STREAM_TONE, TONE_RGB } from '../lib/stream-tone';

/**
 * One college in the directory: its photo, or (most colleges have none yet) its stream's 3D icon
 * on a soft wash with a drawn campus outline. Never a stock photo, which could pass for the college.
 */
export function CollegeCard({ college }: { college: CollegeCardData }) {
  const photo = collegePhoto(college);
  const primary = college.streams[0] ?? 'other';
  const tone = STREAM_TONE[primary];
  const rgb = TONE_RGB[tone];
  const courses =
    college.courses ?? college.streams.map((stream) => streamLabel(stream)).join(', ');
  const href = ROUTES.collegeDetail(college.slug);

  return (
    <article className="group relative flex h-full flex-col overflow-hidden rounded-2xl bg-surface shadow-[0_1px_2px_rgb(8_52_29/0.06),0_10px_30px_-18px_rgb(8_52_29/0.25)] ring-1 ring-border transition duration-200 hover:-translate-y-1 hover:shadow-[0_2px_4px_rgb(8_52_29/0.06),0_24px_44px_-20px_rgb(8_52_29/0.35)] hover:ring-primary-200">
      <div className="relative m-2 mb-0 aspect-[16/9] overflow-hidden rounded-xl">
        {photo ? (
          // eslint-disable-next-line @next/next/no-img-element -- no remote-image domains configured yet.
          <img
            src={photo}
            alt=""
            className="size-full object-cover transition-transform duration-500 group-hover:scale-105"
            loading="lazy"
          />
        ) : (
          <div
            role="img"
            aria-label="No photo of this college yet"
            className="relative flex size-full items-center justify-center"
            style={{
              backgroundColor: `rgb(${rgb} / 0.07)`,
              backgroundImage: `radial-gradient(circle at 50% 45%, rgb(${rgb} / 0.18), transparent 62%), radial-gradient(rgb(${rgb} / 0.16) 1px, transparent 1px)`,
              backgroundSize: '100% 100%, 14px 14px',
            }}
          >
            {/* A faint campus outline along the bottom. */}
            <svg
              aria-hidden="true"
              viewBox="0 0 320 60"
              preserveAspectRatio="xMidYMax meet"
              className="absolute inset-x-0 bottom-0 h-14 w-full"
              style={{ color: `rgb(${rgb} / 0.22)` }}
              fill="currentColor"
            >
              <path d="M0 60V44h34V30h40v14h24V22l62-16 62 16v22h24V30h40v14h34v16Z" />
            </svg>
            <Icon3D
              name={STREAM_STYLE[primary].icon}
              tone={tone}
              size="lg"
              className="transition-transform duration-300 group-hover:-translate-y-1 group-hover:rotate-[-6deg]"
            />
          </div>
        )}
        {college.verified && (
          <span className="absolute top-2 left-2">
            <VerifiedBadge />
          </span>
        )}
      </div>

      <div className="flex flex-1 flex-col gap-2.5 px-4 pt-3.5 pb-4">
        <div className="flex flex-wrap items-center gap-1.5 text-xs font-semibold text-body">
          <span className="inline-flex items-center gap-1.5">
            <span className="size-2 rounded-full" style={{ backgroundColor: `rgb(${rgb})` }} />
            {streamLabel(primary)}
          </span>
          {college.streams.length > 1 && (
            <span className="rounded-full bg-[#eef2ef] px-1.5 py-0.5 text-[11px] font-medium text-muted">
              +{college.streams.length - 1} more
            </span>
          )}
        </div>

        <h3 className="line-clamp-2 text-base leading-snug font-bold text-ink">
          <Link href={href} className="after:absolute after:inset-0 focus-visible:outline-none">
            {college.shortName ?? college.name}
          </Link>
        </h3>

        <p className="flex items-center gap-1.5 text-sm text-body">
          <Icon name="pin" className="size-4 shrink-0 text-muted" />
          {college.city}
        </p>

        <div className="mt-auto flex flex-col gap-2 pt-1 text-xs">
          <p className="flex min-w-0 items-start gap-2 text-body">
            <Icon name="book" className="mt-0.5 size-3.5 shrink-0 text-muted" />
            <span className="line-clamp-1">{courses}</span>
          </p>
          <div className="flex items-center justify-between gap-2 border-t border-border pt-3">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-primary-50 px-2.5 py-1 font-semibold text-primary-800">
              <Icon name="building" className="size-3.5" />
              {managementLabel(college.management)}
            </span>
            <span className="inline-flex items-center gap-1 text-sm font-semibold text-brand transition-transform duration-150 group-hover:translate-x-0.5">
              View
              <Icon name="arrowRight" className="size-4" />
            </span>
          </div>
        </div>
      </div>
    </article>
  );
}
