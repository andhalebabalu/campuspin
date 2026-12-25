import Link from 'next/link';
import { Icon } from '@/components/ui/icon';
import { Logo } from '@/components/ui/logo';
import { BRAND, COVERAGE_LINE } from '@/constants/brand';
import { CONTACT_EMAIL } from '@/constants/legal';
import { ROUTES } from '@/constants/routes';

/** Only pages that exist are linked: Help Center, Careers and the rest get added when they ship. */
const COLUMNS = [
  {
    title: 'Product',
    links: [
      { href: ROUTES.search, label: 'Explore' },
      { href: ROUTES.colleges, label: 'Colleges' },
      { href: ROUTES.community, label: 'Campus community' },
      { href: ROUTES.marketplace, label: 'Buy & sell' },
      { href: ROUTES.features, label: 'All features' },
    ],
  },
  {
    title: 'For students',
    links: [
      { href: ROUTES.forStudents, label: 'Why students use it' },
      { href: ROUTES.todaysMenus, label: 'Today’s mess menus' },
      { href: ROUTES.offers, label: 'Student offers' },
      { href: ROUTES.mePortfolio, label: 'Student portfolio' },
      { href: ROUTES.suggestPlace, label: 'Suggest a place' },
    ],
  },
  {
    title: 'For business',
    links: [
      { href: ROUTES.forBusinesses, label: 'Why list on CampusPin' },
      { href: ROUTES.registerBusiness, label: 'List your business' },
      { href: ROUTES.businessLogin, label: 'Business dashboard' },
    ],
  },
  {
    title: 'Company',
    links: [
      { href: ROUTES.about, label: 'About us' },
      { href: ROUTES.contact, label: 'Contact us' },
      ...(CONTACT_EMAIL ? [{ href: `mailto:${CONTACT_EMAIL}`, label: CONTACT_EMAIL }] : []),
    ],
  },
  {
    title: 'Legal',
    links: [
      { href: ROUTES.privacy, label: 'Privacy policy' },
      { href: ROUTES.terms, label: 'Terms & conditions' },
      { href: ROUTES.refunds, label: 'Refunds & cancellation' },
      { href: ROUTES.cookies, label: 'Cookie policy' },
      { href: ROUTES.communityGuidelines, label: 'Community guidelines' },
      { href: ROUTES.grievance, label: 'Grievance officer' },
    ],
  },
];

/**
 * CampusPin's social accounts. Empty until real accounts exist: the row only appears once a URL is
 * filled in here, so the footer never links to a profile that is not there.
 */
const SOCIAL_LINKS: Array<{ href: string; label: string }> = [];

export function Footer() {
  return (
    <footer className="relative isolate overflow-hidden bg-primary-900 text-white/75">
      <div className="mx-auto grid w-full max-w-site gap-12 px-4 py-16 sm:px-6 lg:grid-cols-[1.35fr_repeat(5,1fr)] lg:gap-6 lg:px-8 lg:py-20">
        <div className="flex flex-col gap-4">
          <Link
            href={ROUTES.home}
            aria-label={`${BRAND.name} home`}
            className="w-fit rounded-2xl bg-white px-4 py-2.5 shadow-lg"
          >
            <Logo className="h-8" decorative />
          </Link>
          <p className="text-sm font-bold text-primary-300">Discover. Connect. Explore.</p>
          <p className="max-w-xs text-[0.9375rem] leading-relaxed text-white/70">
            {BRAND.description}
          </p>
          <p className="flex max-w-xs items-start gap-2 text-sm text-white/60">
            <span
              className="mt-2 size-1.5 shrink-0 rounded-full bg-primary-400"
              aria-hidden="true"
            />
            {COVERAGE_LINE}
          </p>
          <div className="mt-2 flex flex-col gap-2">
            <p className="text-sm font-bold text-white">Stay connected</p>
            <Link
              href={ROUTES.download}
              className="inline-flex h-10 w-fit items-center gap-2 rounded-full bg-brand px-4 text-sm font-semibold text-white transition-colors hover:bg-primary-500"
            >
              <Icon name="download" className="size-4" />
              Get the Android app
            </Link>
          </div>
          {SOCIAL_LINKS.length > 0 && (
            <ul className="flex gap-4 text-sm">
              {SOCIAL_LINKS.map((link) => (
                <li key={link.href}>
                  <a
                    href={link.href}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="link-draw text-white/70 hover:text-white"
                  >
                    {link.label}
                  </a>
                </li>
              ))}
            </ul>
          )}
        </div>

        <div className="grid grid-cols-2 gap-x-6 gap-y-10 sm:grid-cols-3 lg:col-span-5 lg:grid-cols-5">
          {COLUMNS.map((column) => (
            <nav key={column.title} aria-label={column.title} className="flex flex-col gap-4">
              <h2 className="text-sm font-bold !text-white">{column.title}</h2>
              <ul className="flex flex-col gap-2.5">
                {column.links.map((link) => (
                  <li key={link.label}>
                    <Link
                      href={link.href}
                      className="link-draw text-sm break-words text-white/70 hover:text-white"
                    >
                      {link.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </nav>
          ))}
        </div>
      </div>

      <div className="border-t border-white/10">
        <div className="mx-auto flex w-full max-w-site flex-col gap-2 px-4 pt-6 pb-8 text-xs text-white/60 sm:flex-row sm:flex-wrap sm:items-center sm:justify-between sm:px-6 sm:pb-8 lg:px-8">
          <span>
            © {new Date().getFullYear()} {BRAND.name}. All rights reserved.
          </span>
          <span className="inline-flex items-center gap-1">
            Made with <Icon name="heart" className="size-3.5 text-rose-600" /> for the campus
            community, in India
          </span>
          {/* Required by the ODbL: imported college locations and nearby places come from OSM. */}
          <span>
            Place and map data ©{' '}
            <a
              href="https://www.openstreetmap.org/copyright"
              target="_blank"
              rel="noopener noreferrer"
              className="underline underline-offset-2 hover:text-white"
            >
              OpenStreetMap contributors
            </a>
          </span>
        </div>
      </div>
      <span
        aria-hidden="true"
        className="pointer-events-none absolute -top-32 -right-24 -z-10 size-96 rounded-full bg-primary-700/40 blur-3xl"
      />
    </footer>
  );
}
