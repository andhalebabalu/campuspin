'use client';

import type { SiteStatus } from '@platform/contracts';
import Link from 'next/link';
import { useCallback, useState, type CSSProperties } from 'react';
import { BRAND } from '@/constants/brand';
import { ROUTES } from '@/constants/routes';
import { Countdown } from './countdown';
import { BrushStroke, CampusSketch, Doodles, Emblem, Gears } from './sketches';
import styles from './site-closed.module.css';

const delay = (seconds: number) => ({ '--delay': `${seconds}s` }) as CSSProperties;

const IST = new Intl.DateTimeFormat('en-IN', {
  timeZone: 'Asia/Kolkata',
  day: 'numeric',
  month: 'long',
  year: 'numeric',
  hour: 'numeric',
  minute: '2-digit',
});

/** "1 January 2027, 12:00 am IST" */
function whenIst(iso: string): string {
  return `${IST.format(new Date(iso))} IST`;
}

/**
 * The page every visitor sees while the site is closed (unless their IP is allowed): the
 * "Launching soon" reveal with a countdown, or the "Back soon" maintenance page. It covers the
 * whole screen, above the site's navbar and footer.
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

  const lead =
    status.message ??
    (launching
      ? 'Messes, PGs, libraries, a student community and a campus buy & sell, all around your college. Opening for everyone soon.'
      : 'We are making a few improvements. The site will be back shortly; thank you for your patience.');

  return (
    <div data-site-closed className={styles.scene}>
      {/* The lime ring, drawn around the scene. */}
      <svg
        viewBox="0 0 100 100"
        preserveAspectRatio="none"
        className="pointer-events-none absolute inset-0 z-[1] h-full w-full"
        aria-hidden="true"
      >
        <ellipse
          cx="58"
          cy="52"
          rx="54"
          ry="58"
          fill="none"
          stroke="#7cc242"
          strokeWidth="5"
          vectorEffect="non-scaling-stroke"
          pathLength={1}
          className={styles.draw}
          style={{ animationDelay: '1.2s', animationDuration: '2.8s' }}
        />
      </svg>

      <Doodles />

      {launching && (
        <>
          <div className={styles.curtainShadow} aria-hidden="true">
            <div className={styles.curtain} />
          </div>
          <span className={styles.tieBack} aria-hidden="true" />
        </>
      )}

      <main
        className={`relative z-[2] flex min-h-dvh flex-col items-center px-5 pt-14 pb-8 text-center sm:px-8 ${
          launching ? 'pl-[16%] sm:pl-[14%] lg:pl-[30%]' : ''
        }`}
      >
        <div className="flex w-full max-w-2xl flex-1 flex-col items-center justify-center gap-5 sm:gap-6">
          {launching ? (
            <Emblem className={`${styles.pop} size-28 sm:size-36 lg:size-44`} />
          ) : (
            <Gears className={`${styles.pop} w-32 sm:w-40`} />
          )}

          <div
            className={`${styles.rise} flex flex-col items-center gap-2`}
            style={delay(launching ? 1.6 : 0.3)}
          >
            <h1 className="font-display text-[clamp(2.75rem,9vw,5.75rem)] leading-none font-extrabold tracking-tight">
              <span className="text-[#111214]">Campus</span>
              <span className="text-[#6db536]">Pin</span>
              <span className="sr-only">
                {launching ? ' is launching soon' : ' is down for maintenance'}
              </span>
            </h1>
            <svg viewBox="0 0 400 18" className="h-3 w-[70%]" aria-hidden="true">
              <path
                d="M6 14 Q200 -4 394 12"
                fill="none"
                stroke="#7cc242"
                strokeWidth="5"
                strokeLinecap="round"
                pathLength={1}
                className={styles.draw}
                style={{ animationDelay: '2s', animationDuration: '1s' }}
              />
            </svg>
            <p className="text-base font-medium text-[#2b2c30] italic sm:text-xl">
              Discover. Connect. Experience.
            </p>
          </div>

          {/* "Launching Soon" / "Back Soon" on a brush stroke. */}
          <div
            className={`${styles.brush} relative my-2 w-full max-w-xl -rotate-3`}
            style={delay(launching ? 2.1 : 0.6)}
          >
            <BrushStroke className="absolute inset-0 h-full w-full" />
            <p className="relative px-6 py-5 font-hand text-[clamp(2.6rem,8vw,4.75rem)] leading-none font-bold sm:py-6">
              <span className="text-white">
                {arrived ? "We're" : launching ? 'Launching' : 'Back'}
              </span>{' '}
              <span className="relative inline-block text-[#95d44f]">
                {arrived ? 'live!' : 'Soon'}
                <svg
                  viewBox="0 0 120 16"
                  className="absolute -bottom-2 left-0 h-3 w-full"
                  aria-hidden="true"
                >
                  <path
                    d="M4 12 Q60 2 116 8"
                    fill="none"
                    stroke="#95d44f"
                    strokeWidth="4"
                    strokeLinecap="round"
                  />
                </svg>
              </span>
            </p>
          </div>

          <p
            className={`${styles.rise} max-w-md text-sm leading-relaxed text-[#3a3b40] sm:text-base`}
            style={delay(launching ? 2.5 : 0.9)}
          >
            {lead}
          </p>

          {target && (
            <div
              className={`${styles.rise} flex w-full flex-col items-center gap-3`}
              style={delay(launching ? 2.7 : 1.1)}
            >
              <Countdown target={target} serverNow={status.now} onDone={onDone} />
              <p className="text-xs font-semibold tracking-wide text-[#55565c] uppercase sm:text-sm">
                {launching ? 'Opens' : 'Expected back'} {whenIst(target)}
              </p>
            </div>
          )}

          {!launching && (
            <button
              type="button"
              onClick={() => window.location.reload()}
              className={`${styles.rise} inline-flex h-11 items-center rounded-full bg-[#111214] px-6 text-sm font-semibold text-white transition-colors hover:bg-[#2b2c30]`}
              style={delay(1.3)}
            >
              Try again
            </button>
          )}
        </div>

        <CampusSketch className="pointer-events-none mt-8 w-full max-w-3xl opacity-60 lg:absolute lg:bottom-4 lg:left-[30%] lg:right-0 lg:z-[-1] lg:mx-auto lg:mt-0 lg:max-w-4xl lg:opacity-25" />

        <footer className="mt-4 flex flex-wrap items-center justify-center gap-x-4 gap-y-1 text-xs text-[#6b6c72]">
          <span>
            © {new Date(status.now).getFullYear()} {BRAND.name}
          </span>
          <Link href={ROUTES.privacy} className="hover:text-[#111214]">
            Privacy
          </Link>
          <Link href={ROUTES.terms} className="hover:text-[#111214]">
            Terms
          </Link>
          <Link href={ROUTES.grievance} className="hover:text-[#111214]">
            Grievances
          </Link>
        </footer>
      </main>
    </div>
  );
}
