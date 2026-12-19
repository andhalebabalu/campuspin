import { siteStatusSchema, type SiteStatus } from '@platform/contracts';
import type { Metadata } from 'next';
import { headers } from 'next/headers';
import { redirect } from 'next/navigation';
import { SiteClosedScreen } from '@/features/site-access/components/site-closed-screen';
import { env } from '@/lib/env';
import { SITE_STATUS_HEADER, fetchSiteStatus } from '@/lib/site-access/gate';

/** The status the gate (src/proxy.ts) handed over, when it closed this request. */
async function gateStatus(): Promise<SiteStatus | null> {
  const raw = (await headers()).get(SITE_STATUS_HEADER);
  if (!raw) return null;
  try {
    const parsed = siteStatusSchema.safeParse(JSON.parse(decodeURIComponent(raw)));
    return parsed.success ? parsed.data : null;
  } catch {
    return null;
  }
}

/** A launch time to preview with: the saved one if still ahead, otherwise a week from now. */
function previewLaunchAt(saved: string | null | undefined): string {
  const now = Date.now();
  return saved && new Date(saved).getTime() > now
    ? saved
    : new Date(now + 7 * 86_400_000).toISOString();
}

type Preview = 'launching' | 'maintenance';
const asPreview = (value: string | undefined): Preview | null =>
  value === 'launching' || value === 'maintenance' ? value : null;

export async function generateMetadata(): Promise<Metadata> {
  const status = await gateStatus();
  return {
    title: status?.mode === 'MAINTENANCE' ? 'Back soon' : 'Launching soon',
    robots: { index: false, follow: false },
  };
}

/**
 * The closed page. Visitors reach it through the gate, which answers any URL with it while the
 * site is launching or in maintenance. `?preview=launching|maintenance` shows it on purpose (for
 * staff, from Admin → Site access); otherwise a visitor who opens this address while the site is
 * open goes to the home page.
 */
export default async function SiteClosedPage({
  searchParams,
}: {
  searchParams: Promise<{ preview?: string }>;
}) {
  const preview = asPreview((await searchParams).preview);
  let status = await gateStatus();

  if (preview) {
    const current = status ?? (await fetchSiteStatus(env.NEXT_PUBLIC_API_URL, null));
    status = {
      mode: preview === 'launching' ? 'LAUNCHING' : 'MAINTENANCE',
      open: false,
      allowed: false,
      launchAt: previewLaunchAt(current?.launchAt),
      maintenanceUntil: current?.maintenanceUntil ?? null,
      message: current?.message ?? null,
      now: current?.now ?? new Date().toISOString(),
    };
  }

  if (!status) redirect('/');
  return <SiteClosedScreen status={status} />;
}
