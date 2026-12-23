import type { Metadata } from 'next';
import { ROUTES } from '@/constants/routes';
import { BRAND } from '@/constants/brand';
import { LaptopDashboard, TrackPhone } from '@/features/landing/components/device-mockups';
import { Container } from '@/features/landing/components/primitives';
import {
  ClosingCta,
  Faq,
  Heading,
  IconCardGrid,
  StatStrip,
  StepRow,
} from '@/features/marketing/components/blocks';
import { MarketingHero } from '@/features/marketing/components/marketing-hero';
import { PhotoStory } from '@/features/marketing/components/visuals';
import { Icon } from '@/components/ui/icon';
import { collegesService } from '@/services/colleges.service';
import { placesService } from '@/services/places.service';

export const metadata: Metadata = {
  title: 'For businesses',
  description: `List your mess, café, xerox shop, PG or store on ${BRAND.name}: a page of your own, orders, invoices, menus and offers, free to start.`,
};

const TOOLS = [
  {
    icon: 'store' as const,
    tone: 'blue' as const,
    title: 'Your own business page',
    body: 'Logo, cover, photos, hours, prices and reviews at a link you can share.',
  },
  {
    icon: 'cart' as const,
    tone: 'rose' as const,
    title: 'Orders board',
    body: 'Food and service orders arrive live; accept, prepare and mark them ready.',
  },
  {
    icon: 'qr' as const,
    tone: 'violet' as const,
    title: 'QR codes',
    body: 'Table QR codes for ordering, and a QR for reviews, ready to print.',
  },
  {
    icon: 'printer' as const,
    tone: 'teal' as const,
    title: 'Print orders',
    body: 'Students send PDFs with copies, colour and binding; you print and hand over.',
  },
  {
    icon: 'printer' as const,
    tone: 'green' as const,
    title: 'Quick Print',
    body: 'Students scan your counter code and send files; you preview and print. Files delete after an hour.',
  },
  {
    icon: 'utensils' as const,
    tone: 'amber' as const,
    title: 'Daily menu',
    body: 'Post today’s menu; students who saved you hear about it.',
  },
  {
    icon: 'receipt' as const,
    tone: 'green' as const,
    title: 'Invoices & payments',
    body: 'An invoice for every completed order, with paid and unpaid tracked.',
  },
  {
    icon: 'tag' as const,
    tone: 'rose' as const,
    title: 'Offers',
    body: 'Run student deals that show up for students near you.',
  },
  {
    icon: 'calendar' as const,
    tone: 'violet' as const,
    title: 'Enquiries & bookings',
    body: 'Rent questions, bookings and service requests in one inbox.',
  },
  {
    icon: 'chart' as const,
    tone: 'blue' as const,
    title: 'Insights',
    body: 'Page visits, taps on call and directions, reviews and enquiries.',
  },
];

const STEPS = [
  {
    icon: 'user' as const,
    title: 'Create a business account',
    body: 'Your name, phone and what kind of business you run.',
  },
  {
    icon: 'store' as const,
    title: 'Set up your page',
    body: 'Location, hours, photos and prices.',
  },
  {
    icon: 'shield' as const,
    title: 'Get approved',
    body: 'Our staff check your listing before it goes live.',
  },
  {
    icon: 'cart' as const,
    title: 'Start serving students',
    body: 'Orders, enquiries and reviews start coming in.',
  },
];

const FREE = [
  'Business page with photos and reviews',
  'Orders, print jobs and table QR ordering',
  'Daily menu and student offers',
  'Invoices and payment tracking',
  'Enquiries, bookings and insights',
  'Verified badge once staff approve',
];

const FAQ = [
  {
    q: 'What does it cost?',
    a: 'Starting is free. Every business is on the free plan today, with all the tools on this page. If paid plans come later, you will hear about them first.',
  },
  {
    q: 'Do I need to take online payments?',
    a: 'No. Students pay you at the counter as they do now. CampusPin keeps the order, the invoice and whether it is paid.',
  },
  {
    q: 'Which businesses can join?',
    a: 'Places students use: messes and tiffin services, cafes and restaurants, xerox and stationery shops, PGs, hostels and rooms, libraries and reading rooms, gyms, laundries, medical stores and more.',
  },
  {
    q: 'My shop is already on CampusPin. Can I claim it?',
    a: 'Yes. Many places come from open map data and are marked unverified. Create a business account with the same name and address; staff check it and can connect the listing to your account.',
  },
  {
    q: 'How long does approval take?',
    a: 'Staff review new businesses by hand. Once approved, your page is public and the verified badge is shown.',
  },
];

