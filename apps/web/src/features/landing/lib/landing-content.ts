import type { IconName } from '@/components/ui/icon';
import { ROUTES } from '@/constants/routes';

/**
 * Icon chips have one look everywhere: an outline icon in navy on a light brand-green tint. The
 * tone names remain so older call sites (and the device mockups) keep compiling; they no longer
 * change the colour.
 */
const CHIP = 'bg-brand-tint text-ink';
export const TONES = {
  blue: CHIP,
  green: CHIP,
  amber: CHIP,
  violet: CHIP,
  rose: CHIP,
  teal: CHIP,
} as const;
export type Tone = keyof typeof TONES;

interface Linked {
  label: string;
  icon: IconName;
  tone: Tone;
  href: string;
}

/**
 * The quick-pick chips under the hero search. `slug` is a leaf category from the reference seed
 * (places only link to leaf categories); `null` opens search with the category picker.
 */
export const QUICK_CATEGORIES: Array<Omit<Linked, 'href'> & { slug: string | null }> = [
  { label: 'Mess', icon: 'utensils', tone: 'blue', slug: 'mess' },
  { label: 'Rooms', icon: 'bed', tone: 'violet', slug: 'rooms' },
  { label: 'Hostel', icon: 'building', tone: 'blue', slug: 'hostels' },
  { label: 'Libraries', icon: 'book', tone: 'amber', slug: 'libraries' },
  { label: 'Xerox', icon: 'printer', tone: 'violet', slug: 'xerox' },
  { label: 'Food', icon: 'coffee', tone: 'rose', slug: 'restaurants' },
  { label: 'Transport', icon: 'bus', tone: 'blue', slug: 'auto' },
  { label: 'More', icon: 'more', tone: 'blue', slug: null },
];

/** "Your campus. One platform.": the four things CampusPin is. */
/** A stock photo (credited in public/images/CREDITS.md): 1400 px, plus an 800 px copy for phones. */
export interface StockPhoto {
  src: string;
  small: string;
  alt: string;
}

export const PLATFORM_FEATURES: Array<Linked & { body: string; photo: StockPhoto }> = [
  {
    label: 'Nearby Amenities',
    body: 'Find mess, rooms, hostel, libraries and more, with distance & location.',
    icon: 'pin',
    tone: 'green',
    href: ROUTES.search,
    photo: {
      src: '/images/life/mess-thali.jpg',
      small: '/images/life/mess-thali-800.jpg',
      alt: 'A steel thali with chapati, dal, a vegetable and curd',
    },
  },
  {
    label: 'Student Marketplace',
    body: 'Buy & sell notes, books and other essentials across colleges.',
    icon: 'tag',
    tone: 'violet',
    href: ROUTES.marketplace,
    photo: {
      src: '/images/life/student-reading.jpg',
      small: '/images/life/student-reading-800.jpg',
      alt: 'A student reading a book between library shelves',
    },
  },
  {
    label: 'Community Platform',
    body: 'Connect with students, share ideas, and grow together.',
    icon: 'chats',
    tone: 'amber',
    href: ROUTES.community,
    photo: {
      src: '/images/life/students-bench.jpg',
      small: '/images/life/students-bench-800.jpg',
      alt: 'A group of students sitting together on a bench outside a college building',
    },
  },
  {
    label: 'Business Growth',
    body: 'List your business, get more customers from campus community.',
    icon: 'store',
    tone: 'blue',
    href: ROUTES.registerBusiness,
    photo: {
      src: '/images/life/kirana-owner.jpg',
      small: '/images/life/kirana-owner-800.jpg',
      alt: 'A shopkeeper standing at the counter of his general store',
    },
  },
];

/** "How it works": the three steps from opening the site to getting what you came for. */
export const HOW_IT_WORKS: Array<{ title: string; body: string; icon: IconName }> = [
  {
    title: 'Pick your college',
    body: 'Choose it once. Everything is then sorted by distance from your campus gate.',
    icon: 'graduation',
  },
  {
    title: 'Find what you need',
    body: 'Messes, rooms, libraries, xerox and more, with prices, timings and photos.',
    icon: 'search',
  },
  {
    title: 'Order, book or just go',
    body: 'Order from places that take orders, enquire about a room, or get directions.',
    icon: 'navigation',
  },
];

/** The floating labels around the hero map: what a student finds near their gate. */
export const HERO_MAP_LABELS: Array<{
  label: string;
  distance: string;
  icon: IconName;
  tone: Tone;
  slug: string;
  /** Position around the phone, in percent of the hero visual. */
  x: number;
  y: number;
}> = [
  { label: 'Mess', distance: '300 m', icon: 'utensils', tone: 'blue', slug: 'mess', x: 14, y: 24 },
  { label: 'Rooms', distance: '400 m', icon: 'bed', tone: 'blue', slug: 'rooms', x: 86, y: 18 },
  {
    label: 'Library',
    distance: '450 m',
    icon: 'book',
    tone: 'blue',
    slug: 'libraries',
    x: 90,
    y: 56,
  },
  { label: 'Café', distance: '200 m', icon: 'coffee', tone: 'blue', slug: 'cafes', x: 10, y: 66 },
  { label: 'Xerox', distance: '150 m', icon: 'printer', tone: 'blue', slug: 'xerox', x: 78, y: 88 },
];
