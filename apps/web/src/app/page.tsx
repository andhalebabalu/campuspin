import type { PlaceCard } from '@platform/contracts';
import type { Metadata } from 'next';
import { BRAND } from '@/constants/brand';
import { HeroSection } from '@/features/landing/components/hero-section';
import { EarlyAccessSection } from '@/features/landing/components/early-access';
import {
  HowItWorksSection,
  PortfolioPrintSection,
  WhySection,
} from '@/features/landing/components/home-sections';
import { NewAroundCampus } from '@/features/landing/components/new-around-campus';
import { collegesService } from '@/services/colleges.service';
import { placesService } from '@/services/places.service';

export const metadata: Metadata = {
  title: { absolute: `${BRAND.name}: everything around your campus` },
  description: BRAND.description,
};

/**
 * The kinds of place shown under "New around campus", in order: the everyday student needs, each
 * with a photo. The newest place of each kind is shown, so the row is varied and real.
 */
const NEW_AROUND_KINDS = [
  'mess',
  'cafes',
  'rooms',
  'libraries',
  'hostels',
  'restaurants',
  'pg',
  'xerox',
  'reading-rooms',
  'gyms',
  'tiffin',
  'laundry',
];

async function newestOfEachKind(): Promise<PlaceCard[]> {
  const results = await Promise.all(
    NEW_AROUND_KINDS.map((categorySlug) =>
      placesService
        .list({ categorySlug, sort: 'newest', limit: 5 })
        // Demo seed listings (`demo-*`) carry placeholder photos: never on the landing page.
        .then((page) => page.data.find((place) => !place.slug.startsWith('demo-')) ?? null)
        .catch(() => null),
    ),
  );
  return results.filter((place): place is PlaceCard => place !== null);
}

/**
 * The landing page, one job per section: Hero + search → Why → How it works → New around campus →
 * Portfolio + Print & book → Get started. Everything on it that looks like data is real
 * (the college picker, the places) and every chip and card links into a working page or
 * search. Each fetch fails soft: if the API is down the page still renders, just without the live
 * bits.
 */
export default async function HomePage() {
  const [colleges, newest] = await Promise.all([
    collegesService.list({ sort: 'popular', limit: 50 }).catch(() => null),
    newestOfEachKind(),
  ]);

  return (
    <main className="flex-1">
      <HeroSection colleges={colleges?.data ?? []} places={newest} />
      <WhySection />
      <HowItWorksSection />
      <NewAroundCampus places={newest} />
      <PortfolioPrintSection />
      <EarlyAccessSection />
    </main>
  );
}
