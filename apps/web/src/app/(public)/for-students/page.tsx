import type { Metadata } from 'next';
import type { ReactNode } from 'react';
import { ROUTES } from '@/constants/routes';
import { BRAND } from '@/constants/brand';
import {
  CafePhone,
  ChatPhone,
  HeroPhone,
  MarketPhone,
  MessMenuPhone,
  NearbyPhone,
  PrintPhone,
  TrackPhone,
} from '@/features/landing/components/device-mockups';
import { AppCommunityPhone } from '@/features/landing/components/app-community-phone';
import { AppMarketPhone } from '@/features/landing/components/app-market-phone';
import { AppPortfolioPhone } from '@/features/landing/components/app-portfolio-phone';
import { Container } from '@/features/landing/components/primitives';
import {
  ClosingCta,
  Faq,
  FeatureLinks,
  Heading,
  StepRow,
} from '@/features/marketing/components/blocks';
import { MarketingHero } from '@/features/marketing/components/marketing-hero';
import { SnapScroll } from '@/features/marketing/components/snap-scroll';
import {
  IllustrationWithDevice,
  PhotoWithDevice,
  StackSlide,
  stackHeroClass,
  stackPanelClass,
  type StackFeature,
} from '@/features/marketing/components/stack-slide';
import { PhoneFan } from '@/features/marketing/components/visuals';
import { searchHref } from '@/features/search/lib/search-filters';

export const metadata: Metadata = {
  title: 'For students',
  description: `How ${BRAND.name} makes college life easier: places near your college, food, prints, your college community and a student marketplace.`,
};

type Feature = StackFeature & {
  photo: { src: string; alt: string };
  /** A transparent illustration shown whole in place of the photo. */
  art?: { src: string; alt: string; width: number; height: number };
  phone: ReactNode;
};

const phoneSize = 'h-[21.5rem] w-[11.5rem]';

