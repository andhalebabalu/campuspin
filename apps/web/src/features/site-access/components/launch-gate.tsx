'use client';

import { useEffect, useRef, useState } from 'react';
import { Icon } from '@/components/ui/icon';
import { COVERAGE } from '@/constants/brand';
import {
  LAUNCH_DIALOG_EVENT,
  isOpenBeforeLaunch,
  isPrelaunch,
  launchAt,
} from '@/lib/site-access/launch';
import { useFocusLoop } from '@/lib/focus-loop';
import { WaitlistForm } from './waitlist-form';

const DAY = new Intl.DateTimeFormat('en-IN', {
  timeZone: 'Asia/Kolkata',
  day: 'numeric',
  month: 'long',
  year: 'numeric',
});

function launchDay(): string {
  const at = launchAt();
  const time = at ? Date.parse(at) : NaN;
  return Number.isFinite(time) ? DAY.format(new Date(time)) : 'soon';
}

/** The link a click landed on, when it should open the dialog instead of navigating. */
function gatedLink(event: MouseEvent): HTMLAnchorElement | null {
  if (event.defaultPrevented || event.button !== 0) return null;
  if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return null;
  const target = event.target instanceof Element ? event.target : null;
  const link = target?.closest<HTMLAnchorElement>('a[href]');
  if (!link || link.hasAttribute('download') || (link.target && link.target !== '_self')) {
    return null;
  }
  const url = new URL(link.href, window.location.href);
  if (url.origin !== window.location.origin) return null;
  if (isOpenBeforeLaunch(url.pathname)) return null;
  return link;
}

/**
 * Before launch, on the preview pages: a click on any link into the platform (search, a place, a
 * category chip, "Log in") opens a small "Opening 1 January 2027 · Get notified" dialog with the
 * waitlist form, instead of leading to the "Launching soon" page. After launch it does nothing.
 *
 * The listener sits on `window` in the capture phase, so it runs before Next.js's own link
 * handling and can stop it.
 */
export function LaunchGate() {
  const dialog = useRef<HTMLDialogElement>(null);
  useFocusLoop(dialog);
  const [day, setDay] = useState('soon');
  // A new key each time it opens: the form starts fresh (or shows "already on the list").
  const [openCount, setOpenCount] = useState(0);

  useEffect(() => {
    const open = () => {
      setDay(launchDay());
      setOpenCount((count) => count + 1);
      const element = dialog.current;
      if (element && !element.open) element.showModal();
    };
    const onClick = (event: MouseEvent) => {
      if (!isPrelaunch()) return;
      const link = gatedLink(event);
      if (!link) return;
      event.preventDefault();
      event.stopPropagation();
      open();
    };
    window.addEventListener('click', onClick, true);
    window.addEventListener(LAUNCH_DIALOG_EVENT, open);
    return () => {
      window.removeEventListener('click', onClick, true);
      window.removeEventListener(LAUNCH_DIALOG_EVENT, open);
    };
  }, []);

  const close = () => dialog.current?.close();

  return (
    <dialog
      ref={dialog}
      aria-labelledby="launch-dialog-title"
      aria-describedby="launch-dialog-body"
      className="launch-dialog"
      // A click on the backdrop (the dialog element itself, outside the panel) closes it.
      onClick={(event) => {
        if (event.target === event.currentTarget) close();
      }}
    >
      <div className="relative flex flex-col gap-5 p-6 sm:p-8">
        <button
          type="button"
          onClick={close}
          className="absolute top-3 right-3 inline-flex size-10 items-center justify-center rounded-full text-muted transition-colors hover:bg-surface-2 hover:text-ink"
        >
          <Icon name="close" className="size-5" label="Close" />
        </button>

        <span className="flex size-11 items-center justify-center rounded-xl bg-brand-tint text-ink">
          <Icon name="bell" className="size-5" />
        </span>
        <div className="flex flex-col gap-2 pr-8">
          <h2 id="launch-dialog-title" className="text-2xl font-extrabold tracking-tight">
            Opening {day}.
          </h2>
          <p id="launch-dialog-body" className="text-[0.9375rem] leading-relaxed text-body">
            CampusPin opens to everyone in {COVERAGE} on launch day. Get one message the moment it
            does.
          </p>
        </div>
        {openCount > 0 && <WaitlistForm key={openCount} source="gate-modal" showRole autoFocus />}
      </div>
    </dialog>
  );
}
