/**
 * Places imported from OpenStreetMap (apps/api/prisma/import-region.ts) carry a source notice as
 * their description. It is not an "About" for a visitor: the page shows a short summary built
 * from the place's own data instead, and the notice as a small note.
 */
export const isImportNotice = (text: string | null | undefined): boolean =>
  !!text && text.trimStart().startsWith('Listed from OpenStreetMap');

/** "880 m", "1.2 km" (as on the place cards). Kept here so SEO code needs no component module. */
const distance = (meters: number) =>
  meters < 1000 ? `${Math.round(meters / 10) * 10} m` : `${(meters / 1000).toFixed(1)} km`;

/** "Restaurant" → "restaurant", but "PG" stays "PG". */
const lowerWord = (word: string) => (word === word.toUpperCase() ? word : word.toLowerCase());

/** "A restaurant in Pune, 880 m from Indian Institute of Science Education and Research." */
export function placeSummary({
  category,
  city,
  nearest,
}: {
  category: string | null;
  city: string | null;
  nearest: { name: string; distanceMeters: number } | null;
}): string | null {
  const kind = category ? category.split(' ').map(lowerWord).join(' ') : 'place';
  const article = /^[aeiou]/i.test(kind) ? 'An' : 'A';
  const where = city ? ` in ${city}` : '';
  const near = nearest ? `, ${distance(nearest.distanceMeters)} from ${nearest.name}` : '';
  if (!category && !city && !nearest) return null;
  return `${article} ${kind}${where}${near}.`;
}