/** One slide each, in the order a student meets them. */
const FEATURES: Feature[] = [
  {
    label: 'Places near you',
    icon: 'pin',
    tone: 'green',
    glow: '20 149 63',
    title: 'Everything near your college gate',
    lead: 'Rooms, PGs, hostels, messes, libraries, gyms, laundry and more, sorted nearest first from your own college.',
    details: [
      'Distance from your college on every place',
      'Prices, timings, photos and student reviews',
      'Save places and get directions in one tap',
    ],
    photo: { src: '/images/amenities/pg.jpg', alt: 'A tidy shared room with beds in a PG' },
    phone: <NearbyPhone className={phoneSize} />,
    cta: { href: ROUTES.search, label: 'Explore places' },
  },
  {
    label: 'Mess menus',
    icon: 'utensils',
    tone: 'amber',
    glow: '242 154 11',
    title: 'Today’s menu, before you leave the room',
    lead: 'Messes and tiffin services post what they are serving today, so you know where breakfast, lunch and dinner are worth it.',
    details: [
      'Daily menus from the messes around your college',
      'Prices next to every dish',
      'Save your mess and hear when it posts the menu',
    ],
    photo: {
      src: '/images/life/mess-thali.jpg',
      alt: 'A steel thali with chapati, dal, a vegetable and curd',
    },
    phone: <MessMenuPhone className={phoneSize} />,
    cta: { href: ROUTES.todaysMenus, label: 'See today’s menus' },
  },
  {
    label: 'Order food',
    icon: 'clock',
    tone: 'pink',
    glow: '222 47 125',
    title: 'Lunch, ready when you are',
    lead: 'Order ahead from places that take orders and watch it go from preparing to ready. No standing in line between lectures.',
    details: [
      'Order from the menu on the place’s page',
      'Live status: accepted, preparing, ready',
      'Pay at the counter when you collect it',
    ],
    photo: { src: '/images/amenities/tiffin.jpg', alt: 'Tiffin boxes packed with home-style food' },
    phone: <TrackPhone className={phoneSize} />,
    cta: { href: searchHref({ category: 'mess' }), label: 'Find places to order from' },
  },
  {
    label: 'Prints',
    icon: 'printer',
    tone: 'violet',
    glow: '116 68 224',
    title: 'Notes printed before you reach the shop',
    lead: 'Send a PDF to a xerox shop near your college, or scan the Quick Print code at its counter and send files straight from your phone.',
    details: [
      'Choose copies, colour and binding',
      'Quick Print: scan, send, collect',
      'Your files are deleted an hour after',
    ],
    photo: { src: '/images/amenities/xerox.jpg', alt: 'A photocopier in a xerox shop' },
    phone: <PrintPhone className={phoneSize} />,
    cta: { href: searchHref({ category: 'xerox' }), label: 'Find a xerox shop' },
  },
  {
    label: 'Community',
    icon: 'chats',
    tone: 'blue',
    glow: '37 99 235',
    title: 'Your college, in one place',
    lead: 'Group chats for your own college: discussions, notes, events, jobs and lost & found. Everyone in them is a verified student.',
    details: [
      'Only verified students of your college',
      'Share notes and photos in the chat',
      'Fest updates, internships and lost & found',
    ],
    photo: {
      src: '/images/life/students-campus.jpg',
      alt: 'Three students studying together on the lawn in front of a college building',
    },
    art: {
      src: '/images/hero/community-section.webp',
      alt: 'Four students with books talking together, with chat, notes, events, jobs and lost & found icons above them',
      width: 923,
      height: 741,
    },
    phone: <AppCommunityPhone className={phoneSize} />,
    cta: { href: ROUTES.community, label: 'Open the community' },
  },
  {
    label: 'Buy & sell',
    icon: 'tag',
    tone: 'teal',
    glow: '13 148 136',
    title: 'Sell last semester’s books to juniors',
    lead: 'A campus marketplace for books, gadgets, cycles and hostel stuff, open to verified students only.',
    details: [
      'List an item with photos and a price',
      'Chat in the app; your number stays private',
      'Buyers and sellers are verified students',
    ],
    photo: {
      src: '/images/life/students-bench.jpg',
      alt: 'Students sitting together on a bench on campus',
    },
    art: {
      src: '/images/hero/market-section.webp',
      alt: 'A student handing a stack of books to another student, with a cycle, a study lamp and a bag beside them',
      width: 883,
      height: 950,
    },
    phone: <AppMarketPhone className={phoneSize} />,
    cta: { href: ROUTES.marketplace, label: 'Browse the marketplace' },
  },
  {
    label: 'Offers & cafés',
    icon: 'receipt',
    tone: 'orange',
    glow: '242 104 26',
    title: 'Student deals and table ordering',
    lead: 'Offers at places near your college, just for CampusPin students. At cafés with a table QR, order and call for service from your phone.',
    details: [
      'Deals from the places around your campus',
      'Scan the table QR to see the menu and order',
      'Ask for water, cleaning or the bill',
    ],
    photo: { src: '/images/life/chai-cups.jpg', alt: 'Cups of chai on a tray at a tea stall' },
    phone: <CafePhone className={phoneSize} />,
    cta: { href: ROUTES.offers, label: 'See student offers' },
  },
  {
    label: 'Portfolio',
    icon: 'user',
    tone: 'green',
    glow: '20 149 63',
    title: 'Your CV at your own link',
    lead: 'Build a digital portfolio with your education, skills and projects, and share one link with recruiters and seniors.',
    details: [
      'Education, skills and projects',
      'A public page at your own link',
      'Update it any time from your account',
    ],
    photo: { src: '/images/life/student-reading.jpg', alt: 'A student reading at a desk' },
    art: {
      src: '/images/hero/portfolio-section.webp',
      alt: 'A laptop showing a student portfolio page, with a folder of papers, a pen, a graduation cap on a book and a link symbol',
      width: 957,
      height: 524,
    },
    phone: <AppPortfolioPhone className={phoneSize} />,
    cta: { href: ROUTES.mePortfolio, label: 'Build your portfolio' },
  },
];

/** The rest of what students can open from here (these used to sit in the top menu). */
const MORE = [
  { href: ROUTES.suggestPlace, label: 'Suggest a place', icon: 'plus' as const },
  { href: ROUTES.mePortfolio, label: 'Student portfolio', icon: 'user' as const },
  { href: ROUTES.download, label: 'Get the Android app', icon: 'download' as const },
];

