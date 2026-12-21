import { NextResponse, type NextRequest } from 'next/server';
import type { SiteStatus } from '@platform/contracts';
import {
  SITE_STATUS_HEADER,
  clientIpFrom,
  fetchSiteStatus,
  isAlwaysOpen,
  unknownStatus,
} from '@/lib/site-access/gate';
import { LAUNCH_COOKIE, LAUNCH_PREVIEW_COOKIE, isPreviewPath } from '@/lib/site-access/launch';

/**
 * Site access gate (Admin → Site access). While the site is LAUNCHING or in MAINTENANCE, every
 * page is answered with the closed page ("Launching soon" with a countdown, or "Back soon")
 * before anything renders, unless the visitor's IP address is on the allowed list. The admin
 * panel and the legal pages always stay open, so staff can switch it back from anywhere.
 *
 * While LAUNCHING, the preview pages (home and the marketing pages, see lib/site-access/launch.ts)
 * stay open for everyone, marked with the `cp_launch` cookie so their links into the platform open
 * the "Get notified" dialog instead of this dead end. Maintenance closes them too.
 *
 * Runs before every page request except static files (see `config.matcher`).
 */

const CACHE_MS = 15_000;
const CACHE_MAX = 500;
/** Recent answers per visitor IP, so a page and its prefetches do not each ask the API. */
const cache = new Map<string, { status: SiteStatus; at: number }>();

async function statusFor(ip: string | null): Promise<SiteStatus | null> {
  const key = ip ?? '';
  const hit = cache.get(key);
  if (hit && Date.now() - hit.at < CACHE_MS) return hit.status;
  const apiUrl = process.env.NEXT_PUBLIC_API_URL;
  if (!apiUrl) return null;
  const status = await fetchSiteStatus(apiUrl, ip);
  if (status) {
    if (cache.size >= CACHE_MAX) cache.delete(cache.keys().next().value ?? '');
    cache.set(key, { status, at: Date.now() });
  }
  return status;
}

/** A cookie for the page's scripts (not httpOnly: the <head> script reads it), never past launch. */
function setLaunchCookie(response: NextResponse, launchAt: string, session: boolean) {
  const seconds = Math.floor((new Date(launchAt).getTime() - Date.now()) / 1000);
  response.cookies.set(LAUNCH_COOKIE, launchAt, {
    path: '/',
    sameSite: 'lax',
    secure: process.env.NODE_ENV === 'production',
    ...(session ? {} : { maxAge: Math.max(60, seconds) }),
  });
}

/** `?preview=prelaunch` (on an allowed IP): see the home page the way visitors see it. */
function previewChoice(request: NextRequest): 'on' | 'off' | null {
  const value = request.nextUrl.searchParams.get('preview');
  if (value === 'prelaunch') return 'on';
  if (value === 'off') return 'off';
  return request.cookies.get(LAUNCH_PREVIEW_COOKIE)?.value === '1' ? 'on' : null;
}

export async function proxy(request: NextRequest) {
  const { pathname } = request.nextUrl;
  // Nobody may hand the closed page a status of their own.
  const headers = new Headers(request.headers);
  headers.delete(SITE_STATUS_HEADER);

  if (isAlwaysOpen(pathname)) return NextResponse.next({ request: { headers } });

  const status = (await statusFor(clientIpFrom(request.headers))) ?? unknownStatus();
  const launchAt = status.mode === 'LAUNCHING' ? status.launchAt : null;

  if (status.open) {
    const response = NextResponse.next({ request: { headers } });
    const preview = previewChoice(request);
    if (preview === 'on' && isPreviewPath(pathname)) {
      response.cookies.set(LAUNCH_PREVIEW_COOKIE, '1', { path: '/', sameSite: 'lax' });
      setLaunchCookie(
        response,
        launchAt ?? new Date(Date.now() + 7 * 86_400_000).toISOString(),
        true,
      );
    } else if (preview === 'off') {
      response.cookies.delete(LAUNCH_PREVIEW_COOKIE);
      response.cookies.delete(LAUNCH_COOKIE);
    } else if (preview !== 'on' && request.cookies.has(LAUNCH_COOKIE)) {
      // Launched (or this address was allowed meanwhile): the pre-launch view ends.
      response.cookies.delete(LAUNCH_COOKIE);
    }
    return response;
  }

  // Before launch, the preview pages are open to everyone.
  if (launchAt && isPreviewPath(pathname)) {
    const response = NextResponse.next({ request: { headers } });
    setLaunchCookie(response, launchAt, false);
    return response;
  }

  // Header values must be plain ASCII; the message may hold any text.
  headers.set(SITE_STATUS_HEADER, encodeURIComponent(JSON.stringify(status)));
  const response = NextResponse.rewrite(new URL('/site-closed', request.url), {
    request: { headers },
  });
  // The closed page answers for every address: keep it out of caches and search results.
  response.headers.set('Cache-Control', 'no-store');
  response.headers.set('X-Robots-Tag', 'noindex');
  return response;
}

export const config = {
  matcher: [
    // Every page, but not Next.js internals or files from public/ (anything with an extension).
    '/((?!_next/static|_next/image|_next/data|.*\\.[a-zA-Z0-9]+$).*)',
  ],
};
