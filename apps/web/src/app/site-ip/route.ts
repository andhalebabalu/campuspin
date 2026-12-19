import { NextResponse, type NextRequest } from 'next/server';
import { clientIpFrom } from '@/lib/site-access/gate';

/**
 * The caller's IP address as the website sees it: the address the site access gate checks.
 * Admin → Site access uses it for "Add my current address". It is the caller's own address, so
 * nothing private is shown.
 */
export function GET(request: NextRequest) {
  return NextResponse.json(
    { ip: clientIpFrom(request.headers) },
    { headers: { 'Cache-Control': 'no-store' } },
  );
}