const VERIFY = [
  {
    icon: 'user' as const,
    title: 'Create an account',
    body: 'Free, with your email. Takes a minute.',
  },
  {
    icon: 'graduation' as const,
    title: 'Verify your college',
    body: 'With your college email or a photo of your ID card.',
  },
  {
    icon: 'shield' as const,
    title: 'Get the badge',
    body: 'Staff check it; the ID photo is deleted after review.',
  },
  {
    icon: 'chats' as const,
    title: 'Unlock everything',
    body: 'Your college chats and the marketplace open up.',
  },
];

const FAQ = [
  {
    q: 'Is CampusPin free for students?',
    a: 'Yes. Finding places, ordering, printing, the community and the marketplace are all free for students. You pay places for what you buy, at the counter.',
  },
  {
    q: 'Which colleges are on CampusPin?',
    a: 'Colleges across Pune, Navi Mumbai, Nashik, Ahilyanagar (Ahmednagar) and Chhatrapati Sambhajinagar (Aurangabad), from the official government lists. Search for yours on the Colleges page.',
  },
  {
    q: 'Why do I need to verify my college?',
    a: 'The community and the marketplace are only for real students, so everyone you meet there is a verified student of a known college. Discovering places, menus and ordering work without it.',
  },
  {
    q: 'What happens to my ID card photo?',
    a: 'Only our review staff see it, and it is deleted as soon as it has been reviewed. The Privacy Policy has the details.',
  },
  {
    q: 'A place near my college is missing. What do I do?',
    a: 'Suggest it. Staff review every suggestion before it goes live, and the next batch finds it on day one.',
  },
];

/** Hero, the feature slides, then verify, questions and the closing call to action. */
const SLIDE_COUNT = FEATURES.length + 4;

const panelClass = stackPanelClass;

export default function ForStudentsPage() {
  return (
    <main className="flex-1">
      <SnapScroll count={SLIDE_COUNT} />
      <div id="snap-0" data-snap-panel className={stackHeroClass}>
        <MarketingHero
          eyebrow="For students"
          eyebrowIcon="graduation"
          title="College life, sorted. Everything near your campus."
          highlight={['sorted', 'campus']}
          lead="Find a room, eat well, print notes, meet your college and trade with seniors. One app for the everyday things of student life."
          primary={{ href: ROUTES.registerStudent, label: 'Join free as a student' }}
          secondary={{ href: ROUTES.search, label: 'Explore places', icon: 'search' }}
          visual={
            <PhoneFan
              left={<ChatPhone className="h-[21rem] w-full" />}
              center={<HeroPhone className="h-[26rem] w-full" />}
              right={<MarketPhone className="h-[21rem] w-full" />}
              note="Made for your campus!"
            />
          }
        />
      </div>

      {FEATURES.map((feature, index) => (
        <StackSlide
          key={feature.label}
          feature={feature}
          index={index}
          id={`snap-${index + 1}`}
          visual={
            feature.art ? (
              <IllustrationWithDevice
                feature={feature}
                art={feature.art}
                device={feature.phone}
                flip={index % 2 === 1}
              />
            ) : (
              <PhotoWithDevice
                feature={feature}
                photo={feature.photo}
                device={feature.phone}
                flip={index % 2 === 1}
              />
            )
          }
        />
      ))}

      <section id="snap-9" data-snap-panel className={`py-12 lg:py-16 ${panelClass}`}>
        <Container className="flex flex-col gap-12">
          <Heading
            center
            eyebrow="Verified students"
            title="Four steps to the full CampusPin"
            lead="Verification keeps the community and the marketplace for real students only."
          />
          <StepRow steps={VERIFY} />
          <FeatureLinks label="Also for students" links={MORE} />
        </Container>
      </section>

      <section id="snap-10" data-snap-panel className={`py-12 lg:py-16 ${panelClass}`}>
        <Container className="grid gap-10 lg:grid-cols-[0.8fr_1.2fr]">
          <Heading
            eyebrow="Questions"
            title="Students ask us"
            lead="Anything else? Write to us from the About page."
          />
          <Faq items={FAQ} />
        </Container>
      </section>

      <div id="snap-11" data-snap-panel className={panelClass}>
        <ClosingCta
          title="Your campus is waiting"
          lead="Create your free account and see everything around your college."
          primary={{ href: ROUTES.registerStudent, label: 'Create a free account' }}
          secondary={{ href: ROUTES.colleges, label: 'Find your college' }}
        />
      </div>
    </main>
  );
}
