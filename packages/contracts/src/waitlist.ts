import { z } from 'zod';

/**
 * The launch waitlist: one field that takes an email address or an Indian mobile number, so the
 * form stays a single box. The same rules run in the browser (inline errors) and on the API.
 */

export const WAITLIST_ROLES = ['STUDENT', 'BUSINESS'] as const;
export type WaitlistRole = (typeof WAITLIST_ROLES)[number];

/** Where a signup came from, for counting only. */
export const WAITLIST_SOURCES = ['home', 'launch-page', 'gate-modal', 'business', 'app'] as const;
export type WaitlistSource = (typeof WAITLIST_SOURCES)[number];

const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

export type WaitlistContact = { kind: 'email'; value: string } | { kind: 'phone'; value: string };

/**
 * Reads what was typed: an email (lower-cased) or a 10-digit Indian mobile starting 6–9, with or
 * without +91 / 0 and spaces or dashes (stored as +91XXXXXXXXXX). Null when it is neither.
 */
export function parseWaitlistContact(input: string): WaitlistContact | null {
  const text = input.trim();
  if (!text) return null;
  if (text.includes('@')) {
    const email = text.toLowerCase();
    return email.length <= 254 && EMAIL.test(email) ? { kind: 'email', value: email } : null;
  }
  const digits = text
    .replace(/[\s().-]/g, '')
    .replace(/^(\+91|0091|091(?=\d{10}$)|91(?=\d{10}$)|0(?=\d{10}$))/, '');
  return /^[6-9]\d{9}$/.test(digits) ? { kind: 'phone', value: `+91${digits}` } : null;
}

/** The message shown under the field, or null when the value is fine. */
export function waitlistContactError(input: string): string | null {
  const text = input.trim();
  if (!text) return 'Enter your email or mobile number.';
  if (parseWaitlistContact(text)) return null;
  return text.includes('@')
    ? 'That email does not look right. Check for typos.'
    : 'Enter a valid email, or a 10-digit mobile number.';
}

export const joinWaitlistSchema = z
  .object({
    contact: z
      .string()
      .max(254)
      .refine((value) => parseWaitlistContact(value) !== null, {
        message: 'Enter a valid email, or a 10-digit mobile number.',
      }),
    role: z.enum(WAITLIST_ROLES).default('STUDENT'),
    city: z.string().trim().max(80).optional(),
    source: z.enum(WAITLIST_SOURCES).default('home'),
  })
  .strict();
export type JoinWaitlistRequest = z.input<typeof joinWaitlistSchema>;
export type JoinWaitlist = z.output<typeof joinWaitlistSchema>;

/** `already`: this email or number was on the list before; nothing was added. */
export const joinWaitlistResponseSchema = z.object({
  status: z.enum(['joined', 'already']),
});
export type JoinWaitlistResponse = z.infer<typeof joinWaitlistResponseSchema>;

/** Admin: the list, newest first. Contacts are personal data: shown to super admins only. */
export const waitlistEntrySchema = z.object({
  id: z.string(),
  email: z.string().nullable(),
  phone: z.string().nullable(),
  role: z.enum(WAITLIST_ROLES),
  city: z.string().nullable(),
  source: z.string(),
  createdAt: z.string(),
});
export type WaitlistEntry = z.infer<typeof waitlistEntrySchema>;

export const adminWaitlistSchema = z.object({
  total: z.number().int(),
  students: z.number().int(),
  businesses: z.number().int(),
  entries: z.array(waitlistEntrySchema),
});
export type AdminWaitlist = z.infer<typeof adminWaitlistSchema>;
