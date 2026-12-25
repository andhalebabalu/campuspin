import type { Metadata } from 'next';
import { ROUTES } from '@/constants/routes';
import { BRAND } from '@/constants/brand';
import type { ReactNode } from 'react';
import { Container } from '@/features/landing/components/primitives';
import {
  ClosingCta,
  Faq,
  Heading,
  StatStrip,
  StepRow,
} from '@/features/marketing/components/blocks';
import {
  EnquiriesScreen,
  InsightsScreen,
  InvoicesScreen,
  MenuQrScreen,
  OffersScreen,
  OrdersScreen,
  PrintScreen,
  PublicPageScreen,
} from '@/features/marketing/components/desktop-screens';
import { MarketingHero } from '@/features/marketing/components/marketing-hero';
import { SnapScroll } from '@/features/marketing/components/snap-scroll';
import {
  PhotoTag,
  StackSlide,
  stackHeroClass,
  snapDelay,
  stackPanelClass,
  type StackFeature,
} from '@/features/marketing/components/stack-slide';
import { Icon } from '@/components/ui/icon';
import { collegesService } from '@/services/colleges.service';
import { placesService } from '@/services/places.service';

export const metadata: Metadata = {
  title: 'For businesses',
  description: `List your mess, café, xerox shop, PG or store on ${BRAND.name}: a page of your own, orders, invoices, menus and offers, free to start.`,
};

type Feature = StackFeature & { photo: { src: string; alt: string }; screen: ReactNode };

