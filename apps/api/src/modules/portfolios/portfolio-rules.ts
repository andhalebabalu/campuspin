import {
  RESERVED_PORTFOLIO_SLUGS,
  savePortfolioSchema,
  type MyPortfolio,
  type SavePortfolio,
} from '@platform/contracts';

/** The parts of a portfolio kept together in its `sections` JSON column. */
export type PortfolioSections = Pick<
  SavePortfolio,
  'skills' | 'links' | 'projects' | 'experience' | 'education' | 'achievements'
>;

export const EMPTY_SECTIONS: PortfolioSections = {
  skills: [],
  links: [],
  projects: [],
  experience: [],
  education: [],
  achievements: [],
};

const SLUG_MAX = 40;

/**
 * A portfolio link from a name: "Priyā Sharma" → "priya-sharma". Accents are dropped, anything
 * that is not a Latin letter or digit becomes a hyphen. A name with no Latin letters (for example
 * written in Devanagari) gives "student", which the caller then makes unique.
 */
export function slugFromName(name: string): string {
  const slug = name
    .normalize('NFKD')
    .replace(/\p{M}/gu, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, SLUG_MAX)
    .replace(/-+$/, '');
  if (slug.length < 3 || (RESERVED_PORTFOLIO_SLUGS as readonly string[]).includes(slug)) {
    return 'student';
  }
  return slug;
}

/** `base` with a short number appended, still within the length limit: "priya-sharma-482". */
export function numberedSlug(base: string, number: number): string {
  const suffix = `-${number}`;
  return `${base.slice(0, SLUG_MAX - suffix.length).replace(/-+$/, '')}${suffix}`;
}

/**
 * The sections as stored, read back through the contract: a row written by an older version (or
 * edited by hand) can never break the page, it only loses what no longer fits.
 */
export function readSections(value: unknown): PortfolioSections {
  const parsed = savePortfolioSchema.safeParse({
    slug: 'placeholder',
    published: false,
    ...(value && typeof value === 'object' ? value : {}),
  });
  if (!parsed.success) return EMPTY_SECTIONS;
  const { skills, links, projects, experience, education, achievements } = parsed.data;
  return { skills, links, projects, experience, education, achievements };
}

/** An empty portfolio for a student who has not saved one yet. */
export function draftPortfolio(slug: string): MyPortfolio {
  return {
    slug,
    published: false,
    saved: false,
    updatedAt: null,
    headline: null,
    about: null,
    location: null,
    contactEmail: null,
    contactPhone: null,
    ...EMPTY_SECTIONS,
  };
}
