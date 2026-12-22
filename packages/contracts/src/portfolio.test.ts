import { describe, expect, it } from 'vitest';
import { portfolioSlugSchema, savePortfolioSchema } from './portfolio.js';

const draft = { slug: 'priya-sharma', published: false };

describe('savePortfolioSchema', () => {
  it('reads empty form fields as "not given" and fills empty lists', () => {
    const result = savePortfolioSchema.parse({
      ...draft,
      headline: '  ',
      contactEmail: '',
      projects: [{ title: 'Canteen app', summary: '', url: '' }],
    });
    expect(result).toMatchObject({
      headline: null,
      contactEmail: null,
      skills: [],
      links: [],
      projects: [{ title: 'Canteen app', summary: null, url: null, tools: [] }],
    });
  });

  it('needs a headline or an about text before publishing', () => {
    const empty = savePortfolioSchema.safeParse({ ...draft, published: true });
    expect(empty.error?.issues[0]?.path).toEqual(['headline']);
    expect(
      savePortfolioSchema.safeParse({ ...draft, published: true, about: 'Final-year student.' })
        .success,
    ).toBe(true);
  });

  it('refuses the same skill twice, whatever its case', () => {
    const result = savePortfolioSchema.safeParse({ ...draft, skills: ['React', 'react'] });
    expect(result.error?.issues[0]).toMatchObject({ path: ['skills'] });
  });

  it('only takes web links, without a password in them', () => {
    const link = (url: string) =>
      savePortfolioSchema.safeParse({ ...draft, links: [{ label: 'Site', url }] }).success;
    expect(link('https://github.com/priya')).toBe(true);
    expect(link('javascript:alert(1)')).toBe(false);
    expect(link('https://user:pass@example.com')).toBe(false);
  });
});

describe('portfolioSlugSchema', () => {
  it('lowercases and keeps letters, numbers and single hyphens', () => {
    expect(portfolioSlugSchema.parse(' Priya-Sharma ')).toBe('priya-sharma');
    expect(portfolioSlugSchema.safeParse('priya--sharma').success).toBe(false);
    expect(portfolioSlugSchema.safeParse('ab').success).toBe(false);
    expect(portfolioSlugSchema.safeParse('admin').success).toBe(false);
  });
});
