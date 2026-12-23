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

interface MenuItem {
  href: string;
  label: string;
  hint: string;
  icon: IconName;
}

interface NavItem {
  href: string;
  label: string;
  /** Shown before the label (Home). */
  icon?: IconName;
  /** A dropdown: the item still links to its own page, the menu adds shortcuts. */
  menu?: MenuItem[];
}

/**
 * One set of links on every page: Home, Explore, For Students, For Business, About. Each top item
 * is a page of its own; the menu under it adds shortcuts.
 */
const NAV_ITEMS: NavItem[] = [
  { href: ROUTES.home, label: 'Home', icon: 'home' },
  {
    href: ROUTES.search,
    label: 'Explore',
    menu: [
      {
        href: ROUTES.search,
        label: 'Discover places',
        hint: 'Messes, rooms, xerox and more',
        icon: 'search',
      },
      {
        href: ROUTES.colleges,
        label: 'Colleges',
        hint: 'Find yours and what is around it',
        icon: 'graduation',
      },
      {
        href: ROUTES.todaysMenus,
        label: 'Today’s menus',
        hint: 'What every mess is serving',
        icon: 'utensils',
      },
      {
        href: ROUTES.offers,
        label: 'Student offers',
        hint: 'Deals at places near you',
        icon: 'receipt',
      },
      {
        href: ROUTES.features,
        label: 'All features',
        hint: 'Everything CampusPin does',
        icon: 'layers',
      },
    ],
  },
  {
    href: ROUTES.forStudents,
    label: 'For Students',
    menu: [
      {
        href: ROUTES.forStudents,
        label: 'For students',
        hint: 'What CampusPin does for you',
        icon: 'graduation',
      },
      {
        href: ROUTES.community,
        label: 'Community',
        hint: 'Your college’s group chats',
        icon: 'chats',
      },
      {
        href: ROUTES.marketplace,
        label: 'Marketplace',
        hint: 'Buy & sell with students',
        icon: 'tag',
      },
      {
        href: ROUTES.suggestPlace,
        label: 'Suggest a place',
        hint: 'Add what is missing',
        icon: 'plus',
      },
      {
        href: ROUTES.download,
        label: 'Android app',
        hint: 'Download the free app',
        icon: 'download',
      },
    ],
  },
  {
    href: ROUTES.forBusinesses,
    label: 'For Business',
    menu: [
      {
        href: ROUTES.forBusinesses,
        label: 'For businesses',
        hint: 'Reach students near you',
        icon: 'store',
      },
      {
        href: ROUTES.registerBusiness,
        label: 'List your business',
        hint: 'Free to start',
        icon: 'plus',
      },
      {
        href: ROUTES.businessLogin,
        label: 'Business login',
        hint: 'Open your dashboard',
        icon: 'panel',
      },
    ],
  },
  { href: ROUTES.about, label: 'About' },
];

const isCurrent = (pathname: string, href: string) =>
  pathname === href || (href !== ROUTES.home && pathname.startsWith(`${href}/`));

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

/** A top-level link with a hover/focus dropdown of shortcuts. */
function MenuLink({ item, menu, pathname }: { item: NavItem; menu: MenuItem[]; pathname: string }) {
  const current = menu.some((entry) => isCurrent(pathname, entry.href));
  return (
    <div className="group/menu relative">
      <Link
        href={item.href}
        aria-current={current ? 'page' : undefined}
        aria-haspopup="true"
        className={LINK_CLASSES}
      >
        {item.label}
        <Icon
          name="chevronDown"
          className="size-3.5 transition-transform duration-250 group-focus-within/menu:rotate-180 group-hover/menu:rotate-180"
        />
      </Link>
      {/* The top padding is a bridge that keeps the menu open while the mouse crosses the gap. */}
      <div className="invisible absolute top-full left-1/2 z-40 w-80 -translate-x-1/2 translate-y-1 pt-3 opacity-0 transition-all duration-250 ease-brand group-focus-within/menu:visible group-focus-within/menu:translate-y-0 group-focus-within/menu:opacity-100 group-hover/menu:visible group-hover/menu:translate-y-0 group-hover/menu:opacity-100">
        <ul className="flex flex-col gap-0.5 rounded-xl border border-border bg-surface p-2 shadow-lg">
          {menu.map((entry) => (
            <li key={entry.href + entry.label}>
              <Link
                href={entry.href}
                className="flex items-center gap-3 rounded-lg px-3 py-2.5 transition-colors duration-150 hover:bg-surface-2"
              >
                <span className="flex size-9 shrink-0 items-center justify-center rounded-lg bg-brand-tint text-ink">
                  <Icon name={entry.icon} className="size-4" />
                </span>
                <span className="flex flex-col leading-tight">
                  <span className="text-sm font-semibold text-ink">{entry.label}</span>
                  <span className="text-xs text-muted">{entry.hint}</span>
                </span>
              </Link>
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}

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
                  aria-current={isCurrent(pathname, item.href) ? 'page' : undefined}
                  className="rounded-lg px-2 py-3 font-display text-xl font-bold text-ink hover:bg-surface-2"
                >
                  {item.label}
                </Link>
                {item.menu && (
                  <ul className="mb-3 grid grid-cols-2 gap-1 pl-2">
                    {item.menu.slice(1).map((entry) => (
                      <li key={entry.href + entry.label}>
                        <Link
                          href={entry.href}
                          onClick={onClose}
                          className="flex items-center gap-2 rounded-lg px-2 py-2.5 text-[0.9375rem] text-body hover:bg-surface-2"
                        >
                          <Icon name={entry.icon} className="size-4 text-ink" />
                          {entry.label}
                        </Link>
                      </li>
                    ))}
                  </ul>
                )}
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
            {items.map((item) =>
              item.menu ? (
                <MenuLink key={item.href} item={item} menu={item.menu} pathname={pathname} />
              ) : (
                <Link
                  key={item.href}
                  href={item.href}
                  aria-current={isCurrent(pathname, item.href) ? 'page' : undefined}
                  className={LINK_CLASSES}
                >
                  {item.icon && <Icon name={item.icon} className="size-4.5" />}
                  {item.label}
                </Link>
              ),
            )}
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
