import type { Metadata } from 'next';
import Link from 'next/link';
import { Icon } from '@/components/ui/icon';
import { BRAND } from '@/constants/brand';
import { CONTACT_EMAIL } from '@/constants/legal';
import { ROUTES } from '@/constants/routes';
import { Container } from '@/features/landing/components/primitives';
import {
  ClosingCta,
  Heading,
  IconCardGrid,
  StatStrip,
} from '@/features/marketing/components/blocks';
import { MarketingHero } from '@/features/marketing/components/marketing-hero';
import { NameMarquee, PhotoMosaic } from '@/features/marketing/components/visuals';
import { categoriesService } from '@/services/categories.service';
import { collegesService } from '@/services/colleges.service';
import { placesService } from '@/services/places.service';

export const metadata: Metadata = {
  title: 'About',
  description: `Why ${BRAND.name} exists, where it works and how listings are kept honest.`,
};

const VALUES = [
  {
    icon: 'graduation' as const,
    tone: 'blue' as const,
    title: 'Students first',
    body: 'Every feature starts with a real student problem: a new city, a tight budget, no time.',
  },
  {
    icon: 'shield' as const,
    tone: 'green' as const,
    title: 'Honest by default',
    body: 'Verified means staff checked it. Open-map places say unverified. Sample content says sample.',
  },
  {
    icon: 'store' as const,
    tone: 'amber' as const,
    title: 'Good for local shops',
    body: 'The mess owner and the xerox uncle get the same tools as a big chain, free to start.',
  },
  {
    icon: 'heart' as const,
    tone: 'rose' as const,
    title: 'Community powered',
    body: 'Students suggest the places they know and review the ones they use.',
  },
];

const HONEST = [
  {
    icon: 'globe' as const,
    tone: 'teal' as const,
    title: 'Real data, credited',
    body: 'Colleges come from official government lists; nearby places from OpenStreetMap, credited on every page.',
  },
  {
    icon: 'userCheck' as const,
    tone: 'blue' as const,
    title: 'Checked by people',
    body: 'Staff review businesses, student verifications and suggested places by hand.',
  },
  {
    icon: 'flag' as const,
    tone: 'rose' as const,
    title: 'Easy to report',
    body: 'Something wrong in a listing, a review or a post? Report it and staff take a look.',
  },
];

export default async function AboutPage() {
  const [colleges, places, categories, popular] = await Promise.all([
    collegesService.list({ limit: 1 }).catch(() => null),
    placesService.list({ limit: 1 }).catch(() => null),
    categoriesService.list().catch(() => null),
    collegesService.list({ sort: 'popular', limit: 30 }).catch(() => null),
  ]);
  const categoryCount =
    categories?.data.reduce((sum, group) => sum + group.children.length, 0) ?? 0;
  const names = (popular?.data ?? []).map((college) => college.shortName || college.name);

  return (
    <main className="flex-1">
      <MarketingHero
        eyebrow="About CampusPin"
        eyebrowIcon="heart"
        title="Built for students. Powered by community."
        highlight={['students', 'community']}
        lead="Moving to a new college means a new city: where to eat, where to stay, where to print, who to ask. CampusPin puts all of it around your college, in one place."
        primary={{ href: ROUTES.search, label: 'Explore your campus' }}
        secondary={{ href: ROUTES.forStudents, label: 'What students get' }}
        visual={<PhotoMosaic />}
      />

      <section className="py-8">
        <Container>
          <StatStrip
            stats={[
              { value: colleges?.meta?.total ?? 0, label: 'colleges' },
              { value: places?.meta?.total ?? 0, label: 'places around them' },
              { value: categoryCount, label: 'kinds of places' },
              { value: 3, suffix: '', label: 'districts: Pune, Nashik & Ahilyanagar' },
            ]}
          />
        </Container>
      </section>

      <section className="py-12 lg:py-16">
        <Container className="grid items-center gap-10 lg:grid-cols-2">
          <Heading
            eyebrow="Our mission"
            title={
              <>
                Make every campus feel like <span className="text-accent-600">home</span> from day
                one.
              </>
            }
          />
          <div data-reveal className="flex flex-col gap-4 text-base leading-relaxed text-body">
            <p>
              Seniors know the good mess, the honest PG owner and the xerox shop that binds in ten
              minutes. Freshers don&rsquo;t. CampusPin is that senior, for everyone.
            </p>
            <p>
              We started in Pune, Nashik and Ahilyanagar (Ahmednagar) districts, college by college,
              with the places around each one and the distance from its gate. Local businesses get a
              page and the tools to serve students, free to start.
            </p>
          </div>
        </Container>
      </section>

      {names.length > 0 && (
        <section className="py-10">
          <Container className="flex flex-col gap-6">
            <Heading center eyebrow="Where we are" title="Colleges already on CampusPin" />
          </Container>
          <div className="mt-6">
            <NameMarquee names={names} />
          </div>
          <p className="mt-4 text-center text-sm">
            <Link
              href={ROUTES.colleges}
              className="inline-flex items-center gap-1 font-semibold text-primary-700 hover:text-primary-800"
            >
              See all colleges <Icon name="arrowRight" className="size-4" />
            </Link>
          </p>
        </section>
      )}

      <section className="py-12 lg:py-16">
        <Container className="flex flex-col gap-10">
          <Heading center eyebrow="What we believe" title="Four things we will not compromise on" />
          <IconCardGrid items={VALUES} columns={4} />
        </Container>
      </section>

      <section className="py-12 lg:py-16">
        <Container className="flex flex-col gap-10">
          <Heading
            center
            eyebrow="Trust"
            title="How we keep listings honest"
            lead="A directory is only useful if you can believe it."
          />
          <IconCardGrid items={HONEST} />
        </Container>
      </section>

      <section className="py-12 lg:py-16">
        <Container>
          <div
            data-reveal
            data-spotlight
            className="grid gap-6 rounded-3xl border border-line bg-surface p-8 shadow-sm md:grid-cols-[1fr_auto] md:items-center"
          >
            <div className="flex flex-col gap-2">
              <h2 className="text-2xl font-extrabold text-primary-800">Talk to us</h2>
              <p className="text-body">
                Questions, feedback, a college we are missing or a complaint: we read everything.
              </p>
            </div>
            <div className="flex flex-wrap gap-3">
              {CONTACT_EMAIL && (
                <a
                  href={`mailto:${CONTACT_EMAIL}`}
                  className="inline-flex h-12 items-center gap-2 rounded-lg bg-primary-800 px-6 text-sm font-semibold text-white transition-colors hover:bg-primary-900"
                >
                  <Icon name="mail" className="size-4" />
                  {CONTACT_EMAIL}
                </a>
              )}
              <Link
                href={ROUTES.grievance}
                className="inline-flex h-12 items-center rounded-lg border border-primary-800/70 px-6 text-sm font-semibold text-primary-800 transition-colors hover:bg-primary-50"
              >
                Grievance Officer
              </Link>
              <Link
                href={ROUTES.suggestPlace}
                className="inline-flex h-12 items-center rounded-lg border border-line px-6 text-sm font-semibold text-ink transition-colors hover:bg-subtle"
              >
                Suggest a place
              </Link>
            </div>
          </div>
        </Container>
      </section>

      <ClosingCta
        title="Find your campus on CampusPin"
        lead="Pick your college and see everything around it."
        primary={{ href: ROUTES.colleges, label: 'Find your college' }}
        secondary={{ href: ROUTES.register, label: 'Create a free account' }}
      />
    </main>
  );
}
