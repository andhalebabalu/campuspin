import { isAlwaysOpen } from './gate';

/**
 * Pre-launch mode, in one place.
 *
 * THE FLAG: the site is "launched" when Admin → Site access is LIVE, or when its LAUNCHING time
 * has passed (the API then reports LIVE by itself). Nothing else needs to change at launch.
 *
 * While it is LAUNCHING, visitors who are not on the allowed IP list may open the preview pages
 * below (home and the marketing pages); every other page answers with the "Launching soon" page.
 * On a preview page, a link into the platform opens the "Get notified" dialog instead of leading
 * to that dead end, and "Get started" buttons read "Join waitlist".
 *
 * How the browser knows, without making any page dynamic: the gate (src/proxy.ts) sets the
 * `cp_launch` cookie to the launch time on preview pages; an inline script in <head>
 * (PRELAUNCH_SCRIPT) turns it into `<html data-prelaunch>` before the first paint; CSS shows the
 * `.prelaunch-only` or `.launched-only` variant; LaunchGate intercepts the clicks.
 */

/** The launch time (ISO), set by the gate for visitors who get the preview. */
export const LAUNCH_COOKIE = 'cp_launch';
/** `?preview=prelaunch` sets it (staff on an allowed IP see the visitor's view); `=off` clears. */
export const LAUNCH_PREVIEW_COOKIE = 'cp_launch_preview';

/** Pages a visitor may open before launch. Everything else shows "Launching soon". */
export const PREVIEW_PATHS: readonly string[] = [
  '/',
  '/features',
  '/for-students',
  '/for-businesses',
  '/about',
];

export function isPreviewPath(pathname: string): boolean {
  const path = pathname.length > 1 ? pathname.replace(/\/+$/, '') : pathname;
  return PREVIEW_PATHS.includes(path);
}

/** A preview page or an always-open page (legal pages, admin): reachable before launch. */
export function isOpenBeforeLaunch(pathname: string): boolean {
  return isPreviewPath(pathname) || isAlwaysOpen(pathname);
}

/**
 * Runs in <head> before the page paints. Sets `data-prelaunch` on <html> (and the launch time in
 * `data-launch-at`) while the launch is still ahead, so a tab left open past midnight shows the
 * launched page on its next load.
 */
export const PRELAUNCH_SCRIPT = `try{var c=document.cookie,m=c.match(/(?:^|; )${LAUNCH_COOKIE}=([^;]+)/),t=m?Date.parse(decodeURIComponent(m[1])):NaN;if(t>Date.now()||(m&&/(?:^|; )${LAUNCH_PREVIEW_COOKIE}=1/.test(c))){var h=document.documentElement;h.setAttribute('data-prelaunch','');h.setAttribute('data-launch-at',decodeURIComponent(m[1]))}}catch(e){}`;

/** True in the browser while the site is in pre-launch for this visitor. */
export function isPrelaunch(): boolean {
  return typeof document !== 'undefined' && document.documentElement.hasAttribute('data-prelaunch');
}

/** The launch time the gate handed over, if any. */
export function launchAt(): string | null {
  return typeof document === 'undefined'
    ? null
    : document.documentElement.getAttribute('data-launch-at');
}

/** Event that opens the "Get notified" dialog (see LaunchGate). */
export const LAUNCH_DIALOG_EVENT = 'cp:launch-dialog';

export function openLaunchDialog(): void {
  window.dispatchEvent(new CustomEvent(LAUNCH_DIALOG_EVENT));
}

/**
 * For code that navigates without a link (a search form's `router.push`): true when the visitor
 * is in pre-launch and `href` leads off the preview pages. The dialog is then opened instead, and
 * the caller should not navigate.
 */
export function gatedNavigation(href: string): boolean {
  if (!isPrelaunch()) return false;
  const url = new URL(href, window.location.href);
  if (url.origin !== window.location.origin || isOpenBeforeLaunch(url.pathname)) return false;
  openLaunchDialog();
  return true;
}
