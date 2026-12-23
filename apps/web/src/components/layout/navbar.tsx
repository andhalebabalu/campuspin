'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useCallback, useEffect, useRef, useState, type CSSProperties } from 'react';
import { Icon } from '@/components/ui/icon';
import { Logo } from '@/components/ui/logo';
import { BRAND } from '@/constants/brand';
import { ROUTES } from '@/constants/routes';
import { isStaff } from '@/features/admin/lib/access';
import { useSession } from '@/lib/auth/session-context';
import { useFocusLoop } from '@/lib/focus-loop';
import { MessagesLink } from './messages-link';
import { NotificationBell } from './notification-bell';
import { UserAvatar } from '@/components/ui/user-avatar';
import { JoinWaitlistButton } from '@/features/site-access/components/join-waitlist-button';

type IconName = Parameters<typeof Icon>[0]['name'];

interface NavItem {
  href: string;
  label: string;
  /** Shown before the label (Home). */
  icon?: IconName;
  /** Pages reached from this item's page that keep it highlighted (Community under For Students). */
  activeOn?: string[];
}

/**
 * One set of plain links on every page: Home, Explore, For Students, For Business, About. No
 * dropdowns: each page carries the links to its own features (the Discover page links colleges,
 * menus and offers; For Students links the community, marketplace and app; For Business links
 * sign-up and login).
 */
const NAV_ITEMS: NavItem[] = [
  { href: ROUTES.home, label: 'Home', icon: 'home' },
  {
    href: ROUTES.search,
    label: 'Explore',
    activeOn: [ROUTES.colleges, ROUTES.todaysMenus, ROUTES.offers, ROUTES.features],
  },
  {
    href: ROUTES.forStudents,
    label: 'For Students',
    activeOn: [ROUTES.community, ROUTES.marketplace, ROUTES.suggestPlace, ROUTES.download],
  },
  { href: ROUTES.forBusinesses, label: 'For Business' },
  { href: ROUTES.about, label: 'About' },
];

const isCurrent = (pathname: string, href: string) =>
  pathname === href || (href !== ROUTES.home && pathname.startsWith(`${href}/`));

const itemCurrent = (pathname: string, item: NavItem) =>
  [item.href, ...(item.activeOn ?? [])].some((href) => isCurrent(pathname, href));

function AccountActions({ onNavigate }: { onNavigate?: () => void }) {
  const { status, user, logout } = useSession();

  if (status === 'loading') {
    return <div className="h-9 w-40 animate-pulse rounded-full bg-neutral-100" />;
  }
  if (status === 'authenticated' && user) {
    return (
      <div className="flex items-center gap-3">
        {user.student.verified && <MessagesLink onNavigate={onNavigate} />}
        <NotificationBell onNavigate={onNavigate} />
        <Link
          href={ROUTES.me}
          onClick={onNavigate}
          className="flex items-center gap-1.5 text-sm text-body hover:text-ink"
        >
          <UserAvatar name={user.name} url={user.avatarUrl} className="size-7 text-xs" />
          Hi, {user.name.split(' ')[0]}
          {user.student.verified && (
            <span title="Verified Student" className="text-success-700">
              <Icon name="graduation" className="size-4" />
            </span>
          )}
        </Link>
        {isStaff(user) && (
          <Link
            href={ROUTES.admin}
            onClick={onNavigate}
            className="inline-flex h-9 items-center justify-center rounded-full bg-primary-800 px-4 text-sm font-semibold text-white transition-colors hover:bg-primary-900"
          >
            Admin
          </Link>
        )}
        {user.roles.includes('BUSINESS_OWNER') && (
          <Link
            href={ROUTES.dashboard}
            onClick={onNavigate}
            className="inline-flex h-9 items-center justify-center rounded-full bg-accent-600 px-4 text-sm font-semibold text-white transition-colors hover:bg-accent-650"
          >
            Dashboard
          </Link>
        )}
        <button
          type="button"
          onClick={() => void logout()}
          className="btn-primary !h-10 !px-4 !text-sm whitespace-nowrap"
        >
          Sign out
          <Icon name="logout" className="size-4" />
        </button>
      </div>
    );
  }
  return (
    <div className="flex items-center gap-2">
      <JoinWaitlistButton className="btn-primary !h-10 !px-5 !text-sm" onClick={onNavigate} />
      <Link
        href={ROUTES.signIn}
        onClick={onNavigate}
        className="launched-only btn-secondary !h-11 !border-line !bg-surface !px-4 !text-[0.9375rem] whitespace-nowrap shadow-sm xl:!px-5"
      >
        <Icon name="user" className="size-4.5" />
        Login
      </Link>
      <Link
        href={ROUTES.register}
        onClick={onNavigate}
        data-magnetic
        className="launched-only btn-primary !h-11 !px-4 !text-[0.9375rem] whitespace-nowrap xl:!px-5"
      >
        <Icon name="send" className="size-4.5" />
        Sign Up
      </Link>
    </div>
  );
}

