import type { PlaceCard } from '@platform/contracts';
import {
  affectsProximity,
  bayesianRating,
  diffFields,
  metersFrom,
  planStatusChange,
  rankByRelevance,
  sortCards,
  summarizePrices,
} from './place-rules.js';

describe('planStatusChange', () => {
  it.each([
    ['activate', 'DRAFT', { kind: 'change', to: 'ACTIVE' }],
    ['activate', 'PENDING', { kind: 'change', to: 'ACTIVE' }],
    ['activate', 'REJECTED', { kind: 'change', to: 'ACTIVE' }],
    ['activate', 'INACTIVE', { kind: 'change', to: 'ACTIVE' }],
    ['activate', 'ACTIVE', { kind: 'noop' }],
    ['deactivate', 'ACTIVE', { kind: 'change', to: 'INACTIVE' }],
    ['deactivate', 'INACTIVE', { kind: 'noop' }],
  ] as const)('%s a %s place -> %j', (action, current, expected) => {
    expect(planStatusChange(action, current)).toEqual(expected);
  });

  it.each(['DRAFT', 'PENDING', 'REJECTED'] as const)(
    'refuses to deactivate a never-published (%s) place, with a message that says what to do instead',
    (current) => {
      const plan = planStatusChange('deactivate', current);
      expect(plan.kind).toBe('invalid');
      expect(plan.kind === 'invalid' && plan.message).toMatch(/never been published.*Activate it/s);
    },
  );

  it('is idempotent: applying a change and repeating it ends in a no-op', () => {
    for (const action of ['activate', 'deactivate'] as const) {
      const first = planStatusChange(action, 'ACTIVE');
      const settled = first.kind === 'change' ? first.to : 'ACTIVE';
      expect(planStatusChange(action, settled).kind).not.toBe('invalid');
      const again = planStatusChange(action, settled);
      const final = again.kind === 'change' ? again.to : settled;
      expect(planStatusChange(action, final).kind).toBe('noop');
    }
  });
});

describe('affectsProximity', () => {
  it('is true only for coordinate fields', () => {
    expect(affectsProximity(['latitude'])).toBe(true);
    expect(affectsProximity(['longitude'])).toBe(true);
    expect(affectsProximity(['name', 'city'])).toBe(false);
    expect(affectsProximity([])).toBe(false);
  });
});

describe('diffFields (re-exported shared helper)', () => {
  it('reports only the fields that actually changed', () => {
    const current = { name: 'A', city: 'Pune' };
    expect(diffFields(current, { name: 'A', city: 'Nagpur' })).toEqual(['city']);
  });
});

describe('summarizePrices', () => {
  it('compares options in the category default unit when at least one uses it', () => {
    const prices = [
      { amount: 3000, unit: 'MONTH' as const },
      { amount: 120, unit: 'DAY' as const },
      { amount: 3500, unit: 'MONTH' as const },
    ];
    expect(summarizePrices(prices, 'MONTH')).toEqual({
      priceMin: 3000,
      priceMax: 3500,
      priceUnit: 'MONTH',
    });
  });

  it("falls back to the first option's unit when none matches the default", () => {
    const prices = [
      { amount: 100, unit: 'MEAL' as const },
      { amount: 150, unit: 'MEAL' as const },
    ];
    expect(summarizePrices(prices, 'MONTH')).toEqual({
      priceMin: 100,
      priceMax: 150,
      priceUnit: 'MEAL',
    });
  });

  it("falls back to the first option's unit when the category has no default", () => {
    const prices = [{ amount: 500, unit: 'WEEK' as const }];
    expect(summarizePrices(prices, null)).toEqual({
      priceMin: 500,
      priceMax: 500,
      priceUnit: 'WEEK',
    });
  });

  it('is null across the board when there are no price options', () => {
    expect(summarizePrices([], 'MONTH')).toEqual({
      priceMin: null,
      priceMax: null,
      priceUnit: null,
    });
  });

  it('a single option gives the same min and max', () => {
    expect(summarizePrices([{ amount: 3000, unit: 'MONTH' as const }], 'MONTH')).toEqual({
      priceMin: 3000,
      priceMax: 3000,
      priceUnit: 'MONTH',
    });
  });
});

const card = (overrides: Partial<PlaceCard>): PlaceCard => ({
  id: overrides.id ?? '1',
  slug: 'x',
  name: 'X',
  city: 'Ahilyanagar',
  state: 'Maharashtra',
  primaryCategory: null,
  coverImageUrl: null,
  verified: false,
  ratingAverage: 0,
  ratingCount: 0,
  priceMin: null,
  priceMax: null,
  priceUnit: null,
  latitude: 19.09,
  longitude: 74.74,
  distanceMeters: null,
  ...overrides,
});

