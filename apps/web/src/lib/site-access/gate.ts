import { createApiClient } from '@platform/api-client';
import { siteStatusSchema, type SiteStatus } from '@platform/contracts';

/**
 * The visitor's IP address as this server received it. On Cloudflare `cf-connecting-ip` is set by
 * Cloudflare itself (a visitor cannot forge it); elsewhere, such as `next dev`, the first
 * `x-forwarded-for` entry.
 */
export function clientIpFrom(headers: Headers): string | null {
  const cloudflare = headers.get('cf-connecting-ip')?.trim();
  if (cloudflare) return cloudflare;
  const forwarded = headers.get('x-forwarded-for')?.split(',')[0]?.trim();
  if (forwarded) return forwarded;
  return headers.get('x-real-ip')?.trim() || null;
}

/** Request header the gate uses to hand the status to the closed page. */
export const SITE_STATUS_HEADER = 'x-campuspin-site-status';

/**
 * Paths that are never closed: staff must always reach the admin panel to switch it back, every
 * legal page (privacy, terms, refunds, cookies, community rules, grievance, contact) stays readable
 * for anyone, and a student's shared portfolio (/p/<slug>) opens for whoever they sent it to.
 */
const ALWAYS_OPEN = [
  '/admin',
  '/p',
  '/site-closed',
  '/site-ip',
  '/privacy',
  '/terms',
  '/grievance',
  '/refund-policy',
  '/cookie-policy',
  '/community-guidelines',
  '/contact',
];

export function isAlwaysOpen(pathname: string): boolean {
  return ALWAYS_OPEN.some((path) => pathname === path || pathname.startsWith(`${path}/`));
}

/**
 * What the closed page shows when the API could not be asked: a short break, with no countdown.
 * The gate stays shut then, so a slow or sleeping API never shows the platform early.
 */
export function unknownStatus(): SiteStatus {
  return {
    mode: 'MAINTENANCE',
    open: false,
    allowed: false,
    launchAt: null,
    maintenanceUntil: null,
    message: null,
    now: new Date().toISOString(),
  };
}

/**
 * Asks the API; null when it does not answer in time. Its own client: no session, no tokens (the
 * gate runs before the app, for visitors who are not signed in).
 */
export async function fetchSiteStatus(
  apiUrl: string,
  ip: string | null,
  timeoutMs = 4000,
): Promise<SiteStatus | null> {
  try {
    const result = await createApiClient({ baseUrl: apiUrl }).get('/site/status', {
      schema: siteStatusSchema,
      ...(ip ? { query: { ip } } : {}),
      signal: AbortSignal.timeout(timeoutMs),
      init: { cache: 'no-store' },
    });
    return result.data;
  } catch {
    return null;
  }
}
