'use client';

import { useEffect } from 'react';

const NAVBAR = 60;

/**
 * Stacked scrolling for one page: while mounted, `html.stack-page` makes every `[data-snap-panel]`
 * (ids `snap-0` to `snap-<count - 1>`) sticky (globals.css), so each slide stays put while the next
 * one slides up over it. A slide taller than the screen scrolls to its end first, then stays. As a
 * slide is covered its `--cover` goes from 0 to 1 (it shrinks and darkens a little); `is-seen`
 * plays its entrance once. Renders nothing.
 */
export function SnapScroll({ count }: { count: number }) {
  useEffect(() => {
    const root = document.documentElement;
    root.classList.add('stack-page');
    const panels = Array.from({ length: count }, (_, index) =>
      document.getElementById(`snap-${index}`),
    ).filter((el): el is HTMLElement => el !== null);
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const tops: number[] = [];
    let frame = 0;

    function update() {
      frame = 0;
      const vh = window.innerHeight;
      for (let i = 0; i < panels.length; i++) {
        const panel = panels[i]!;
        if (panel.getBoundingClientRect().top < vh * 0.8) panel.classList.add('is-seen');
        if (!reduce && i < panels.length - 1) {
          // How far the next slide has come up over this one.
          const coverTop = panels[i + 1]!.getBoundingClientRect().top;
          const end = tops[i + 1] ?? NAVBAR;
          let progress = (vh - coverTop) / (vh - end);
          progress = progress < 0 ? 0 : progress > 1 ? 1 : progress;
          panel.style.setProperty('--cover', progress.toFixed(3));
        }
      }
    }

    function measure() {
      const vh = window.innerHeight;
      for (let i = 0; i < panels.length; i++) {
        tops[i] = Math.min(NAVBAR, vh - panels[i]!.offsetHeight);
        panels[i]!.style.top = `${tops[i]}px`;
      }
      update();
    }

    function onScroll() {
      if (!frame) frame = requestAnimationFrame(update);
    }

    measure();
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', measure);
    return () => {
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', measure);
      cancelAnimationFrame(frame);
      root.classList.remove('stack-page');
      for (const panel of panels) {
        panel.style.top = '';
        panel.style.removeProperty('--cover');
      }
    };
  }, [count]);

  return null;
}