describe('sortCards', () => {
  it('nearest: orders by distance, unknown distance last, ties broken by name then id', () => {
    const cards = [
      card({ id: 'b', name: 'B', distanceMeters: 500 }),
      card({ id: 'c', name: 'C', distanceMeters: null }),
      card({ id: 'a', name: 'A', distanceMeters: 100 }),
    ];
    expect(sortCards(cards, 'nearest').map((c) => c.id)).toEqual(['a', 'b', 'c']);
  });

  it('cheapest: orders by priceMin, no price sorts last (never as "free")', () => {
    const cards = [
      card({ id: 'b', name: 'B', priceMin: 3000 }),
      card({ id: 'c', name: 'C', priceMin: null }),
      card({ id: 'a', name: 'A', priceMin: 1000 }),
    ];
    expect(sortCards(cards, 'cheapest').map((c) => c.id)).toEqual(['a', 'b', 'c']);
  });

  it('rating: forty 4.6-star reviews beat one 5-star review; unrated places sort last, by name', () => {
    const cards = [
      card({ id: 'one-five', name: 'D', ratingAverage: 5, ratingCount: 1 }),
      card({ id: 'unrated-b', name: 'B' }),
      card({ id: 'forty', name: 'C', ratingAverage: 4.6, ratingCount: 40 }),
      card({ id: 'unrated-a', name: 'A' }),
      card({ id: 'low', name: 'E', ratingAverage: 2, ratingCount: 30 }),
    ];
    expect(sortCards(cards, 'rating').map((c) => c.id)).toEqual([
      'forty',
      'one-five',
      'low',
      'unrated-a',
      'unrated-b',
    ]);
  });

  it('rating: unrated names that start with a symbol or digit come after letters', () => {
    const cards = [
      card({ id: 'hash', name: '#Masala' }),
      card({ id: 'digit', name: '0 to 9 Clinic' }),
      card({ id: 'letter', name: 'Annapurna Mess' }),
    ];
    expect(sortCards(cards, 'rating').map((c) => c.id)).toEqual(['letter', 'hash', 'digit']);
  });

  it('recommended: verified, then rated, then with a photo or price, then the rest', () => {
    const cards = [
      card({ id: 'bare-hash', name: '#Plaaza' }),
      card({ id: 'bare', name: 'Zen Cafe' }),
      card({ id: 'priced', name: 'Yash PG', priceMin: 4000 }),
      card({ id: 'photo', name: 'Xerox Point', coverImageUrl: 'https://example.test/a.jpg' }),
      card({ id: 'rated', name: 'Wada Mess', ratingAverage: 4, ratingCount: 3 }),
      card({ id: 'verified', name: 'Vidya Library', verified: true }),
    ];
    expect(sortCards(cards, 'recommended').map((c) => c.id)).toEqual([
      'verified',
      'rated',
      'photo',
      'priced',
      'bare',
      'bare-hash',
    ]);
  });

  it('recommended: among equally bare places, student essentials (mess, PG, library...) first', () => {
    const category = (slug: string) => ({ id: slug, slug, name: slug, icon: null });
    const cards = [
      card({ id: 'bus', name: 'Aadarshnagar', primaryCategory: category('bus') }),
      card({ id: 'mess', name: 'Zara Mess', primaryCategory: category('mess') }),
      card({ id: 'library', name: 'Vidya Library', primaryCategory: category('libraries') }),
    ];
    expect(sortCards(cards, 'recommended').map((c) => c.id)).toEqual(['library', 'mess', 'bus']);
  });

  it('rating: an equal score is broken by the larger review count, then by name', () => {
    const cards = [
      card({ id: 'few', name: 'A', ratingAverage: 3.5, ratingCount: 2 }),
      card({ id: 'many', name: 'B', ratingAverage: 3.5, ratingCount: 20 }),
    ];
    expect(sortCards(cards, 'rating').map((c) => c.id)).toEqual(['many', 'few']);
  });

  it('does not mutate the input array', () => {
    const cards = [card({ id: 'b', name: 'B' }), card({ id: 'a', name: 'A' })];
    const original = [...cards];
    sortCards(cards, 'nearest');
    expect(cards).toEqual(original);
  });
});

describe('bayesianRating', () => {
  it('pulls a place with few reviews towards the 3.5-star prior', () => {
    expect(bayesianRating(5, 1)).toBeCloseTo(3.75);
    expect(bayesianRating(4.6, 40)).toBeCloseTo(4.478, 3);
    expect(bayesianRating(1, 1)).toBeCloseTo(3.083, 3);
  });

  it('approaches the real average as reviews accumulate', () => {
    expect(bayesianRating(4.8, 10_000)).toBeCloseTo(4.8, 2);
  });
});

