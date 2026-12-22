import { EMPTY_SECTIONS, numberedSlug, readSections, slugFromName } from './portfolio-rules.js';

describe('slugFromName', () => {
  it('turns a name into a readable link', () => {
    expect(slugFromName('Priya Sharma')).toBe('priya-sharma');
    expect(slugFromName('  Rāhul   D’Souza ')).toBe('rahul-d-souza');
    expect(slugFromName('A. B. Patil')).toBe('a-b-patil');
  });

  it('falls back to "student" when nothing usable is left', () => {
    expect(slugFromName('प्रिया')).toBe('student');
    expect(slugFromName('Al')).toBe('student');
    expect(slugFromName('Admin')).toBe('student');
  });

  it('stays within 40 characters and never ends on a hyphen', () => {
    const slug = slugFromName('Venkata Lakshmi Narasimha Subrahmanya Sastry');
    expect(slug.length).toBeLessThanOrEqual(40);
    expect(slug.endsWith('-')).toBe(false);
  });
});

describe('numberedSlug', () => {
  it('appends the number and keeps the limit', () => {
    expect(numberedSlug('priya-sharma', 482)).toBe('priya-sharma-482');
    expect(numberedSlug('x'.repeat(40), 7)).toBe(`${'x'.repeat(38)}-7`);
  });
});

describe('readSections', () => {
  it('keeps valid stored sections', () => {
    const stored = {
      ...EMPTY_SECTIONS,
      skills: ['React'],
      links: [{ label: 'GitHub', url: 'https://github.com/p' }],
    };
    expect(readSections(stored)).toMatchObject({ skills: ['React'], links: [{ label: 'GitHub' }] });
  });

  it('answers empty sections for anything it cannot read', () => {
    expect(readSections(null)).toEqual(EMPTY_SECTIONS);
    expect(readSections({ skills: 'not a list' })).toEqual(EMPTY_SECTIONS);
  });
});
