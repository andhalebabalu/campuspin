import { BRAND } from '@/constants/brand';
import { env } from '@/lib/env';

/**
 * Who runs the service and who handles complaints, for the legal pages. Set through
 * NEXT_PUBLIC_LEGAL_* / NEXT_PUBLIC_GRIEVANCE_* (see .env.example). A value that is not set yet is
 * null, and the pages say so plainly instead of showing a made-up name or address.
 */
export const LEGAL = {
  /** The date the current versions of the legal pages took effect. Change it with the text. */
  updated: '19 December 2026',
  entity: env.NEXT_PUBLIC_LEGAL_ENTITY ?? null,
  address: env.NEXT_PUBLIC_LEGAL_ADDRESS ?? null,
  jurisdiction: env.NEXT_PUBLIC_LEGAL_JURISDICTION ?? null,
  grievance: {
    name: env.NEXT_PUBLIC_GRIEVANCE_OFFICER ?? null,
    email: env.NEXT_PUBLIC_GRIEVANCE_EMAIL ?? null,
    phone: env.NEXT_PUBLIC_GRIEVANCE_PHONE ?? null,
  },
  supportEmail: env.NEXT_PUBLIC_SUPPORT_EMAIL ?? null,
} as const;

/** "CampusPin Technologies Pvt. Ltd." when set, otherwise the brand name. */
export const OPERATOR = LEGAL.entity ?? BRAND.name;

/**
 * How the operator is described while it is not a registered company: an honest statement, never a
 * made-up name. It becomes the registered name and address once NEXT_PUBLIC_LEGAL_* are set.
 */
export const OPERATOR_STATUS = LEGAL.entity
  ? null
  : `${BRAND.name} is an independent online platform operated from India. It is not a registered company yet; when it becomes one, its registered name and address will be published here.`;

/** The address to show: the registered one when set, otherwise where the service is run. */
export const OPERATOR_ADDRESS = LEGAL.address ?? 'Online service, India (no public office address)';

/** The courts named in the Terms: a city once set, otherwise the competent courts of India. */
export const JURISDICTION = LEGAL.jurisdiction
  ? `the courts at ${LEGAL.jurisdiction}, India`
  : 'the competent courts in India';

/** Where the Android app can be downloaded. Only from our own website. */
export const APP_DOWNLOAD_SITE = 'campuspin.online';

/** Where a privacy or complaint email goes: the Grievance Officer, else support. */
export const CONTACT_EMAIL = LEGAL.grievance.email ?? LEGAL.supportEmail;