/** Signed-in students get their daily dashboard first. */
function useNavItems(): NavItem[] {
  const { status, user } = useSession();
  const student =
    status === 'authenticated' &&
    user !== null &&
    !user.roles.includes('BUSINESS_OWNER') &&
    !isStaff(user);
  // Their daily dashboard takes the place of Home (the logo still links home), so the bar keeps
  // five links next to the account buttons.
  return student
    ? [{ href: ROUTES.studentHome, label: 'My day', icon: 'home' }, ...NAV_ITEMS.slice(1)]
    : NAV_ITEMS;
}

/** True once the page has scrolled a little: the bar turns into frosted glass and shrinks. */
function useScrolled(offset = 8): boolean {
  const [scrolled, setScrolled] = useState(false);
  useEffect(() => {
    let frame = 0;
    const update = () => {
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(() => setScrolled(window.scrollY > offset));
    };
    update();
    window.addEventListener('scroll', update, { passive: true });
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener('scroll', update);
    };
  }, [offset]);
  return scrolled;
}

const LINK_CLASSES =
  'relative flex items-center gap-1 rounded-full px-2.5 py-2 text-[0.875rem] font-medium whitespace-nowrap xl:px-3 xl:text-[0.9375rem] text-body transition-colors duration-150 hover:text-ink aria-[current=page]:text-ink after:absolute after:inset-x-3 after:bottom-1 after:h-px after:origin-left after:scale-x-0 after:bg-current after:transition-transform after:duration-250 after:ease-brand hover:after:scale-x-100 aria-[current=page]:bg-surface aria-[current=page]:px-4 aria-[current=page]:font-semibold aria-[current=page]:text-primary-800 aria-[current=page]:shadow-[0_4px_14px_-6px_rgb(4_35_73/0.25)] aria-[current=page]:ring-1 aria-[current=page]:ring-line aria-[current=page]:after:hidden';

/**
 * The phone menu: a full-height sheet. A native modal <dialog>, so focus stays inside it and Esc
 * closes it; the page behind does not scroll (globals.css). Links rise in 40ms apart.
 */
