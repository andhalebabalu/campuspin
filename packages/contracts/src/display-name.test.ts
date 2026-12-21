import { describe, expect, it } from 'vitest';
import { displayName } from './display-name.js';

describe('displayName', () => {
  it.each([
    ['xerox', 'Xerox Centre'],
    ['zerox', 'Xerox Centre'],
    ['Mahesh bhojanalay', 'Mahesh Bhojanalay'],
    ['K.G.D.M. Collage Girl’s Hostel', 'K.G.D.M. College Girl’s Hostel'],
    ['sai-krupa  mess', 'Sai-Krupa Mess'],
    ['shree pg for boys', 'Shree PG for Boys'],
    ['the reading room', 'The Reading Room'],
    ["McDonald's", "McDonald's"],
    ['COEP Canteen', 'COEP Canteen'],
    ['ओम झेरॉक्स', 'ओम झेरॉक्स'],
    ['  ', ''],
  ])('%s -> %s', (input, expected) => {
    expect(displayName(input)).toBe(expected);
  });

  it('handles missing names', () => {
    expect(displayName(null)).toBe('');
    expect(displayName(undefined)).toBe('');
  });
});
