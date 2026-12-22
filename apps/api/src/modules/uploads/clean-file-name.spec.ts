import { describe, expect, it } from 'vitest';
import { cleanFileName } from './documents.service.js';

describe('cleanFileName', () => {
  it('keeps a plain name and drops the path', () => {
    expect(cleanFileName('C:\\Users\\me\\Notes unit 2.pdf', 'document.pdf')).toBe(
      'Notes unit 2.pdf',
    );
  });

  it('decodes the percent-encoded names the mobile app sends', () => {
    expect(cleanFileName('Notes%20unit%202.pdf', 'document.pdf')).toBe('Notes unit 2.pdf');
    expect(cleanFileName('%E0%A4%A8%E0%A5%8B%E0%A4%9F%E0%A5%8D%E0%A4%B8.pdf', 'document.pdf')).toBe(
      'नोट्स.pdf',
    );
  });

  it('never lets a decoded slash become a path', () => {
    expect(cleanFileName('..%2F..%2Fsecret.pdf', 'document.pdf')).toBe('secret.pdf');
  });

  it('keeps a name that is not valid encoding, minus the unsafe characters', () => {
    expect(cleanFileName('100%25 done %E0.pdf', 'document.pdf')).toBe('10025 done E0.pdf');
    expect(cleanFileName('', 'document.pdf')).toBe('document.pdf');
  });
});
