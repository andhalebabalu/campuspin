import Link from 'next/link';
import { Logo } from '@/components/ui/logo';
import { BRAND, COVERAGE_LINE } from '@/constants/brand';
import { CONTACT_EMAIL } from '@/constants/legal';
import { ROUTES } from '@/constants/routes';

/** Only pages that exist are linked: Help Center, Careers and the rest get added when they ship. */
const COLUMNS = [
  {
    title: 'Product',
    links: [
      { href: ROUTES.search, label: 'Discover places' },
      { href: ROUTES.colleges, label: 'Colleges' },
      { href: ROUTES.community, label: 'Community' },
      { href: ROUTES.marketplace, label: 'Marketplace' },
      { href: ROUTES.features, label: 'All features' },
      { href: ROUTES.download, label: 'Android app' },
    ],
  },
  {
    title: 'For business',
    links: [
      { href: ROUTES.forBusinesses, label: 'Why list on CampusPin' },
      { href: ROUTES.registerBusiness, label: 'List your business' },
      { href: ROUTES.businessLogin, label: 'Business login' },
      { href: ROUTES.suggestPlace, label: 'Suggest a place' },
    ],
  },
  {
    title: 'Company',
    links: [
      { href: ROUTES.about, label: 'About' },
      { href: ROUTES.forStudents, label: 'For students' },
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
    <footer className="border-t border-border bg-surface-2">
      <div className="mx-auto grid w-full max-w-6xl gap-12 px-4 py-16 sm:px-6 lg:grid-cols-[1.4fr_repeat(4,1fr)] lg:gap-8 lg:px-8 lg:py-20">
        <div className="flex flex-col gap-4">
          <Link href={ROUTES.home} aria-label={`${BRAND.name} home`} className="w-fit rounded-md">
            <Logo className="h-8" decorative />
          </Link>
          <p className="max-w-xs text-[0.9375rem] leading-relaxed text-body">{BRAND.description}</p>
          <p className="flex max-w-xs items-start gap-2 text-sm text-muted">
            <span className="mt-2 size-1.5 shrink-0 rounded-full bg-brand" aria-hidden="true" />
            {COVERAGE_LINE}
          </p>
          {SOCIAL_LINKS.length > 0 && (
            <ul className="flex gap-4 text-sm">
              {SOCIAL_LINKS.map((link) => (
                <li key={link.href}>
                  <a
                    href={link.href}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="link-draw text-body hover:text-ink"
                  >
                    {link.label}
                  </a>
                </li>
              ))}
            </ul>
          )}
        </div>

        <div className="grid grid-cols-2 gap-x-6 gap-y-10 sm:grid-cols-4 lg:col-span-4">
          {COLUMNS.map((column) => (
            <nav key={column.title} aria-label={column.title} className="flex flex-col gap-4">
              <h2 className="text-sm font-bold text-ink">{column.title}</h2>
              <ul className="flex flex-col gap-2.5">
                {column.links.map((link) => (
                  <li key={link.label}>
                    <Link
                      href={link.href}
                      className="link-draw text-sm break-words text-body hover:text-ink"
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

      <div className="border-t border-border">
        <div className="mx-auto flex w-full max-w-6xl flex-col gap-2 px-4 py-6 text-xs text-muted sm:flex-row sm:items-center sm:justify-between sm:px-6 lg:px-8">
          <span>
            © {new Date().getFullYear()} {BRAND.name}. Made in India.
          </span>
          {/* Required by the ODbL: imported college locations and nearby places come from OSM. */}
          <span>
            Place and map data ©{' '}
            <a
              href="https://www.openstreetmap.org/copyright"
              target="_blank"
              rel="noopener noreferrer"
              className="underline underline-offset-2 hover:text-ink"
            >
              OpenStreetMap contributors
            </a>
          </span>
        </div>
      </div>
    </footer>
  );
}
