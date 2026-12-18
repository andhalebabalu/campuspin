'use client';

import { useEffect, useRef, useState } from 'react';
import { Icon, type IconName } from '@/components/ui/icon';
import { CATEGORY_TONES, type CategoryTone } from '@/features/places/lib/category-visual';

export interface TimelineEntry {
  time: string;
  title: string;
  body: string;
  icon: IconName;
  tone: CategoryTone;
}

/**
 * A vertical timeline whose line fills in as it scrolls past, each stop lighting up once the line
 * reaches it. Entries alternate sides on wide screens.
 */
export function ScrollTimeline({ entries }: { entries: TimelineEntry[] }) {
  const ref = useRef<HTMLOListElement>(null);
  const [progress, setProgress] = useState(0);

  useEffect(() => {
    let frame = 0;
    const update = () => {
      frame = 0;
      const element = ref.current;
      if (!element) return;
      const box = element.getBoundingClientRect();
      // 0 when the list's top reaches the middle of the screen, 1 when its bottom does.
      const middle = window.innerHeight * 0.55;
      setProgress(Math.min(1, Math.max(0, (middle - box.top) / box.height)));
    };
    const schedule = () => {
      if (!frame) frame = requestAnimationFrame(update);
    };
    update();
    window.addEventListener('scroll', schedule, { passive: true });
    window.addEventListener('resize', schedule);
    return () => {
      window.removeEventListener('scroll', schedule);
      window.removeEventListener('resize', schedule);
      cancelAnimationFrame(frame);
    };
  }, []);

  return (
    <ol ref={ref} className="relative mx-auto flex max-w-4xl flex-col gap-10">
      <span
        aria-hidden="true"
        className="absolute top-0 bottom-0 left-5 w-0.5 bg-line md:left-1/2 md:-translate-x-1/2"
      />
      <span
        aria-hidden="true"
        className="absolute top-0 left-5 w-0.5 origin-top bg-linear-to-b from-primary-500 to-accent-400 md:left-1/2 md:-translate-x-1/2"
        style={{ height: `${progress * 100}%` }}
      />
      {entries.map((entry, index) => {
        const lit = progress >= (index + 0.5) / entries.length - 0.05;
        const right = index % 2 === 1;
        return (
          <li
            key={entry.title}
            className="relative grid items-center gap-4 pl-14 md:grid-cols-2 md:gap-16 md:pl-0"
          >
            <span
              className={`absolute top-6 left-5 z-10 flex size-10 -translate-x-1/2 items-center justify-center rounded-full border-4 border-canvas transition-all duration-500 md:left-1/2 ${
                lit
                  ? `scale-110 ${CATEGORY_TONES[entry.tone]} shadow-lg`
                  : 'bg-neutral-100 text-neutral-400'
              }`}
            >
              <Icon name={entry.icon} className="size-4" />
            </span>
            <div
              data-spotlight
              className={`rounded-2xl border border-line bg-surface p-5 shadow-xs transition-all duration-700 ${
                right ? 'md:col-start-2' : 'md:col-start-1 md:text-right'
              } ${lit ? 'translate-y-0 opacity-100' : 'translate-y-4 opacity-50'}`}
            >
              <p className="text-xs font-bold tracking-[0.1em] text-accent-600 uppercase">
                {entry.time}
              </p>
              <h3 className="mt-1 text-lg font-extrabold text-primary-800">{entry.title}</h3>
              <p className="mt-1 text-sm leading-relaxed text-body">{entry.body}</p>
            </div>
          </li>
        );
      })}
    </ol>
  );
}