export default async function ForBusinessesPage() {
  const [colleges, places] = await Promise.all([
    collegesService.list({ limit: 1 }).catch(() => null),
    placesService.list({ limit: 1 }).catch(() => null),
  ]);
  const collegeCount = colleges?.meta?.total ?? 0;
  const placeCount = places?.meta?.total ?? 0;

  return (
    <main className="flex-1">
      <MarketingHero
        eyebrow="For businesses"
        eyebrowIcon="store"
        title="Grow your business with the students around you"
        highlight={['grow', 'students']}
        lead="Messes, cafes, xerox shops, PGs and stores: get a page students find, take orders and print jobs, post menus and offers, and send invoices. Free to start."
        primary={{ href: ROUTES.registerBusiness, label: 'List your business free', icon: 'store' }}
        secondary={{ href: ROUTES.businessLogin, label: 'Business login' }}
        visual={
          <div className="relative px-4 pt-10 pb-16 sm:px-10">
            <LaptopDashboard />
            <div className="absolute -bottom-2 -left-2 w-36 rotate-[-6deg] animate-float sm:left-0">
              <TrackPhone className="h-[17rem] w-full" />
            </div>
          </div>
        }
      />

      {(collegeCount > 0 || placeCount > 0) && (
        <section className="pb-8">
          <Container>
            <StatStrip
              stats={[
                { value: collegeCount, label: 'colleges on CampusPin' },
                { value: placeCount, label: 'places listed' },
                { value: 3, suffix: '', label: 'districts: Pune, Nashik & Ahilyanagar' },
                { text: '₹0', label: 'to get started' },
              ]}
            />
          </Container>
        </section>
      )}

      <section className="py-12 lg:py-16">
        <Container className="flex flex-col gap-10">
          <Heading
            center
            eyebrow="Made for local shops"
            title="For the counters students visit every day"
            lead="Chai stalls, kirana stores, messes and xerox shops: if students come to you, CampusPin helps them find you."
          />
          <PhotoStory
            photos={[
              {
                src: '/images/life/chai-stall.jpg',
                small: '/images/life/chai-stall-800.jpg',
                alt: 'A tea seller pouring chai at a busy roadside stall',
                label: 'Stalls and small counters',
                note: 'Get a free page with your menu, timings and location',
              },
              {
                src: '/images/life/kirana-counter.jpg',
                small: '/images/life/kirana-counter-800.jpg',
                alt: 'A shopkeeper at a small shop counter with a payment QR code',
                label: 'Kirana and general stores',
              },
              {
                src: '/images/life/chai-cups.jpg',
                small: '/images/life/chai-cups-800.jpg',
                alt: 'Hands holding clay cups of masala chai',
                label: 'Cafes and snack points',
              },
            ]}
          />
        </Container>
      </section>

      <section className="py-12 lg:py-16">
        <Container className="flex flex-col gap-10">
          <Heading
            center
            eyebrow="Your toolkit"
            title="Everything to run your counter, in one dashboard"
            lead="Turn on what fits your business: a mess uses menus and orders, a xerox shop takes print jobs, a PG answers enquiries."
          />
          <IconCardGrid items={TOOLS} />
        </Container>
      </section>

      <section className="py-12 lg:py-16">
        <Container className="flex flex-col gap-12">
          <Heading center eyebrow="How it works" title="Live in four steps" />
          <StepRow steps={STEPS} />
        </Container>
      </section>

      <section className="py-12 lg:py-16">
        <Container className="grid items-center gap-10 lg:grid-cols-2">
          <Heading
            eyebrow="Pricing"
            title="Free to start. Really."
            lead="No card, no commission on orders, no setup fee. Every tool on this page is part of the free plan."
          />
          <div
            data-reveal
            data-spotlight
            className="relative overflow-hidden rounded-3xl border-2 border-accent-600 bg-surface p-8 shadow-xl"
          >
            <span className="absolute top-5 right-5 rounded-full bg-accent-600 px-3 py-1 text-xs font-bold text-white">
              Current plan
            </span>
            <p className="text-sm font-bold tracking-[0.1em] text-accent-600 uppercase">Free</p>
            <p className="mt-2 font-display text-5xl font-extrabold text-primary-800">
              ₹0<span className="text-lg font-semibold text-muted"> / month</span>
            </p>
            <ul className="mt-6 flex flex-col gap-3">
              {FREE.map((line) => (
                <li key={line} className="flex items-start gap-2.5 text-sm text-ink">
                  <span className="mt-0.5 flex size-5 shrink-0 items-center justify-center rounded-full bg-accent-50 text-accent-600">
                    <Icon name="check" className="size-3" />
                  </span>
                  {line}
                </li>
              ))}
            </ul>
          </div>
        </Container>
      </section>

      <section className="py-12 lg:py-16">
        <Container className="grid gap-10 lg:grid-cols-[0.8fr_1.2fr]">
          <Heading eyebrow="Questions" title="Business owners ask us" />
          <Faq items={FAQ} />
        </Container>
      </section>

      <ClosingCta
        title="Students are already looking for you"
        lead="Put your business on the map around their college. It takes a few minutes and costs nothing."
        primary={{ href: ROUTES.registerBusiness, label: 'List your business' }}
        secondary={{ href: ROUTES.businessLogin, label: 'I already have an account' }}
      />
    </main>
  );
}
