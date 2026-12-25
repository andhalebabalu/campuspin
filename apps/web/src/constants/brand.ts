import { env } from '@/lib/env';

/** The one place the brand lives, so a rename touches a single file. */
export const BRAND = {
  name: env.NEXT_PUBLIC_BRAND_NAME,
  tagline: 'Discover. Connect. Experience.',
  description:
    'Discover rooms, PGs, messes, libraries, gyms, services and more, all around your college.',
} as const;

/**
 * Where CampusPin has colleges and places today: four districts and Navi Mumbai (towns such as
 * Yeola, Niphad, Junnar or Paithan sit inside them). Keep every "where" line on the site to this.
 */
export const COVERAGE = 'Pune, Navi Mumbai, Nashik, Ahilyanagar & Sambhajinagar';
export const COVERAGE_LINE =
  'Colleges and places across Pune, Nashik, Ahilyanagar (Ahmednagar) and Chhatrapati Sambhajinagar (Aurangabad) districts and Navi Mumbai, Maharashtra.';