describe('metersFrom', () => {
  it('is null without a point', () => {
    expect(metersFrom(undefined, { latitude: 19.1, longitude: 74.7 })).toBeNull();
  });

  it('rounds the straight-line distance', () => {
    const meters = metersFrom(
      { latitude: 19.0952, longitude: 74.7496 },
      { latitude: 19.1, longitude: 74.75 },
    );
    expect(meters).toBeGreaterThan(0);
    expect(Number.isInteger(meters)).toBe(true);
  });
});

describe('rankByRelevance', () => {
  it('keeps the original (relevance) order when there is no point and nothing is verified', () => {
    const cards = [
      card({ id: 'a', name: 'A' }),
      card({ id: 'b', name: 'B' }),
      card({ id: 'c', name: 'C' }),
    ];
    expect(rankByRelevance(cards, false).map((c) => c.id)).toEqual(['a', 'b', 'c']);
  });

  // With N results, adjacent relevance ranks are only 0.5/(N-1) apart — small enough for the 0.1
  // verified or 0.2 proximity weight to flip a NEIGHBOURING pair, but nowhere near enough to
  // overturn the full 0.5 gap between the best match and one far down the list.
  const tenByRelevance = (overrides: Record<string, Partial<PlaceCard>> = {}) =>
    Array.from({ length: 10 }, (_, index) =>
      card({ id: `p${index}`, name: `P${index}`, ...overrides[`p${index}`] }),
    );

  it('a verified place can move ahead of an adjacent tie, but never past a clearly better match', () => {
    const adjacent = tenByRelevance({ p5: { verified: true } });
    const rankOf = (id: string) => rankByRelevance(adjacent, false).findIndex((c) => c.id === id);
    expect(rankOf('p5')).toBeLessThan(5); // moved up from position 5...
    expect(rankOf('p5')).toBeGreaterThan(0); // ...but not all the way to the top.
    expect(rankByRelevance(adjacent, false)[0]?.id).toBe('p0'); // the best match is untouched.
  });

  it('without a search point, distance never influences the order (every proximity score is 0)', () => {
    const cards = tenByRelevance({ p9: { distanceMeters: 1 } });
    expect(rankByRelevance(cards, false).map((c) => c.id)).toEqual(cards.map((c) => c.id));
  });

  it('with a search point, a much nearer place can move ahead of an adjacent tie', () => {
    const cards = tenByRelevance({ p5: { distanceMeters: 10 }, p4: { distanceMeters: 5000 } });
    const ranked = rankByRelevance(cards, true).map((c) => c.id);
    expect(ranked.indexOf('p5')).toBeLessThan(ranked.indexOf('p4'));
    expect(ranked[0]).toBe('p0'); // still can't beat the best text match.
  });

  it('a well-rated place can move ahead of an adjacent tie, but never past a clearly better match', () => {
    const cards = tenByRelevance({ p5: { ratingAverage: 4.8, ratingCount: 60 } });
    const ranked = rankByRelevance(cards, false).map((c) => c.id);
    expect(ranked.indexOf('p5')).toBeLessThan(5);
    expect(ranked[0]).toBe('p0');
  });

  it('a single 5-star review lifts the weakest match less than a well-established rating does', () => {
    // 30 results: adjacent ranks are 0.5/29 apart, fine enough to see the two lifts differ.
    const rankOfLast = (rating: Partial<PlaceCard>) => {
      const cards = Array.from({ length: 30 }, (_, index) =>
        card({ id: `p${index}`, name: `P${index}`, ...(index === 29 ? rating : {}) }),
      );
      return rankByRelevance(cards, false).findIndex((c) => c.id === 'p29');
    };
    const single = rankOfLast({ ratingAverage: 5, ratingCount: 1 });
    const established = rankOfLast({ ratingAverage: 4.7, ratingCount: 80 });
    expect(single).toBeLessThan(29);
    expect(established).toBeLessThan(single);
  });

  it('is a no-op for 0 or 1 cards', () => {
    expect(rankByRelevance([], false)).toEqual([]);
    const single = [card({ id: 'a', name: 'A' })];
    expect(rankByRelevance(single, false)).toEqual(single);
  });

  it('does not mutate the input array', () => {
    const cards = [card({ id: 'b', name: 'B' }), card({ id: 'a', name: 'A' })];
    const original = [...cards];
    rankByRelevance(cards, false);
    expect(cards).toEqual(original);
  });
});
