import type { PlaceCard } from '@platform/contracts';
import type { Metadata } from 'next';
import { BRAND } from '@/constants/brand';
import {
  CommunitySection,
  CompanionHero,
  FeatureStrip,
  WhyCompanionSection,
} from '@/features/landing/components/campus-home';
import {
  AboutSection,
  BusinessSection,
  ExploreNearbySection,
  NEARBY_KINDS,
  ReviewsSection,
} from '@/features/landing/components/home-extra';
import { AppDownloadSection } from '@/features/landing/components/app-download-section';
import { EarlyAccessSection } from '@/features/landing/components/early-access';
import { downloadQrSvg } from '@/lib/download-qr';
import { collegesService } from '@/services/colleges.service';
import { placesService } from '@/services/places.service';
import { reviewsService } from '@/services/reviews.service';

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

/** How many places of each kind on the home page (0 when the API could not be reached). */
async function countsByKind(): Promise<Record<string, number>> {
  const totals = await Promise.all(
    NEARBY_KINDS.map(({ category }) =>
      placesService
        .list({ categorySlug: category, limit: 1 })
        .then((page) => [category, page.meta?.total ?? 0] as const)
        .catch(() => [category, 0] as const),
    ),
  );
  return Object.fromEntries(totals);
}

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
 * The landing page (the green "campus companion" design): Hero → feature cards → why CampusPin
 * (with the app card) → explore nearby (live counts) → community → for businesses → real student
 * reviews. Every number and review on it is real; each fetch fails soft, so the page renders
 * without the API too.
 */
export default async function HomePage() {
  const [colleges, allPlaces, newest, counts, reviews] = await Promise.all([
    collegesService.list({ sort: 'popular', limit: 1 }).catch(() => null),
    placesService.list({ limit: 1 }).catch(() => null),
    newestOfEachKind(),
    countsByKind(),
    reviewsService
      .recent(3)
      .then((result) => result.data)
      .catch(() => []),
  ]);
  const collegeName = colleges?.data[0]?.name ?? null;
  const qr = await downloadQrSvg();

  return (
    <main className="flex-1">
      <CompanionHero
        collegeCount={colleges?.meta?.total ?? 0}
        placeCount={allPlaces?.meta?.total ?? 0}
        collegeName={collegeName}
        places={newest}
      />
      <FeatureStrip />
      <EarlyAccessSection />
      <WhyCompanionSection collegeName={collegeName} places={newest} />
      <ExploreNearbySection counts={counts} />
      <AboutSection collegeCount={colleges?.meta?.total ?? 0} />
      <CommunitySection />
      <AppDownloadSection collegeName={collegeName} places={newest} qrSvg={qr} />
      <BusinessSection placeCount={allPlaces?.meta?.total ?? 0} />
      <ReviewsSection reviews={reviews} />
    </main>
  );
}
