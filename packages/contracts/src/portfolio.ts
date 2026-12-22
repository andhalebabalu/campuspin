import { z } from 'zod';
import { emailSchema } from './auth.js';
import {
  createSlugSchema,
  httpUrlField,
  multiLineField,
  phoneSchema,
  singleLineField,
} from './text.js';

/**
 * A student's portfolio: a one-page CV they publish at `/p/<slug>` and share (job applications,
 * internships, a resume link). It is private until the student publishes it, and only what they
 * type here is shown: never their email, phone or anything else from the account.
 */

export const PORTFOLIO_LIMITS = {
  skills: 30,
  links: 8,
  projects: 12,
  experience: 12,
  education: 8,
  achievements: 20,
} as const;

/** Words a portfolio link may not use (they read like site pages, not like a person). */
export const RESERVED_PORTFOLIO_SLUGS = [
  'admin',
  'api',
  'campuspin',
  'edit',
  'help',
  'me',
  'new',
  'portfolio',
  'settings',
  'support',
] as const;

/** A field left out, or sent as '' by a form, means "not given" (null). */
function optional<T extends z.ZodType>(schema: T) {
  return z.preprocess(
    (value) =>
      value === undefined || (typeof value === 'string' && value.trim() === '') ? null : value,
    schema.nullable(),
  );
}

export const portfolioSlugSchema = createSlugSchema({
  reservedWords: RESERVED_PORTFOLIO_SLUGS,
  example: 'priya-sharma',
  minLength: 3,
  maxLength: 40,
});

export const portfolioLinkSchema = z.strictObject({
  label: singleLineField('Link name', 40).meta({ example: 'GitHub' }),
  url: httpUrlField(300).meta({ example: 'https://github.com/priya' }),
});
export type PortfolioLink = z.output<typeof portfolioLinkSchema>;

export const portfolioProjectSchema = z.strictObject({
  title: singleLineField('Project name', 120),
  summary: optional(multiLineField('Description', 800)),
  url: optional(httpUrlField(300)),
  /** Tools or skills used, shown as tags. */
  tools: z.array(singleLineField('Tool', 40)).max(10, 'Use at most 10 tools').default([]),
});
export type PortfolioProject = z.output<typeof portfolioProjectSchema>;

export const portfolioExperienceSchema = z.strictObject({
  role: singleLineField('Role', 100),
  organisation: singleLineField('Organisation', 120),
  /** Free text, e.g. "Jun 2026 – Aug 2026" or "Since 2025". */
  period: optional(singleLineField('Period', 60)),
  summary: optional(multiLineField('What you did', 800)),
});
export type PortfolioExperience = z.output<typeof portfolioExperienceSchema>;

export const portfolioEducationSchema = z.strictObject({
  institution: singleLineField('College or school', 150),
  qualification: optional(singleLineField('Course', 120)),
  period: optional(singleLineField('Period', 60)),
  /** e.g. "8.4 CGPA" or "86%". */
  score: optional(singleLineField('Score', 40)),
});
export type PortfolioEducation = z.output<typeof portfolioEducationSchema>;

export const portfolioAchievementSchema = z.strictObject({
  title: singleLineField('Title', 150),
  detail: optional(singleLineField('Detail', 200)),
});
export type PortfolioAchievement = z.output<typeof portfolioAchievementSchema>;

const listOf = <T extends z.ZodType>(item: T, max: number, what: string) =>
  z.array(item).max(max, `Add at most ${max} ${what}`).default([]);

const portfolioFields = {
  headline: optional(singleLineField('Headline', 120)).meta({
    example: 'Computer engineering student · Web developer',
  }),
  about: optional(multiLineField('About', 2000)),
  location: optional(singleLineField('Location', 80)).meta({ example: 'Pune, Maharashtra' }),
  /** Shown on the page only when filled in: a contact the student chooses to share. */
  contactEmail: optional(emailSchema),
  contactPhone: optional(phoneSchema),
  skills: listOf(singleLineField('Skill', 40), PORTFOLIO_LIMITS.skills, 'skills'),
  links: listOf(portfolioLinkSchema, PORTFOLIO_LIMITS.links, 'links'),
  projects: listOf(portfolioProjectSchema, PORTFOLIO_LIMITS.projects, 'projects'),
  experience: listOf(portfolioExperienceSchema, PORTFOLIO_LIMITS.experience, 'entries'),
  education: listOf(portfolioEducationSchema, PORTFOLIO_LIMITS.education, 'entries'),
  achievements: listOf(portfolioAchievementSchema, PORTFOLIO_LIMITS.achievements, 'entries'),
};

/** `PUT /me/portfolio`: the whole portfolio, saved at once. */
export const savePortfolioSchema = z
  .strictObject({
    slug: portfolioSlugSchema,
    /** Public at `/p/<slug>` when true; nobody but the student sees it otherwise. */
    published: z.boolean(),
    ...portfolioFields,
  })
  .superRefine((value, ctx) => {
    if (value.published && !value.headline && !value.about) {
      ctx.addIssue({
        code: 'custom',
        path: ['headline'],
        message: 'Add a headline or a few lines about you before you publish',
      });
    }
    const skills = value.skills.map((skill) => skill.toLowerCase());
    if (new Set(skills).size !== skills.length) {
      ctx.addIssue({ code: 'custom', path: ['skills'], message: 'Each skill only once' });
    }
  });
export type SavePortfolio = z.output<typeof savePortfolioSchema>;
export type SavePortfolioInput = z.input<typeof savePortfolioSchema>;

const portfolioContent = z.object({
  headline: z.string().nullable(),
  about: z.string().nullable(),
  location: z.string().nullable(),
  contactEmail: z.string().nullable(),
  contactPhone: z.string().nullable(),
  skills: z.array(z.string()),
  links: z.array(portfolioLinkSchema),
  projects: z.array(portfolioProjectSchema),
  experience: z.array(portfolioExperienceSchema),
  education: z.array(portfolioEducationSchema),
  achievements: z.array(portfolioAchievementSchema),
});

/** `GET /me/portfolio`: mine, or an empty draft with a suggested link when I have none yet. */
export const myPortfolioSchema = portfolioContent.extend({
  slug: z.string(),
  published: z.boolean(),
  /** False until the first save: the slug is only a suggestion then. */
  saved: z.boolean(),
  updatedAt: z.string().nullable(),
});
export type MyPortfolio = z.infer<typeof myPortfolioSchema>;

/** `GET /portfolios/:slug` (public): a published portfolio as anyone sees it. */
export const publicPortfolioSchema = portfolioContent.extend({
  slug: z.string(),
  /** The student's full name, as on their account. */
  name: z.string(),
  avatarUrl: z.string().nullable(),
  /** Set only while the student is verified: CampusPin checked they study there. */
  verifiedCollege: z.object({ name: z.string(), slug: z.string() }).nullable(),
  course: z.string().nullable(),
  year: z.number().int().nullable(),
  updatedAt: z.string(),
});
export type PublicPortfolio = z.infer<typeof publicPortfolioSchema>;

/** `GET /me/portfolio/slug?slug=`: whether a link is free (for the editor, as the student types). */
export const portfolioSlugQuerySchema = z.object({ slug: portfolioSlugSchema });
export const portfolioSlugCheckSchema = z.object({ slug: z.string(), available: z.boolean() });
export type PortfolioSlugCheck = z.infer<typeof portfolioSlugCheckSchema>;
