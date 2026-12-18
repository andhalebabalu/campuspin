import type { Metadata } from 'next';
import { ROUTES } from '@/constants/routes';
import { BRAND } from '@/constants/brand';
import {
  CafePhone,
  ChatPhone,
  HeroPhone,
  LaptopDashboard,
  MarketPhone,
  MessMenuPhone,
  NearbyPhone,
  PrintPhone,
  TrackPhone,
} from '@/features/landing/components/device-mockups';
import { Container } from '@/features/landing/components/primitives';
import { ClosingCta, Heading, IconCardGrid } from '@/features/marketing/components/blocks';
import { FeatureTour, type TourStep } from '@/features/marketing/components/feature-tour';
import { MarketingHero } from '@/features/marketing/components/marketing-hero';
import { PhoneFan } from '@/features/marketing/components/visuals';
import { searchHref } from '@/features/search/lib/search-filters';

export const metadata: Metadata = {
  title: 'Features',
  description: `Everything ${BRAND.name} does: find places near your college, order food, send prints, track orders, chat with your college and buy and sell with students.`,
};

const PHONE = 'h-[26rem] w-60';

const STEPS: TourStep[] = [
  {
    id: 'discover',
    eyebrow: 'Discover',
    title: 'Every place around your college, with the real distance',
    body: 'Pick your college and see messes, PGs, hostels, libraries, xerox shops, cafes, gyms and more, sorted nearest first.',
    points: [
      'Search by name or browse 20+ categories',
      'Grid or map view, filter by price, rating and verified',
      'Distances measured from your college gate',
    ],
    icon: 'search',
    tone: 'blue',
    href: ROUTES.search,
    cta: 'Start discovering',
    visual: <NearbyPhone className={PHONE} />,
  },
  {
    id: 'menus',
    eyebrow: 'Mess menus',
    title: 'Know what is cooking before you walk over',
    body: 'Messes post their daily menu on CampusPin. See today’s menus from every mess near you in one list.',
    points: ['Lunch and dinner menus, updated daily', 'Save a mess to hear when its menu is out'],
    icon: 'utensils',
    tone: 'amber',
    href: ROUTES.todaysMenus,
    cta: 'See today’s menus',
    visual: <MessMenuPhone className={PHONE} />,
  },
  {
    id: 'order',
    eyebrow: 'Order & table QR',
    title: 'Order food, or order from your table',
    body: 'Order a meal or tiffin for pick-up, or scan the QR code on a café table to order, ask for water or request the bill.',
    points: ['Pay at the counter, no card needed', 'Call the waiter from your phone'],
    icon: 'qr',
    tone: 'rose',
    href: searchHref({ category: 'cafes' }),
    cta: 'Find cafes near you',
    visual: <CafePhone className={PHONE} />,
  },
  {
    id: 'print',
    eyebrow: 'Print',
    title: 'Send a PDF to the xerox shop, collect it on the way',
    body: 'Upload your notes, choose copies, colour, sides and binding, and see the price before you send.',
    points: ['No pen drives, no queue at the counter', 'Files are deleted once printed'],
    icon: 'printer',
    tone: 'violet',
    href: searchHref({ category: 'xerox' }),
    cta: 'Find a xerox shop',
    visual: <PrintPhone className={PHONE} />,
  },
  {
    id: 'track',
    eyebrow: 'Track & invoices',
    title: 'Watch your order move, keep the invoice',
    body: 'Every order shows each step live, from placed to ready. When it is done, the invoice is waiting in your orders.',
    points: ['Placed, accepted, preparing, ready', 'Downloadable PDF invoice for every order'],
    icon: 'receipt',
    tone: 'green',
    href: ROUTES.orders,
    cta: 'Open my orders',
    visual: <TrackPhone className={PHONE} />,
  },
  {
    id: 'community',
    eyebrow: 'Community',
    title: 'Your college’s group chats, only real students',
    body: 'One chat per topic for your college: discussions, notes, events, jobs and lost & found. Only verified students can join.',
    points: ['Verified students of your college only', 'Report anything that is not right'],
    icon: 'chats',
    tone: 'teal',
    href: ROUTES.community,
    cta: 'Join your community',
    visual: <ChatPhone className={PHONE} />,
  },
  {
    id: 'marketplace',
    eyebrow: 'Marketplace',
    title: 'Buy and sell with students nearby',
    body: 'Books, notes, cycles and hostel essentials from students of your college and the colleges around it.',
    points: [
      'Chat in the app, your number stays private',
      'Every buyer and seller is a verified student',
    ],
    icon: 'tag',
    tone: 'violet',
    href: ROUTES.marketplace,
    cta: 'Open the marketplace',
    visual: <MarketPhone className={PHONE} />,
  },
  {
    id: 'business',
    eyebrow: 'For businesses',
    title: 'A dashboard for the places students love',
    body: 'Messes, cafes, xerox shops and PGs get their own page, take orders and print jobs, post menus and offers, and send invoices.',
    points: ['Free to start', 'Orders, invoices, QR codes and insights in one place'],
    icon: 'store',
    tone: 'blue',
    href: ROUTES.forBusinesses,
    cta: 'See what businesses get',
    visual: (
      <div className="w-full max-w-md px-6">
        <LaptopDashboard />
      </div>
    ),
  },
];

