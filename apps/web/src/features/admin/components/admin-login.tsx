'use client';

import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useEffect, type ReactNode } from 'react';
import { Skeleton } from '@/components/shared/skeleton';
import { Icon } from '@/components/ui/icon';
import { ROUTES } from '@/constants/routes';
import { LoginForm } from '@/features/auth/components/login-form';
import { useSession } from '@/lib/auth/session-context';
import { isStaff } from '../lib/access';

/** The admin panel's own frame for sign-in and "no access": dark, apart from the public site. */
export function AdminAuthFrame({ children }: { children: ReactNode }) {
  return (
    <main className="flex min-h-dvh flex-col items-center justify-center gap-6 bg-ink px-4 py-16">
      <div className="flex items-center gap-2 font-bold text-white">
        {/* eslint-disable-next-line @next/next/no-img-element -- the app icon, a static file. */}
        <img src="/icon.png" alt="" className="size-8 rounded-lg" /> CampusPin Admin
      </div>
      <div className="w-full max-w-md rounded-2xl border border-line bg-surface p-6 shadow-xl sm:p-8">
        {children}
      </div>
      <Link href={ROUTES.home} className="text-sm text-white/60 hover:text-white">
        ← Back to CampusPin
      </Link>
    </main>
  );
}

/** Where to go once a staff member is signed in: `next` if it stays in the panel. */
function panelTarget(next: string | undefined): string {
  if (!next || next.startsWith('//') || next.startsWith('/\\')) return ROUTES.admin;
  const path = next.split(/[?#]/)[0];
  const inPanel = path === ROUTES.admin || path?.startsWith(`${ROUTES.admin}/`);
  return inPanel && path !== ROUTES.adminLogin ? next : ROUTES.admin;
}

/**
 * `/admin/login`: the staff sign-in (super admin, admin, moderator), separate from the student
 * and business sign-in. A staff member who is already signed in goes straight to the panel.
 */
export function AdminLoginScreen({ next }: { next?: string }) {
  const { status, user, logout } = useSession();
  const router = useRouter();
  const staff = isStaff(user);

  useEffect(() => {
    if (status === 'authenticated' && staff) router.replace(panelTarget(next));
  }, [status, staff, next, router]);

  if (status === 'loading' || (status === 'authenticated' && staff)) {
    return (
      <AdminAuthFrame>
        <Skeleton className="h-72 w-full" />
      </AdminAuthFrame>
    );
  }

  return (
    <AdminAuthFrame>
      <div className="mb-6 flex flex-col gap-2">
        <span className="inline-flex w-fit items-center gap-1.5 rounded-full bg-primary-50 px-3 py-1 text-xs font-semibold text-primary-700">
          <Icon name="shield" className="size-3.5" /> Staff only
        </span>
        <h1 className="text-2xl font-bold text-ink">Admin sign-in</h1>
        <p className="text-sm text-body">
          For the CampusPin team: super admins, admins and moderators.
        </p>
      </div>
      {status === 'authenticated' && user ? (
        <div className="flex flex-col gap-4">
          <p className="text-sm text-body">
            You are signed in as <span className="font-semibold text-ink">{user.email}</span>, which
            is not a staff account.
          </p>
          <button
            type="button"
            onClick={() => void logout()}
            className="inline-flex h-11 items-center justify-center rounded-md bg-action px-5 text-sm font-medium text-white hover:bg-action-hover"
          >
            Sign out and use a staff account
          </button>
        </div>
      ) : (
        <div className="flex flex-col gap-5">
          <LoginForm audience="staff" next={next} />
          <Link
            href={ROUTES.forgotPassword}
            className="text-sm font-medium text-action hover:text-action-hover"
          >
            Forgot your password?
          </Link>
        </div>
      )}
    </AdminAuthFrame>
  );
}
