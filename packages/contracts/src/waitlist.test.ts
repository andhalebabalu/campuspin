import { describe, expect, it } from 'vitest';
import { joinWaitlistSchema, parseWaitlistContact, waitlistContactError } from './waitlist.js';

describe('parseWaitlistContact', () => {
  it('reads an email, lower-cased and trimmed', () => {
    expect(parseWaitlistContact('  Asha.K@Example.COM ')).toEqual({
      kind: 'email',
      value: 'asha.k@example.com',
    });
  });

  it('reads Indian mobile numbers in the usual spellings', () => {
    for (const typed of [
      '9876543210',
      '+91 98765 43210',
      '091-9876543210',
      '0 98765-43210',
      '919876543210',
    ]) {
      expect(parseWaitlistContact(typed)).toEqual({ kind: 'phone', value: '+919876543210' });
    }
  });

  it('rejects what is neither', () => {
    for (const typed of ['', 'asha@', 'asha@example', '12345', '5876543210', '98765432101']) {
      expect(parseWaitlistContact(typed)).toBeNull();
    }
  });
});

describe('waitlistContactError', () => {
  it('explains what is wrong', () => {
    expect(waitlistContactError('')).toMatch(/Enter your email/);
    expect(waitlistContactError('a@b')).toMatch(/email does not look right/);
    expect(waitlistContactError('123')).toMatch(/10-digit/);
    expect(waitlistContactError('a@b.in')).toBeNull();
  });
});

describe('joinWaitlistSchema', () => {
  it('fills defaults and refuses unknown fields', () => {
    expect(joinWaitlistSchema.parse({ contact: 'a@b.in' })).toEqual({
      contact: 'a@b.in',
      role: 'STUDENT',
      source: 'home',
    });
    expect(joinWaitlistSchema.safeParse({ contact: 'a@b.in', extra: 1 }).success).toBe(false);
  });
});
