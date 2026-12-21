/**
 * How a place or college name is shown, whatever was typed or imported: "xerox" becomes
 * "Xerox Centre", "Mahesh bhojanalay" becomes "Mahesh Bhojanalay", "K.G.D.M. Collage" becomes
 * "K.G.D.M. College". Display only: the stored name is never changed, so search and duplicate
 * checks keep working on what was saved.
 *
 * Rules, in order: collapse whitespace; fix a few common misspellings; capitalise words written
 * all in lower case (small joining words stay lower case unless they come first); leave every
 * word that already has a capital alone (acronyms, "McDonald's", "K.G.D.M."); spell short trade
 * acronyms in capitals; give a bare category word a noun to stand on.
 */

const MISSPELLINGS: Readonly<Record<string, string>> = {
  collage: 'college',
  collège: 'college',
  hostal: 'hostel',
  zerox: 'xerox',
  liberary: 'library',
  libary: 'library',
};

/** Joining words kept in lower case inside a name ("Hall of Fame"). */
const SMALL_WORDS = new Set([
  'of',
  'and',
  'the',
  'for',
  'in',
  'at',
  'on',
  'near',
  'to',
  'by',
  'a',
  'an',
]);

/** Short words that are acronyms in a shop name. */
const ACRONYMS: Readonly<Record<string, string>> = {
  pg: 'PG',
  ac: 'AC',
  atm: 'ATM',
  dtp: 'DTP',
  mba: 'MBA',
  bba: 'BBA',
  it: 'IT',
};

/** A name that is only a category word gets a noun, so a card never says just "xerox". */
const BARE_NAMES: Readonly<Record<string, string>> = {
  xerox: 'Xerox Centre',
  printing: 'Printing Centre',
  library: 'Library',
  mess: 'Mess',
  cafe: 'Café',
  café: 'Café',
};

const isAllLower = (word: string) => /\p{Ll}/u.test(word) && !/\p{Lu}/u.test(word);

function keepCase(source: string, replacement: string): string {
  return /^\p{Lu}/u.test(source)
    ? replacement.charAt(0).toUpperCase() + replacement.slice(1)
    : replacement;
}

function formatWord(word: string, first: boolean): string {
  // Letters only, for the look-ups ("girl's" -> "girl's", "(xerox)" -> "xerox").
  const core = word.toLowerCase().replace(/^[^\p{L}\p{N}]+|[^\p{L}\p{N}']+$/gu, '');
  const fixed = MISSPELLINGS[core];
  let text = fixed ? word.replace(new RegExp(core, 'i'), (match) => keepCase(match, fixed)) : word;
  if (!isAllLower(text)) return text;
  const acronym = ACRONYMS[core];
  if (acronym) return text.replace(new RegExp(core, 'i'), acronym);
  if (!first && SMALL_WORDS.has(core)) return text;
  // Capitalise each part of a hyphenated word ("sai-krupa" -> "Sai-Krupa").
  text = text.replace(
    /(^|[-/(])(\p{Ll})/gu,
    (_, lead: string, letter: string) => lead + letter.toUpperCase(),
  );
  return text;
}

export function displayName(name: string | null | undefined): string {
  const text = (name ?? '').replace(/\s+/g, ' ').trim();
  if (!text) return '';
  const bare = BARE_NAMES[text.toLowerCase()] ?? BARE_NAMES[MISSPELLINGS[text.toLowerCase()] ?? ''];
  if (bare) return bare;
  return text
    .split(' ')
    .map((word, index) => formatWord(word, index === 0))
    .join(' ');
}