/** One slide per tool, each with a desktop picture of that part of the dashboard. */
const FEATURES: Feature[] = [
  {
    label: 'Business page',
    icon: 'store',
    tone: 'green',
    glow: '20 149 63',
    title: 'A page students find near their college',
    lead: 'Your own page on CampusPin with your logo, cover, photos, hours, prices and reviews, shown to students by distance from their college.',
    details: [
      'Logo, cover, photos, hours and prices',
      'Call, WhatsApp and directions in one tap',
      'A link you can share, and a verified badge once approved',
    ],
    photo: {
      src: '/images/life/chai-stall-800.jpg',
      alt: 'A tea seller pouring chai at a busy roadside stall',
    },
    screen: <PublicPageScreen />,
    cta: { href: ROUTES.registerBusiness, label: 'Create your page' },
  },
  {
    label: 'Orders',
    icon: 'cart',
    tone: 'pink',
    glow: '222 47 125',
    title: 'Orders arrive live on one board',
    lead: 'Food and service orders come in as they are placed. Accept them, prepare them and mark them ready; students see every step.',
    details: [
      'New, preparing and ready, at a glance',
      'Table orders and pickup orders together',
      'Students pay you at the counter as they do now',
    ],
    photo: {
      src: '/images/amenities/restaurants.jpg',
      alt: 'A café dining room with tables, chairs and round hanging lamps',
    },
    screen: <OrdersScreen />,
    cta: { href: ROUTES.registerBusiness, label: 'Start taking orders' },
  },
  {
    label: 'Menu & table QR',
    icon: 'qr',
    tone: 'violet',
    glow: '116 68 224',
    title: 'Today’s menu, and a QR on every table',
    lead: 'Post today’s menu and prices; students who saved you hear about it. Print table QR codes so they can order without waiting for you.',
    details: [
      'Turn dishes on and off as they run out',
      'Table QR codes for ordering, ready to print',
      'A QR for reviews, too',
    ],
    photo: {
      src: '/images/amenities/mess.jpg',
      alt: 'A thali with rice, roti, dal, a potato dish and papad',
    },
    screen: <MenuQrScreen />,
    cta: { href: ROUTES.registerBusiness, label: 'Post your menu' },
  },
  {
    label: 'Prints',
    icon: 'printer',
    tone: 'blue',
    glow: '37 99 235',
    title: 'Print jobs ready before the student arrives',
    lead: 'Students send PDFs with copies, colour and binding, or scan your counter code and send files with Quick Print. You preview, print and hand over.',
    details: [
      'Copies, colour, sides and binding on every job',
      'Quick Print: one code at your counter',
      'Files delete an hour after they are sent',
    ],
    photo: { src: '/images/amenities/xerox.jpg', alt: 'A photocopier in a xerox shop' },
    screen: <PrintScreen />,
    cta: { href: ROUTES.registerBusiness, label: 'Take print jobs' },
  },
  {
    label: 'Invoices',
    icon: 'receipt',
    tone: 'teal',
    glow: '13 148 136',
    title: 'An invoice for every order, paid or not',
    lead: 'Every completed order gets an invoice. Monthly mess and tiffin bills too. See at a glance who has paid and who still owes you.',
    details: [
      'An invoice for every completed order',
      'Paid and unpaid tracked for you',
      'No online payments needed',
    ],
    photo: {
      src: '/images/life/kirana-counter-800.jpg',
      alt: 'A shopkeeper at a small shop counter with a payment QR code',
    },
    screen: <InvoicesScreen />,
    cta: { href: ROUTES.registerBusiness, label: 'Send your first invoice' },
  },
  {
    label: 'Offers',
    icon: 'tag',
    tone: 'orange',
    glow: '242 104 26',
    title: 'Student deals that students actually see',
    lead: 'Run an offer for the students around you. It shows on your page and in the student offers list for the colleges nearby.',
    details: [
      'Shown to students near you',
      'On your page and in student offers',
      'Part of the free plan',
    ],
    photo: { src: '/images/life/chai-cups-800.jpg', alt: 'Hands holding clay cups of masala chai' },
    screen: <OffersScreen />,
    cta: { href: ROUTES.registerBusiness, label: 'Run an offer' },
  },
  {
    label: 'Enquiries',
    icon: 'chat',
    tone: 'amber',
    glow: '242 154 11',
    title: 'Every question and booking in one inbox',
    lead: 'Rent questions for your PG, table bookings and service requests arrive in one place, so nothing gets lost in your phone.',
    details: [
      'Rent questions, bookings and service requests',
      'One inbox in your dashboard',
      'Reply to students from there',
    ],
    photo: { src: '/images/amenities/pg.jpg', alt: 'A tidy shared room with beds in a PG' },
    screen: <EnquiriesScreen />,
    cta: { href: ROUTES.registerBusiness, label: 'Get enquiries' },
  },
  {
    label: 'Insights',
    icon: 'chart',
    tone: 'green',
    glow: '20 149 63',
    title: 'See what students do on your page',
    lead: 'Page visits, taps on call and directions, reviews and enquiries, counted from real visits to your page.',
    details: [
      'Page visits over the last 7 and 30 days',
      'Taps on call, WhatsApp and directions',
      'Reviews and enquiries in the same view',
    ],
    photo: {
      src: '/images/life/kirana-owner-800.jpg',
      alt: 'A shopkeeper standing behind the counter of a small general store',
    },
    screen: <InsightsScreen />,
    cta: { href: ROUTES.registerBusiness, label: 'List your business free' },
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

/** Hero, the tool slides, then steps, pricing, questions and the closing call to action. */
const SLIDE_COUNT = FEATURES.length + 5;

export default async function ForBusinessesPage() {
  const [colleges, places] = await Promise.all([
    collegesService.list({ limit: 1 }).catch(() => null),
    placesService.list({ limit: 1 }).catch(() => null),
  ]);
  const collegeCount = colleges?.meta?.total ?? 0;
  const placeCount = places?.meta?.total ?? 0;

  return (
    <main className="flex-1">
      <SnapScroll count={SLIDE_COUNT} />
      <div id="snap-0" data-snap-panel className={stackHeroClass}>
        <MarketingHero
          eyebrow="For businesses"
          eyebrowIcon="store"
          title="Grow your business with the students around you"
          highlight={['grow', 'students']}
          lead="Messes, cafes, xerox shops, PGs and stores: get a page students find, take orders and print jobs, post menus and offers, and send invoices. Free to start."
          primary={{
            href: ROUTES.registerBusiness,
            label: 'List your business free',
            icon: 'store',
          }}
          secondary={{ href: ROUTES.businessLogin, label: 'Business login' }}
          visual={
            /* The owner's picture of a shop owner and a student with CampusPin's business tools
               around them; cut off at the bottom, so it fades out there. */
            <div className="relative isolate mx-auto w-full max-w-[42rem] pt-4">
              <div
                aria-hidden="true"
                className="absolute inset-x-[6%] top-[16%] bottom-0 -z-10 rounded-t-[3rem] bg-linear-to-b from-primary-200 via-primary-100 to-transparent"
              />
              {/* eslint-disable-next-line @next/next/no-img-element -- one static, already-optimised picture */}
              <img
                src="/images/hero/business-hero.webp"
                width={1100}
                height={614}
                alt="A shop owner showing a student new orders on the CampusPin app, with a tablet dashboard on the counter and icons for menus, print jobs, PG bookings, offers and invoices around them"
                fetchPriority="high"
                decoding="async"
                className="h-auto w-full [mask-image:linear-gradient(to_bottom,black_82%,transparent)]"
              />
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
                  {
                    value: 5,
                    suffix: '',
                    label: 'regions: Pune, Navi Mumbai, Nashik, Ahilyanagar & Sambhajinagar',
                  },
                  { text: '₹0', label: 'to get started' },
                ]}
              />
            </Container>
          </section>
        )}
      </div>

      {FEATURES.map((feature, index) => (
        <StackSlide
          key={feature.label}
          feature={feature}
          index={index}
          id={`snap-${index + 1}`}
          wide
          visual={<ScreenWithPhoto feature={feature} />}
        />
      ))}

      <section id="snap-9" data-snap-panel className={`py-12 lg:py-16 ${stackPanelClass}`}>
        <Container className="flex flex-col gap-12">
          <Heading center eyebrow="How it works" title="Live in four steps" />
          <StepRow steps={STEPS} />
        </Container>
      </section>

      <section id="snap-10" data-snap-panel className={`py-12 lg:py-16 ${stackPanelClass}`}>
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

      <section id="snap-11" data-snap-panel className={`py-12 lg:py-16 ${stackPanelClass}`}>
        <Container className="grid gap-10 lg:grid-cols-[0.8fr_1.2fr]">
          <Heading eyebrow="Questions" title="Business owners ask us" />
          <Faq items={FAQ} />
        </Container>
      </section>

      <div id="snap-12" data-snap-panel className={stackPanelClass}>
        <ClosingCta
          title="Students are already looking for you"
          lead="Put your business on the map around their college. It takes a few minutes and costs nothing."
          primary={{ href: ROUTES.registerBusiness, label: 'List your business' }}
          secondary={{ href: ROUTES.businessLogin, label: 'I already have an account' }}
        />
      </div>
    </main>
  );
}

/** The desktop screen with a photo of that kind of business over its bottom-left corner. */
function ScreenWithPhoto({ feature }: { feature: Feature }) {
  return (
    <>
      <div data-snap-in className="relative">
        {feature.screen}
        <p className="mt-3 text-right text-xs text-muted">Example data</p>
      </div>
      <div
        data-snap-in
        style={snapDelay(180)}
        className="absolute -bottom-10 -left-4 hidden w-40 sm:block lg:-left-8 lg:w-48"
      >
        <div className="phone-float relative aspect-[4/3] overflow-hidden rounded-2xl shadow-[0_30px_60px_-24px_rgb(8_52_29/0.6)] ring-4 ring-white">
          {/* eslint-disable-next-line @next/next/no-img-element -- local stock photo. */}
          <img
            data-snap-photo
            src={feature.photo.src}
            alt={feature.photo.alt}
            loading="lazy"
            decoding="async"
            className="size-full object-cover"
          />
          <PhotoTag feature={feature} />
        </div>
      </div>
    </>
  );
}