const MORE = [
  {
    icon: 'bookmark' as const,
    tone: 'blue' as const,
    title: 'Saved places',
    body: 'Bookmark the mess, PG or library you like and find it again in a tap.',
    href: ROUTES.saved,
  },
  {
    icon: 'receipt' as const,
    tone: 'amber' as const,
    title: 'Student offers',
    body: 'Deals from places near you, only for CampusPin students.',
    href: ROUTES.offers,
  },
  {
    icon: 'star' as const,
    tone: 'rose' as const,
    title: 'Honest reviews',
    body: 'Ratings from students who have been there, sorted fairly.',
  },
  {
    icon: 'shield' as const,
    tone: 'green' as const,
    title: 'Verified badges',
    body: 'Staff check businesses before they get the badge; open-map places are marked unverified.',
  },
  {
    icon: 'calendar' as const,
    tone: 'violet' as const,
    title: 'Bookings & enquiries',
    body: 'Ask a PG about rent or book a service without a phone call.',
  },
  {
    icon: 'plus' as const,
    tone: 'teal' as const,
    title: 'Suggest a place',
    body: 'Know a place that is missing? Add it and staff review it.',
    href: ROUTES.suggestPlace,
  },
];

export default function FeaturesPage() {
  return (
    <main className="flex-1">
      <MarketingHero
        eyebrow="Features"
        eyebrowIcon="sparkles"
        title="Everything your campus needs, in one app"
        highlight={['campus', 'one']}
        lead="Find places, order food, send prints, track every order, chat with your college and trade with students. Here is how each part works."
        primary={{ href: ROUTES.search, label: 'Start exploring' }}
        secondary={{ href: '#tour', label: 'Take the tour' }}
        visual={
          <PhoneFan
            left={<MessMenuPhone className="h-[21rem] w-full" />}
            center={<HeroPhone className="h-[26rem] w-full" />}
            right={<TrackPhone className="h-[21rem] w-full" />}
          />
        }
      />

      <section id="tour" className="scroll-mt-20 py-12 lg:py-16">
        <Container className="flex flex-col gap-6">
          <Heading
            center
            eyebrow="The tour"
            title="Scroll through a day of CampusPin"
            lead="Each feature, what it does and where to find it."
          />
          <FeatureTour steps={STEPS} />
        </Container>
      </section>

      <section className="py-12 lg:py-16">
        <Container className="flex flex-col gap-10">
          <Heading center eyebrow="And more" title="The small things that add up" />
          <IconCardGrid items={MORE} />
        </Container>
      </section>

      <ClosingCta
        title="Your campus is already on CampusPin"
        lead="Pick your college and see everything around it. Free for students."
        primary={{ href: ROUTES.register, label: 'Create a free account' }}
        secondary={{ href: ROUTES.search, label: 'Explore without signing up' }}
      />
    </main>
  );
}
