'use client';

import { useEffect, useRef, useState } from 'react';
import styles from './site-closed.module.css';

interface Parts {
  days: number;
  hours: number;
  minutes: number;
  seconds: number;
}

function split(ms: number): Parts {
  const total = Math.max(0, Math.floor(ms / 1000));
  return {
    days: Math.floor(total / 86_400),
    hours: Math.floor((total % 86_400) / 3600),
    minutes: Math.floor((total % 3600) / 60),
    seconds: total % 60,
  };
}

const pad = (value: number) => String(value).padStart(2, '0');

/**
 * Days, hours, minutes and seconds until `target`. Counted on the server's clock (`serverNow`),
 * so a visitor whose phone clock is wrong still sees the right time left. Calls `onDone` once it
 * reaches zero.
 */
export function Countdown({
  target,
  serverNow,
  onDone,
}: {
  target: string;
  serverNow: string;
  onDone?: () => void;
}) {
  const targetMs = new Date(target).getTime();
  const serverMs = new Date(serverNow).getTime();
  // The first render matches the server's HTML exactly; the clock takes over after mount.
  const [left, setLeft] = useState(() => targetMs - serverMs);
  const done = useRef(false);

  useEffect(() => {
    const offset = serverMs - Date.now();
    const update = () => {
      const remaining = targetMs - (Date.now() + offset);
      setLeft(remaining);
      if (remaining <= 0 && !done.current) {
        done.current = true;
        onDone?.();
      }
    };
    update();
    const timer = window.setInterval(update, 1000);
    return () => window.clearInterval(timer);
  }, [targetMs, serverMs, onDone]);

  const parts = split(left);
  const cells: Array<[string, number]> = [
    ['Days', parts.days],
    ['Hours', parts.hours],
    ['Minutes', parts.minutes],
    ['Seconds', parts.seconds],
  ];

  return (
    <div
      role="timer"
      aria-label={`${parts.days} days, ${parts.hours} hours and ${parts.minutes} minutes left`}
      className="grid w-full max-w-md grid-cols-4 gap-2 sm:gap-3"
    >
      {cells.map(([label, value]) => (
        <div
          key={label}
          className="relative flex flex-col items-center overflow-hidden rounded-2xl bg-[#111214] px-1 py-3 shadow-[0_14px_30px_-14px_rgb(0_0_0/0.6)] ring-1 ring-white/5 sm:py-4"
        >
          <span className="pointer-events-none absolute inset-x-0 top-1/2 h-px bg-white/5" />
          <span
            aria-hidden="true"
            className="font-display text-3xl leading-none font-extrabold text-[#95d44f] tabular-nums sm:text-5xl"
          >
            <span key={value} className={styles.tick}>
              {label === 'Days' ? value : pad(value)}
            </span>
          </span>
          <span
            aria-hidden="true"
            className="mt-2 text-[10px] font-semibold tracking-[0.16em] text-white/55 uppercase sm:text-xs"
          >
            {label}
          </span>
        </div>
      ))}
    </div>
  );
}