function MobileMenu({
  items,
  pathname,
  open,
  onClose,
}: {
  items: NavItem[];
  pathname: string;
  open: boolean;
  onClose: () => void;
}) {
  const dialog = useRef<HTMLDialogElement>(null);
  useFocusLoop(dialog);

  useEffect(() => {
    const element = dialog.current;
    if (!element) return;
    if (open && !element.open) element.showModal();
    if (!open && element.open) element.close();
  }, [open]);

  // Rotating to a desktop width closes it.
  useEffect(() => {
    const wide = window.matchMedia('(min-width: 1024px)');
    const onChange = () => wide.matches && onClose();
    wide.addEventListener('change', onChange);
    return () => wide.removeEventListener('change', onChange);
  }, [onClose]);

  let index = 0;
  const step = () => ({ '--i': index++ }) as CSSProperties;

  return (
    <dialog
      ref={dialog}
      id="mobile-menu"
      aria-label="Menu"
      onClose={onClose}
      className="mobile-sheet lg:hidden"
    >
      <div className="flex h-full flex-col">
        <div className="flex h-[60px] shrink-0 items-center justify-between border-b border-border px-4 sm:px-6">
          <Link href={ROUTES.home} onClick={onClose} aria-label={`${BRAND.name} home`}>
            <Logo className="h-7" decorative />
          </Link>
          <button
            type="button"
            onClick={onClose}
            className="inline-flex size-11 items-center justify-center rounded-full text-ink hover:bg-surface-2"
          >
            <Icon name="close" label="Close menu" />
          </button>
        </div>
        <nav aria-label="Main" className="flex flex-1 flex-col overflow-y-auto px-4 py-4 sm:px-6">
          <ul className="flex flex-col">
            {items.map((item) => (
              <li key={item.href} className="sheet-item flex flex-col" style={step()}>
                <Link
                  href={item.href}
                  onClick={onClose}
                  aria-current={itemCurrent(pathname, item) ? 'page' : undefined}
                  className="rounded-lg px-2 py-3 font-display text-xl font-bold text-ink hover:bg-surface-2"
                >
                  {item.label}
                </Link>
              </li>
            ))}
          </ul>
          <div className="sheet-item mt-auto border-t border-border pt-5 pb-2" style={step()}>
            <AccountActions onNavigate={onClose} />
          </div>
        </nav>
      </div>
    </dialog>
  );
}

export function Navbar() {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  const items = useNavItems();
  const scrolled = useScrolled();
  const close = useCallback(() => setOpen(false), []);

  return (
    <>
      {/*
        Fixed, over a spacer of its full height: when it shrinks from 72px to 60px on scroll,
        nothing on the page moves (no layout shift).
      */}
      <header
        data-scrolled={scrolled || undefined}
        className={`site-header fixed inset-x-0 top-0 z-30 border-b transition-[background-color,border-color,backdrop-filter] duration-200 ease-brand ${
          scrolled
            ? 'border-border bg-surface/80 backdrop-blur-md backdrop-saturate-150'
            : 'border-transparent bg-transparent'
        }`}
      >
        <div
          className={`mx-auto flex w-full max-w-6xl items-center justify-between gap-6 px-4 transition-[height] duration-200 ease-brand sm:px-6 lg:px-8 ${
            scrolled ? 'h-[60px]' : 'h-[72px]'
          }`}
        >
          <Link
            href={ROUTES.home}
            aria-label={`${BRAND.name} home`}
            className="flex shrink-0 items-center rounded-md"
          >
            <Logo className="h-7 sm:h-8" priority decorative />
          </Link>

          <nav aria-label="Main" className="hidden items-center gap-0.5 lg:flex xl:gap-1">
            {items.map((item) => (
              <Link
                key={item.href}
                href={item.href}
                aria-current={itemCurrent(pathname, item) ? 'page' : undefined}
                className={LINK_CLASSES}
              >
                {item.icon && <Icon name={item.icon} className="size-4.5" />}
                {item.label}
              </Link>
            ))}
          </nav>

          <div className="hidden items-center gap-3 lg:flex xl:gap-5">
            <span aria-hidden="true" className="h-8 w-px bg-line" />
            <AccountActions />
          </div>

          <button
            type="button"
            onClick={() => setOpen(true)}
            aria-expanded={open}
            aria-controls="mobile-menu"
            className="inline-flex size-11 items-center justify-center rounded-full text-ink hover:bg-surface-2 lg:hidden"
          >
            <Icon name="menu" label="Open menu" />
          </button>
        </div>
      </header>
      <div aria-hidden="true" className="h-[72px] shrink-0" />
      <MobileMenu items={items} pathname={pathname} open={open} onClose={close} />
    </>
  );
}
