import type { Metadata } from 'next';
import Link from 'next/link';
import { BRAND } from '@/constants/brand';
import { ROUTES } from '@/constants/routes';
import { LegalPage, type LegalSection } from '@/features/legal/components/legal-page';

export const metadata: Metadata = {
  title: 'Cookie Policy',
  description: `What ${BRAND.name} stores in your browser, why, and for how long. No advertising or tracking cookies.`,
};

/** Every key the web app writes to browser storage. Keep this list in step with the code. */
const STORED: Array<{ name: string; where: string; purpose: string; kept: string }> = [
  {
    name: 'link.refreshToken',
    where: 'Local storage',
    purpose: 'Keeps you signed in between visits.',
    kept: 'Until you sign out, or 30 days without use',
  },
  {
    name: 'campuspin.visitorId',
    where: 'Local storage',
    purpose: 'A random number used only to count daily visits in total. It is not linked to ads.',
    kept: 'Until you clear your browser data',
  },
  {
    name: 'campuspin.chat.seen',
    where: 'Local storage',
    purpose: 'Remembers which college chat messages you have already seen.',
    kept: 'Until you clear your browser data',
  },
  {
    name: 'cp:sidebar-collapsed',
    where: 'Local storage',
    purpose: 'Remembers whether you collapsed the side menu.',
    kept: 'Until you clear your browser data',
  },
  {
    name: 'campuspin.cart.<place>',
    where: 'Session storage',
    purpose: 'Your cart while you place an order.',
    kept: 'Until you close the tab',
  },
  {
    name: 'campuspin.lastLocation',
    where: 'Session storage',
    purpose: 'The location you chose to share, so nearby results do not ask again on every page.',
    kept: 'Until you close the tab',
  },
  {
    name: 'cp:viewed:<business>',
    where: 'Session storage',
    purpose: 'Counts a business page view once per visit, so a reload is not counted twice.',
    kept: 'Until you close the tab',
  },
];

const SECTIONS: LegalSection[] = [
  {
    id: 'summary',
    title: 'Our approach',
    body: (
      <>
        <p>
          {BRAND.name} uses{' '}
          <strong>no advertising, analytics or social-media tracking cookies</strong>, and no
          third-party trackers. We use your browser&rsquo;s storage only for what the website needs
          to work. Because all of it is strictly necessary, there is no cookie banner to accept.
        </p>
        <p>
          Your sign-in itself stays in the page&rsquo;s memory and is gone when you close the tab;
          only the item that keeps you signed in between visits is saved.
        </p>
      </>
    ),
  },
  {
    id: 'what-we-store',
    title: 'What we store',
    body: (
      <div className="overflow-x-auto rounded-xl border border-line">
        <table className="w-full min-w-[640px] text-left text-sm">
          <thead className="bg-subtle text-xs font-semibold tracking-wide text-muted uppercase">
            <tr>
              <th className="px-3 py-2">Name</th>
              <th className="px-3 py-2">Where</th>
              <th className="px-3 py-2">Why</th>
              <th className="px-3 py-2">How long</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-line bg-surface">
            {STORED.map((item) => (
              <tr key={item.name}>
                <td className="px-3 py-2 font-mono text-xs break-all text-ink">{item.name}</td>
                <td className="px-3 py-2 whitespace-nowrap">{item.where}</td>
                <td className="px-3 py-2">{item.purpose}</td>
                <td className="px-3 py-2">{item.kept}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    ),
  },
  {
    id: 'maps',
    title: 'Maps',
    body: (
      <p>
        Maps are drawn with tiles from OpenStreetMap&rsquo;s tile servers. When a map is on the
        page, your browser loads those images from OpenStreetMap, which sees your IP address and
        browser type, as any website you load does. We do not send them your account details. See
        the{' '}
        <a
          href="https://osmfoundation.org/wiki/Privacy_Policy"
          target="_blank"
          rel="noopener noreferrer"
        >
          OpenStreetMap Foundation privacy policy
        </a>
        .
      </p>
    ),
  },
  {
    id: 'control',
    title: 'Your choices',
    body: (
      <ul>
        <li>Signing out removes the item that keeps you signed in.</li>
        <li>
          You can delete everything {BRAND.name} stored through your browser&rsquo;s settings
          (&ldquo;Clear site data&rdquo; or &ldquo;Clear browsing data&rdquo;). You will then need
          to sign in again.
        </li>
        <li>
          If you block storage entirely, you will not stay signed in between visits and the cart may
          not keep your items; browsing still works.
        </li>
      </ul>
    ),
  },
  {
    id: 'more',
    title: 'More about your data',
    body: (
      <p>
        How we use your personal data, and your rights, are explained in our{' '}
        <Link href={ROUTES.privacy}>Privacy Policy</Link>. If we ever add a cookie that is not
        strictly necessary, we will ask for your consent first and update this page.
      </p>
    ),
  },
];

export default function CookiePolicyPage() {
  return (
    <LegalPage
      current={ROUTES.cookies}
      title="Cookie Policy"
      intro={
        <p>
          Exactly what {BRAND.name} saves in your browser, why, and for how long. The short version:
          only what the site needs to work.
        </p>
      }
      summary={[
        'No advertising, analytics or social-media tracking cookies.',
        'One item keeps you signed in; the rest are preferences, your cart and visit counting.',
        'Clear your browser data at any time to remove them.',
      ]}
      sections={SECTIONS}
    />
  );
}
