'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useEffect, useState } from 'react';
import { Button } from '@/components/ui/button';
import { Icon } from '@/components/ui/icon';
import { Logo } from '@/components/ui/logo';
import { ROUTES } from '@/constants/routes';
import { isStaff } from '@/features/admin/lib/access';
import { useSession } from '@/lib/auth/session-context';
import { MessagesLink } from './messages-link';
import { NotificationBell } from './notification-bell';
import { UserAvatar } from '@/components/ui/user-avatar';
import { ScrollProgress } from '@/components/motion/scroll-progress';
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
  /** A dropdown: the item still links to its own page, the menu adds shortcuts. */
  menu?: MenuItem[];
}

/** One set of links on every page: each a page of its own. */
const NAV_ITEMS: NavItem[] = [
  { href: ROUTES.home, label: 'Home' },
  { href: ROUTES.search, label: 'Discover' },
  { href: ROUTES.colleges, label: 'Colleges' },
  { href: ROUTES.features, label: 'Features' },
  {
    href: ROUTES.forStudents,
    label: 'Students',
    menu: [
      {
        href: ROUTES.forStudents,
        label: 'For students',
        hint: 'Everything CampusPin does for you',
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
    label: 'Businesses',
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
        <Button variant="ghost" size="sm" onClick={() => void logout()}>
          Sign out
        </Button>
      </div>
    );
  }
  return (
    <div className="flex items-center gap-2">
      <JoinWaitlistButton className="btn-primary !h-10 !px-5 !text-sm" onClick={onNavigate} />
      <Link
        href={ROUTES.signIn}
        onClick={onNavigate}
        className="launched-only inline-flex h-10 items-center justify-center rounded-full border border-line bg-surface px-5 text-sm font-semibold text-primary-800 shadow-xs transition-colors hover:bg-subtle"
      >
        Log in
      </Link>
      <Link
        href={ROUTES.register}
        onClick={onNavigate}
        className="launched-only inline-flex h-10 items-center justify-center gap-1.5 rounded-full bg-accent-600 px-5 text-sm font-semibold text-white shadow-md shadow-accent-600/25 transition-colors hover:bg-accent-650"
      >
        <Icon name="bell" className="size-4" />
        Get started
      </Link>
    </div>
  );
}

/** Signed-in students also get their daily dashboard first. */
function useNavItems(): NavItem[] {
  const { status, user } = useSession();
  const student =
    status === 'authenticated' &&
    user !== null &&
    !user.roles.includes('BUSINESS_OWNER') &&
    !isStaff(user);
  return student
    ? [{ href: ROUTES.studentHome, label: 'My day' }, ...NAV_ITEMS.slice(1)]
    : NAV_ITEMS;
}

/** True once the page has scrolled a little: the bar turns into frosted glass with a shadow. */
function useScrolled(offset = 8): boolean {
  const [scrolled, setScrolled] = useState(false);
  useEffect(() => {
    const update = () => setScrolled(window.scrollY > offset);
    update();
    window.addEventListener('scroll', update, { passive: true });
    return () => window.removeEventListener('scroll', update);
  }, [offset]);
  return scrolled;
}

const LINK_CLASSES =
  'relative flex items-center gap-1 py-1 text-sm font-medium text-body transition-colors after:absolute after:inset-x-0 after:-bottom-[1.45rem] after:h-0.5 after:origin-left after:scale-x-0 after:rounded-full after:bg-accent-600 after:transition-transform after:duration-300 hover:text-primary-800 hover:after:scale-x-100 aria-[current=page]:font-semibold aria-[current=page]:text-primary-800 aria-[current=page]:after:scale-x-100';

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
          className="size-3.5 transition-transform duration-300 group-focus-within/menu:rotate-180 group-hover/menu:rotate-180"
        />
      </Link>
      {/* The top padding is a bridge that keeps the menu open while the mouse crosses the gap. */}
      <div className="invisible absolute top-full left-1/2 z-40 w-80 -translate-x-1/2 translate-y-2 pt-5 opacity-0 transition-all duration-300 ease-out group-focus-within/menu:visible group-focus-within/menu:translate-y-0 group-focus-within/menu:opacity-100 group-hover/menu:visible group-hover/menu:translate-y-0 group-hover/menu:opacity-100">
        <ul className="flex flex-col gap-0.5 rounded-2xl border border-line bg-surface p-2 shadow-[0_24px_60px_-20px_rgb(4_35_73/0.35)]">
          {menu.map((entry) => (
            <li key={entry.href + entry.label}>
              <Link
                href={entry.href}
                className="group/item flex items-center gap-3 rounded-xl px-3 py-2.5 transition-colors hover:bg-primary-50"
              >
                <span className="flex size-9 shrink-0 items-center justify-center rounded-lg bg-primary-50 text-primary-600 transition-all duration-300 group-hover/item:scale-110 group-hover/item:bg-primary-600 group-hover/item:text-white">
                  <Icon name={entry.icon} className="size-4" />
                </span>
                <span className="flex flex-col leading-tight">
                  <span className="text-sm font-semibold text-primary-800">{entry.label}</span>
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

export function Navbar() {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  const items = useNavItems();
  const scrolled = useScrolled();

  return (
    <header
      className={`sticky top-0 z-30 border-b transition-[background-color,border-color,box-shadow] duration-300 ${
        scrolled || open
          ? 'border-line bg-surface/95 shadow-[0_8px_30px_-12px_rgb(11_18_32/0.18)]'
          : 'border-transparent bg-surface/80'
      }`}
    >
      <div className="mx-auto flex h-[4.5rem] w-full max-w-6xl items-center justify-between gap-6 px-4 sm:px-6 lg:px-8">
        <Link
          href={ROUTES.home}
          className="flex shrink-0 items-center transition-transform duration-300 hover:scale-[1.03]"
        >
          <Logo className="h-7 sm:h-8" priority />
        </Link>

        <nav aria-label="Main" className="hidden items-center gap-6 xl:flex">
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
                {item.label}
              </Link>
            ),
          )}
        </nav>

        <div className="hidden xl:block">
          <AccountActions />
        </div>

        <button
          type="button"
          onClick={() => setOpen((value) => !value)}
          aria-expanded={open}
          aria-controls="mobile-menu"
          className="inline-flex size-10 items-center justify-center rounded-md text-ink hover:bg-subtle xl:hidden"
        >
          <Icon name={open ? 'close' : 'menu'} label={open ? 'Close menu' : 'Open menu'} />
        </button>
      </div>

      <ScrollProgress />

      {open && (
        <div
          id="mobile-menu"
          className="max-h-[calc(100dvh-4.5rem)] animate-fade-down overflow-y-auto border-t border-line bg-surface xl:hidden"
        >
          <nav aria-label="Main" className="mx-auto flex max-w-6xl flex-col px-4 py-3 sm:px-6">
            {items.map((item) => (
              <div key={item.href} className="flex flex-col">
                <Link
                  href={item.href}
                  onClick={() => setOpen(false)}
                  aria-current={isCurrent(pathname, item.href) ? 'page' : undefined}
                  className="rounded-md px-2 py-3 text-base font-medium text-ink hover:bg-subtle aria-[current=page]:font-bold aria-[current=page]:text-primary-800"
                >
                  {item.label}
                </Link>
                {item.menu && (
                  <div className="mb-2 grid grid-cols-2 gap-1 pl-2">
                    {item.menu.slice(1).map((entry) => (
                      <Link
                        key={entry.href + entry.label}
                        href={entry.href}
                        onClick={() => setOpen(false)}
                        className="flex items-center gap-2 rounded-md px-2 py-2 text-sm text-body hover:bg-subtle"
                      >
                        <Icon name={entry.icon} className="size-4 text-primary-600" />
                        {entry.label}
                      </Link>
                    ))}
                  </div>
                )}
              </div>
            ))}
            <div className="mt-2 border-t border-line px-2 pt-4 pb-2">
              <AccountActions onNavigate={() => setOpen(false)} />
            </div>
          </nav>
        </div>
      )}
    </header>
  );
}
