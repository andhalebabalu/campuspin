import type { ReactNode } from 'react';

/**
 * Re-mounts on every navigation (unlike a layout), so each page arrives with a short rise and fade
 * instead of snapping in. Reduced motion turns it off (globals.css).
 */
export default function Template({ children }: { children: ReactNode }) {
  return <div className="flex flex-1 animate-page-in flex-col">{children}</div>;
}
