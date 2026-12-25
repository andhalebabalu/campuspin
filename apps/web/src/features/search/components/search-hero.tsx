import Link from 'next/link';
import { Icon, type IconName } from '@/components/ui/icon';
import { ROUTES } from '@/constants/routes';
import { COVERAGE } from '@/constants/brand';
import { Icon3D, type IconTone } from '@/features/landing/components/icon-3d';

/** Where Explore leads besides the place search (these used to sit in the top menu). */
const EXPLORE_LINKS = [
  { href: ROUTES.colleges, label: 'Colleges', icon: 'graduation', tone: 'green' },
  { href: ROUTES.todaysMenus, label: 'Today’s menus', icon: 'utensils', tone: 'orange' },
  { href: ROUTES.offers, label: 'Student offers', icon: 'receipt', tone: 'pink' },
  { href: ROUTES.features, label: 'All features', icon: 'layers', tone: 'violet' },
] as const satisfies ReadonlyArray<{ href: string; label: string; icon: IconName; tone: IconTone }>;

/**
 * The Explore page's header: the title and links on the left; on the right the owner's picture of
 * two students finding the places around their college on CampusPin (the distances in it are part
 * of the artwork, not data), labelled with the area being searched (the chosen college, or the
 * districts we cover).
 */
export function SearchHero({ area }: { area: { name: string; city: string } | null }) {
  return (
    <section className="relative isolate overflow-hidden pb-14">
      <div
        aria-hidden="true"
        className="absolute inset-0 -z-10 bg-linear-to-b from-primary-100/70 via-primary-50/40 to-transparent"
      />

      <div className="mx-auto grid w-full max-w-site items-center gap-8 px-4 pt-8 sm:px-6 md:grid-cols-[1.25fr_1fr] lg:px-8 lg:pt-12">
        <div className="flex animate-fade-up flex-col gap-4">
          <span className="inline-flex w-fit items-center gap-1.5 rounded-full bg-surface px-3 py-1 text-xs font-semibold text-primary-700 shadow-xs ring-1 ring-primary-100">
            <Icon name="pin" className="size-3.5" />
            Explore your campus area
          </span>
          <h1 className="font-display text-4xl leading-[1.05] font-extrabold text-ink sm:text-5xl lg:text-6xl">
            Find everything around your{' '}
            <span className="relative inline-block text-brand">
              campus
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
          <p className="max-w-lg text-base text-body sm:text-lg">
            Rooms, PGs, messes, libraries, gyms, cafés, xerox shops and services, sorted by how far
            they are from your college.
          </p>
          <nav aria-label="Explore more" className="mt-1 flex flex-wrap gap-2">
            {EXPLORE_LINKS.map((link) => (
              <Link
                key={link.href}
                href={link.href}
                className="group inline-flex items-center gap-2 rounded-full bg-surface py-1 pr-4 pl-1 text-sm font-semibold text-ink shadow-xs ring-1 ring-border transition hover:-translate-y-0.5 hover:ring-primary-200"
              >
                <Icon3D
                  name={link.icon}
                  tone={link.tone}
                  className="!size-8 !rounded-full [&_svg]:!size-4"
                />
                {link.label}
              </Link>
            ))}
          </nav>
        </div>

        <div className="relative isolate mx-auto hidden w-full max-w-[34rem] animate-fade-up [animation-delay:120ms] md:block">
          <span
            aria-hidden="true"
            className="absolute inset-x-[6%] top-[14%] bottom-0 -z-10 rounded-t-full bg-linear-to-b from-primary-200/80 via-primary-100/60 to-transparent"
          />
          <span
            aria-hidden="true"
            className="about-spin absolute inset-x-[2%] top-[8%] -z-10 aspect-square rounded-full border-2 border-dashed border-primary-300/60"
          />
          {/* eslint-disable-next-line @next/next/no-img-element -- one static, already-optimised picture */}
          <img
            src="/images/hero/explore-students.webp"
            width={900}
            height={996}
            alt="Illustration of two students finding places on CampusPin, with a PG, mess, library, gym, café and xerox shop marked around their college"
            fetchPriority="high"
            decoding="async"
            className="h-auto w-full [mask-image:linear-gradient(to_bottom,black_82%,transparent)]"
          />

          <div className="phone-float absolute bottom-[10%] -left-4 flex max-w-[18rem] items-center gap-3 rounded-2xl bg-surface px-4 py-3 shadow-[0_20px_40px_-18px_rgb(8_52_29/0.45)] ring-1 ring-border">
            <span className="grid size-10 shrink-0 place-items-center rounded-xl bg-primary-50 text-primary-700">
              <Icon name="navigation" className="size-5" />
            </span>
            <span className="flex min-w-0 flex-col text-sm">
              <span className="text-xs font-semibold text-muted">Searching around</span>
              <span className="line-clamp-2 font-bold text-ink">
                {area ? `${area.name}, ${area.city}` : COVERAGE}
              </span>
            </span>
          </div>
        </div>
      </div>
    </section>
  );
}
