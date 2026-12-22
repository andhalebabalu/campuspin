'use client';

import { usePathname, useSelectedLayoutSegment } from 'next/navigation';
import type { ReactNode } from 'react';

/**
 * Workspaces with their own sidebar and top bar, and pages that stand alone (a student's shared
 * portfolio reads like a CV, with its own small header): the site's navbar and footer stay out.
 */
const WORKSPACE_PREFIXES = ['/business/dashboard', '/admin', '/p'];

export function isWorkspacePath(pathname: string | null): boolean {
  return WORKSPACE_PREFIXES.some(
    (prefix) => pathname === prefix || pathname?.startsWith(`${prefix}/`),
  );
}

/**
 * Renders the site chrome (navbar or footer) everywhere except inside a workspace and on the
 * closed page (site access). The closed page answers any URL, so it is recognised by the route
 * actually rendered, not by the address in the browser.
 */
export function SiteChrome({ children }: { children: ReactNode }) {
  const pathname = usePathname();
  const segment = useSelectedLayoutSegment();
  if (segment === 'site-closed' || isWorkspacePath(pathname)) return null;
  return <>{children}</>;
}
