'use client';

import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { useSyncExternalStore, type ReactNode } from 'react';
import { MessagesLink } from '@/components/layout/messages-link';
import { NotificationBell } from '@/components/layout/notification-bell';
import { AppShell, type ShellGroup } from '@/components/layout/app-shell';
import { Skeleton } from '@/components/shared/skeleton';
import { Icon } from '@/components/ui/icon';
import { UserAvatar } from '@/components/ui/user-avatar';
import { ROUTES } from '@/constants/routes';
import { isStaff } from '@/features/admin/lib/access';
import { useSession } from '@/lib/auth/session-context';
import { tokenStore } from '@/lib/auth/token-store';

/**
 * The pages a signed-in student uses day to day. On these, a student gets the dashboard frame
 * (sidebar and top bar) instead of the website's navbar and footer. Guests, business owners and
 * staff keep the website on the same addresses; the marketing pages (home, about…) always stay
 * the website.
 */
const STUDENT_PREFIXES = [
  ROUTES.studentHome,
  ROUTES.search,
  ROUTES.colleges,
  '/places',
  ROUTES.todaysMenus,
  ROUTES.offers,
  '/services',
  ROUTES.orders,
  '/invoices',
  '/requests',
  ROUTES.saved,
  '/q',
  ROUTES.community,
  ROUTES.feed,
  '/members',
  ROUTES.marketplace,
  ROUTES.messages,
  ROUTES.me,
];

function isStudentPath(pathname: string | null): boolean {
  return STUDENT_PREFIXES.some(
    (prefix) => pathname === prefix || pathname?.startsWith(`${prefix}/`),
  );
}

// Whether a session is stored, read before the session itself is restored: lets a reload of a
// dashboard page show the frame straight away instead of the website for a moment. False on the
// server and during hydration, so both renders agree.
const hasStoredSession = () => tokenStore.getStoredRefreshToken() !== null;

/** True when the current page should show the student dashboard frame. */
export function useStudentWorkspace(): boolean {
  const pathname = usePathname();
  const { status, user } = useSession();
  const stored = useSyncExternalStore(tokenStore.subscribe, hasStoredSession, () => false);
  if (!isStudentPath(pathname)) return false;
  if (status === 'loading') return stored;
  return (
    status === 'authenticated' &&
    user !== null &&
    !user.roles.includes('BUSINESS_OWNER') &&
    !isStaff(user)
  );
}

function groupsFor(verified: boolean): ShellGroup[] {
  return [
    {
      label: null,
      items: [
        { href: ROUTES.studentHome, label: 'My day', icon: 'home', exact: true },
        { href: ROUTES.search, label: 'Explore places', icon: 'search' },
        { href: ROUTES.colleges, label: 'Colleges', icon: 'graduation' },
      ],
    },
    {
      label: 'Daily',
      items: [
        { href: ROUTES.todaysMenus, label: 'Today’s menus', icon: 'utensils' },
        { href: ROUTES.offers, label: 'Student offers', icon: 'tag' },
        { href: ROUTES.orders, label: 'My orders', icon: 'receipt' },
        { href: ROUTES.saved, label: 'Saved places', icon: 'bookmark' },
      ],
    },
    {
      label: 'Campus',
      items: [
        { href: ROUTES.community, label: 'Community', icon: 'users' },
        { href: ROUTES.feed, label: 'Feed', icon: 'chats' },
        { href: ROUTES.marketplace, label: 'Buy & sell', icon: 'store' },
        ...(verified ? [{ href: ROUTES.messages, label: 'Messages', icon: 'chat' as const }] : []),
      ],
    },
    {
      label: 'Account',
      items: [
        { href: ROUTES.me, label: 'Profile', icon: 'user', exact: true },
        { href: ROUTES.mePortfolio, label: 'Portfolio', icon: 'file' },
        { href: ROUTES.meVerification, label: 'Verification', icon: 'shield' },
        { href: ROUTES.meNotifications, label: 'Notifications', icon: 'bell' },
        { href: ROUTES.meSettings, label: 'Settings', icon: 'settings' },
      ],
    },
  ];
}

function Account({ collapsed }: { collapsed: boolean }) {
  const { user, logout } = useSession();
  const router = useRouter();
  if (!user) return <Skeleton className="h-10 w-full" />;
  const signOut = async () => {
    await logout();
    router.push(ROUTES.home);
  };
  return (
    <div className={`flex items-center gap-3 ${collapsed ? 'flex-col' : ''}`}>
      <Link href={ROUTES.me} title="Your profile" className="shrink-0">
        <UserAvatar name={user.name} url={user.avatarUrl} />
      </Link>
      {!collapsed && (
        <span className="min-w-0 flex-1">
          <span className="block truncate text-sm font-semibold text-ink">{user.name}</span>
          <span className="block truncate text-xs text-muted">{user.email}</span>
        </span>
      )}
      <button
        type="button"
        onClick={() => void signOut()}
        aria-label="Sign out"
        title="Sign out"
        className="rounded-lg p-2 text-muted hover:bg-subtle hover:text-danger-700"
      >
        <Icon name="logout" className="size-[18px]" />
      </button>
    </div>
  );
}

function TopBar() {
  const { user } = useSession();
  if (!user) return <Skeleton className="h-5 w-48" />;
  return (
    <>
      <span className="min-w-0 truncate text-sm font-semibold text-ink sm:text-base">
        Hi, {user.name.split(' ')[0]}
      </span>
      {user.student.verified ? (
        <span className="hidden shrink-0 items-center gap-1.5 rounded-full bg-success-50 px-2.5 py-1 text-xs font-semibold text-success-700 sm:inline-flex">
          <Icon name="graduation" className="size-3.5" />
          Verified student
        </span>
      ) : (
        <Link
          href={ROUTES.meVerification}
          className="hidden shrink-0 items-center gap-1.5 rounded-full bg-amber-50 px-2.5 py-1 text-xs font-semibold text-amber-600 hover:underline sm:inline-flex"
        >
          <Icon name="shield" className="size-3.5" />
          Get verified
        </Link>
      )}
      <span className="flex-1" />
      <Link
        href={ROUTES.search}
        className="hidden h-9 items-center gap-2 rounded-lg border border-line px-3 text-sm font-medium text-ink hover:bg-subtle md:inline-flex"
      >
        <Icon name="search" className="size-4" /> Find a place
      </Link>
      {user.student.verified && <MessagesLink />}
      <NotificationBell />
      <Link
        href={ROUTES.home}
        title="CampusPin website"
        className="hidden h-9 items-center gap-2 rounded-lg px-2.5 text-sm font-medium text-body hover:bg-subtle hover:text-ink sm:inline-flex"
      >
        <Icon name="globe" className="size-4" />
        <span className="hidden lg:inline">Website</span>
      </Link>
    </>
  );
}

/**
 * Wraps every page: on a student's own pages (see `STUDENT_PREFIXES`) it puts the page in the
 * dashboard frame, the same sidebar and top bar the business dashboard uses; elsewhere it adds
 * nothing. The pages keep their own sign-in prompts and widths.
 */
export function StudentWorkspace({ children }: { children: ReactNode }) {
  const active = useStudentWorkspace();
  const { user } = useSession();
  if (!active) return <>{children}</>;
  return (
    <AppShell
      title="Student"
      homeHref={ROUTES.studentHome}
      groups={groupsFor(user?.student.verified ?? false)}
      topBar={<TopBar />}
      account={(collapsed) => <Account collapsed={collapsed} />}
      bare
    >
      {children}
    </AppShell>
  );
}
