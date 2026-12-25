'use client';

import { useState, useSyncExternalStore } from 'react';
import { launchAt } from '@/lib/site-access/launch';
import { Countdown } from './countdown';

const LABELS = ['Days', 'Hours', 'Minutes', 'Seconds'];
const noSubscribe = () => () => {};

/**
 * The time left to launch, on the home page before launch. The launch time comes from the gate
 * (`data-launch-at` on <html>, see lib/site-access/launch.ts), so the page stays static; until the
 * browser has read it, empty cells hold the space. At zero the page reloads into its launched view.
 */
export function LaunchCountdown() {
  const target = useSyncExternalStore(noSubscribe, launchAt, () => null);
  const [now] = useState(() => new Date().toISOString());

  if (target && !Number.isNaN(Date.parse(target))) {
    return <Countdown target={target} serverNow={now} onDone={() => window.location.reload()} />;
  }
  return (
    <div aria-hidden="true" className="grid w-full max-w-md grid-cols-4 gap-2 sm:gap-3">
      {LABELS.map((label) => (
        <div
          key={label}
          className="flex flex-col items-center rounded-xl border border-border bg-surface px-1 py-3 shadow-sm sm:py-4"
        >
          <span className="font-display text-3xl leading-none font-extrabold text-ink/20 sm:text-[2.75rem]">
            --
          </span>
          <span className="mt-2 text-[11px] font-semibold tracking-[0.12em] text-muted uppercase sm:text-xs">
            {label}
          </span>
        </div>
      ))}
    </div>
  );
}
