'use client';

import type { SiteStatus } from '@platform/contracts';
import Link from 'next/link';
import { useCallback, useState, type CSSProperties } from 'react';
import { Logo } from '@/components/ui/logo';
import { BRAND, COVERAGE } from '@/constants/brand';
import { ROUTES } from '@/constants/routes';
import { Countdown } from './countdown';
import { EarlyAccessRequest } from './early-access-request';
import styles from './site-closed.module.css';
import { WaitlistForm } from './waitlist-form';

const delay = (seconds: number) => ({ '--delay': `${seconds}s` }) as CSSProperties;

const IST_DAY = new Intl.DateTimeFormat('en-IN', {
  timeZone: 'Asia/Kolkata',
  day: 'numeric',
  month: 'long',
  year: 'numeric',
});
const IST_TIME = new Intl.DateTimeFormat('en-IN', {
  timeZone: 'Asia/Kolkata',
  hour: 'numeric',
  minute: '2-digit',
});

/**
 * Runs while the HTML is parsed, before the curtain paints: the intro plays once per tab, so a
 * repeat visit (or a reload) shows the page straight away. `<html suppressHydrationWarning>` in
 * the root layout covers the attribute it sets.
 */
const INTRO_ONCE = `try{var k='cp-intro-seen';if(sessionStorage.getItem(k))document.documentElement.setAttribute('data-intro-seen','');else sessionStorage.setItem(k,'1')}catch(e){}`;

/**
 * The page every visitor sees while the site is closed (unless their IP is allowed): "Launching
 * soon" with a countdown, or "Back soon" during maintenance. It covers the whole screen, above
 * the site's navbar and footer. The content is rendered on the server and readable at once; the
 * curtain only plays on top of it (see site-closed.module.css).
 */
export function SiteClosedScreen({ status }: { status: SiteStatus }) {
  const launching = status.mode === 'LAUNCHING';
  const wanted = launching ? status.launchAt : status.maintenanceUntil;
  // A time already passed gets no countdown (it would only reload the page again and again).
  const target =
    wanted && new Date(wanted).getTime() > new Date(status.now).getTime() ? wanted : null;
  const [arrived, setArrived] = useState(false);

  // At zero the site opens (launch) or should be back (maintenance): reload to get the platform.
  const onDone = useCallback(() => {
    setArrived(true);
    window.setTimeout(() => window.location.reload(), 2500);
  }, []);

  const day = target ? IST_DAY.format(new Date(target)) : null;
  const lead =
    status.message ??
    (launching
      ? 'Messes, PGs, libraries, xerox shops and cafés near your college, plus a verified student community and a campus buy & sell. All in one place.'
      : 'We are making a few improvements. The site will be back shortly. Thank you for your patience.');

  const title = arrived
    ? 'We’re live.'
    : launching
      ? day
        ? `Opening ${day.replace(/ /g, '\u00a0')}.`
        : 'Opening soon.'
      : 'Back soon.';

  return (
    <div data-site-closed className={styles.scene}>
      {launching && (
        <>
          <script dangerouslySetInnerHTML={{ __html: INTRO_ONCE }} />
          <div className={styles.curtain} aria-hidden="true">
            <span />
            <span />
          </div>
        </>
      )}

      <main className="relative mx-auto flex min-h-dvh w-full max-w-2xl flex-col items-center px-5 pt-10 pb-8 text-center sm:px-8 sm:pt-14">
        <Logo className="h-9 sm:h-11" priority />

        <div className="flex w-full flex-1 flex-col items-center justify-center gap-6 py-12 sm:gap-8">
          <p
            className={`${styles.rise} inline-flex items-center gap-2 rounded-full border border-border bg-surface px-3.5 py-1.5 text-xs font-semibold text-ink shadow-sm sm:text-sm`}
            style={delay(0.4)}
          >
            <span className="size-2 rounded-full bg-brand" aria-hidden="true" />
            {launching ? `Launching in ${COVERAGE}` : 'Scheduled maintenance'}
          </p>

          <div className={`${styles.rise} flex flex-col items-center gap-4`} style={delay(0.5)}>
            <h1 className="font-display text-[clamp(2.25rem,7vw,4rem)] leading-[1.05] font-extrabold tracking-tight text-ink">
              {title}
              <span className="sr-only">
                {launching
                  ? ` ${BRAND.name} is launching soon.`
                  : ` ${BRAND.name} is down for maintenance.`}
              </span>
            </h1>
            <p className="measure text-base leading-relaxed text-body sm:text-lg">{lead}</p>
          </div>

          {target && (
            <div
              className={`${styles.rise} flex w-full flex-col items-center gap-3`}
              style={delay(0.6)}
            >
              <Countdown target={target} serverNow={status.now} onDone={onDone} />
              <p className="text-xs font-medium text-muted sm:text-sm">
                {launching ? 'Opens' : 'Expected back'} {day}, {IST_TIME.format(new Date(target))}{' '}
                IST
              </p>
            </div>
          )}

          {launching && !arrived && (
            <div
              className={`${styles.rise} flex w-full max-w-md flex-col items-center gap-3`}
              style={delay(0.7)}
            >
              <h2 className="text-base font-bold text-ink sm:text-lg">Get notified at launch</h2>
              <WaitlistForm source="launch-page" showRole center />
              <EarlyAccessRequest />
            </div>
          )}

          {!launching && (
            <button
              type="button"
              onClick={() => window.location.reload()}
              className={`${styles.rise} inline-flex h-11 items-center rounded-full bg-brand px-6 text-sm font-semibold text-white transition-colors hover:bg-brand-hover`}
              style={delay(0.7)}
            >
              Try again
            </button>
          )}
        </div>

        <footer className="flex flex-wrap items-center justify-center gap-x-5 gap-y-1 text-xs text-muted">
          <span>
            © {new Date(status.now).getFullYear()} {BRAND.name}
          </span>
          <Link href={ROUTES.privacy} className="hover:text-ink">
            Privacy
          </Link>
          <Link href={ROUTES.terms} className="hover:text-ink">
            Terms
          </Link>
          <Link href={ROUTES.grievance} className="hover:text-ink">
            Grievances
          </Link>
        </footer>
      </main>
    </div>
  );
}
