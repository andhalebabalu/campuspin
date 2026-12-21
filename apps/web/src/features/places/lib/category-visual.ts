import type { IconName } from '@/components/ui/icon';

/**
 * Icon chips: one look for every category (an outline icon in navy on a light brand-green tint),
 * so a grid of places never turns into a rainbow. The tone names stay as data (and keep older
 * call sites compiling); they no longer change the colour.
 */
const CHIP = 'bg-brand-tint text-ink';
export const CATEGORY_TONES = {
  blue: CHIP,
  green: CHIP,
  amber: CHIP,
  violet: CHIP,
  rose: CHIP,
  teal: CHIP,
} as const;
export type CategoryTone = keyof typeof CATEGORY_TONES;

const VISUALS: Readonly<Record<string, { icon: IconName; tone: CategoryTone }>> = {
  accommodation: { icon: 'building', tone: 'blue' },
  rooms: { icon: 'bed', tone: 'violet' },
  pg: { icon: 'bed', tone: 'violet' },
  hostels: { icon: 'building', tone: 'blue' },
  food: { icon: 'utensils', tone: 'amber' },
  mess: { icon: 'utensils', tone: 'amber' },
  tiffin: { icon: 'utensils', tone: 'amber' },
  restaurants: { icon: 'utensils', tone: 'rose' },
  cafes: { icon: 'coffee', tone: 'rose' },
  study: { icon: 'book', tone: 'teal' },
  libraries: { icon: 'book', tone: 'teal' },
  'reading-rooms': { icon: 'book', tone: 'teal' },
  xerox: { icon: 'printer', tone: 'violet' },
  printing: { icon: 'printer', tone: 'violet' },
  stationery: { icon: 'file', tone: 'green' },
  'daily-needs': { icon: 'wrench', tone: 'blue' },
  laundry: { icon: 'shirt', tone: 'blue' },
  gyms: { icon: 'dumbbell', tone: 'rose' },
  grocery: { icon: 'cart', tone: 'amber' },
  medical: { icon: 'medical', tone: 'rose' },
  csc: { icon: 'globe', tone: 'teal' },
  transport: { icon: 'bus', tone: 'blue' },
  'bike-rentals': { icon: 'bike', tone: 'green' },
  'car-rentals': { icon: 'auto', tone: 'blue' },
  auto: { icon: 'auto', tone: 'amber' },
  bus: { icon: 'bus', tone: 'blue' },
};

/** The icon and colour a category is drawn with across the site. */
export function categoryVisual(slug: string | null | undefined): {
  icon: IconName;
  tone: CategoryTone;
} {
  return (slug && VISUALS[slug]) || { icon: 'pin', tone: 'blue' };
}
