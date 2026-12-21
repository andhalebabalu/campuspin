'use client';

import type { ReactNode } from 'react';
import { openLaunchDialog } from '@/lib/site-access/launch';

/** "Join waitlist": opens the "Get notified" dialog (pre-launch only; see LaunchGate). */
export function JoinWaitlistButton({
  className = 'btn-primary',
  children = 'Join waitlist',
  onClick,
}: {
  className?: string;
  children?: ReactNode;
  onClick?: () => void;
}) {
  return (
    <button
      type="button"
      data-magnetic
      onClick={() => {
        onClick?.();
        openLaunchDialog();
      }}
      className={`prelaunch-only ${className}`}
    >
      {children}
    </button>
  );
}
