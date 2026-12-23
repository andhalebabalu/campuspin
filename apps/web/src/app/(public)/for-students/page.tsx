import type { Metadata } from 'next';
import { ROUTES } from '@/constants/routes';
import { BRAND } from '@/constants/brand';
import { ChatPhone, HeroPhone, MarketPhone } from '@/features/landing/components/device-mockups';
import { Container } from '@/features/landing/components/primitives';
import {
  ClosingCta,
  Faq,
  FeatureLinks,
  Heading,
  IconCardGrid,
  StepRow,
} from '@/features/marketing/components/blocks';
import { MarketingHero } from '@/features/marketing/components/marketing-hero';
import { ScrollTimeline } from '@/features/marketing/components/scroll-timeline';
import { PhoneFan, PhotoStory } from '@/features/marketing/components/visuals';
import { searchHref } from '@/features/search/lib/search-filters';

export const metadata: Metadata = {
  title: 'For students',
  description: `How ${BRAND.name} makes college life easier: places near your college, food, prints, your college community and a student marketplace.`,
};

const DAY = [
  {
    time: '8:30 am',
    title: 'Check the breakfast menu',
    body: 'See what every mess near your hostel is serving before you leave the room.',
    icon: 'utensils' as const,
    tone: 'amber' as const,
  },
  {
    time: '10:00 am',
    title: 'Send your notes to print',
    body: 'Upload the PDF to the xerox shop on the way to class. Collect it at lunch.',
    icon: 'printer' as const,
    tone: 'violet' as const,
  },
  {
    time: '1:00 pm',
    title: 'Lunch, ready when you are',
    body: 'Order a thali and watch it go from preparing to ready. No standing in line.',
    icon: 'clock' as const,
    tone: 'rose' as const,
  },
  {
    time: '3:00 pm',
    title: 'Find a quiet place to study',
    body: 'Libraries and reading rooms near your college, with timings and prices.',
    icon: 'book' as const,
    tone: 'teal' as const,
  },
  {
    time: '5:00 pm',
    title: 'Catch up with your college',
    body: 'Fest volunteers, notes for tomorrow, a lost bottle: it is all in your college chats.',
    icon: 'chats' as const,
    tone: 'blue' as const,
  },
  {
    time: '8:00 pm',
    title: 'Sell last semester’s books',
    body: 'List them on the marketplace and chat with juniors who need them.',
    icon: 'tag' as const,
    tone: 'green' as const,
  },
];

const PERKS = [
  {
    icon: 'pin' as const,
    tone: 'blue' as const,
    title: 'Everything near your gate',
    body: 'Rooms, PGs, messes, libraries, gyms and more, nearest first from your college.',
    href: ROUTES.search,
  },
  {
    icon: 'utensils' as const,
    tone: 'amber' as const,
    title: 'Food without the wait',
    body: 'Daily mess menus, food orders and table ordering at cafes.',
    href: ROUTES.todaysMenus,
  },
  {
    icon: 'printer' as const,
    tone: 'violet' as const,
    title: 'Prints in a tap',
    body: 'Send a PDF to a xerox shop, or scan its Quick Print code at the counter.',
    href: searchHref({ category: 'xerox' }),
  },
  {
    icon: 'chats' as const,
    tone: 'teal' as const,
    title: 'Your college, together',
    body: 'Group chats for discussions, notes, events, jobs and lost & found.',
    href: ROUTES.community,
  },
  {
    icon: 'tag' as const,
    tone: 'green' as const,
    title: 'A marketplace you can trust',
    body: 'Buy and sell with verified students only. Your number stays private.',
    href: ROUTES.marketplace,
  },
  {
    icon: 'receipt' as const,
    tone: 'rose' as const,
    title: 'Student offers',
    body: 'Deals at places near you, just for CampusPin students.',
    href: ROUTES.offers,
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
    a: 'Colleges across Pune, Nashik and Ahilyanagar (Ahmednagar) districts, from the official government lists. Search for yours on the Colleges page.',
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

export default function ForStudentsPage() {
  return (
    <main className="flex-1">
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

      <section className="py-12 lg:py-16">
        <Container className="flex flex-col gap-10">
          <Heading
            center
            eyebrow="Life around campus"
            title="The places you use between lectures"
            lead="Study spots, the mess down the road, the chai after class. CampusPin puts them all on one map around your college."
          />
          <PhotoStory
            photos={[
              {
                src: '/images/life/students-campus.jpg',
                small: '/images/life/students-campus-800.jpg',
                alt: 'Three students studying together on the lawn in front of a college building',
                label: 'Your college, your people',
                note: 'Join the community of your own campus',
              },
              {
                src: '/images/life/mess-thali.jpg',
                small: '/images/life/mess-thali-800.jpg',
                alt: 'A steel thali with chapati, dal, a vegetable and curd',
                label: 'Mess and tiffin menus',
              },
              {
                src: '/images/amenities/libraries.jpg',
                alt: 'A student reading a book between library shelves',
                label: 'Libraries and reading rooms',
              },
            ]}
          />
        </Container>
      </section>

      <section className="py-12 lg:py-16">
        <Container className="flex flex-col gap-12">
          <Heading
            center
            eyebrow="A day with CampusPin"
            title="From breakfast to bedtime"
            lead="Keep scrolling: this is what a normal day looks like with CampusPin in your pocket."
          />
          <ScrollTimeline entries={DAY} />
        </Container>
      </section>

      <section className="py-12 lg:py-16">
        <Container className="flex flex-col gap-10">
          <Heading center eyebrow="What you get" title="Six things you will use every week" />
          <IconCardGrid items={PERKS} />
          <FeatureLinks label="Also for students" links={MORE} />
        </Container>
      </section>

      <section className="py-12 lg:py-16">
        <Container className="flex flex-col gap-12">
          <Heading
            center
            eyebrow="Verified students"
            title="Four steps to the full CampusPin"
            lead="Verification keeps the community and the marketplace for real students only."
          />
          <StepRow steps={VERIFY} />
        </Container>
      </section>

      <section className="py-12 lg:py-16">
        <Container className="grid gap-10 lg:grid-cols-[0.8fr_1.2fr]">
          <Heading
            eyebrow="Questions"
            title="Students ask us"
            lead="Anything else? Write to us from the About page."
          />
          <Faq items={FAQ} />
        </Container>
      </section>

      <ClosingCta
        title="Your campus is waiting"
        lead="Create your free account and see everything around your college."
        primary={{ href: ROUTES.registerStudent, label: 'Create a free account' }}
        secondary={{ href: ROUTES.colleges, label: 'Find your college' }}
      />
    </main>
  );
}
