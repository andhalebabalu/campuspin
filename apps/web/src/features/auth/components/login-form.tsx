'use client';

import { ApiClientError } from '@platform/api-client';
import { loginRequestSchema, type RoleKey } from '@platform/contracts';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useState, type FormEvent } from 'react';
import { Button } from '@/components/ui/button';
import { FormAlert } from '@/components/ui/form-alert';
import { Input } from '@/components/ui/input';
import { ROUTES } from '@/constants/routes';
import { isStaff } from '@/features/admin/lib/access';
import { flattenZodErrors } from '@/lib/forms/errors';
import { useSession } from '@/lib/auth/session-context';

interface LoginValues {
  email: string;
  password: string;
}

const INITIAL: LoginValues = { email: '', password: '' };

/**
 * `?next=` only ever leads to a page on this site: a path, never `//other.site` or `/\other.site`
 * (both of which a browser treats as another origin), so the login page cannot be used to bounce
 * people to a phishing page.
 */
function safeNext(next: string | undefined): string | null {
  if (!next || !next.startsWith('/') || next.startsWith('//') || next.startsWith('/\\')) {
    return null;
  }
  return next;
}

/** Where to land after signing in when no `next` was given. */
function homeFor(roles: readonly RoleKey[]): string {
  if (isStaff({ roles: [...roles] })) return ROUTES.admin;
  // Students land on their dashboard (My day), as business owners land on theirs.
  return roles.includes('BUSINESS_OWNER') ? ROUTES.dashboard : ROUTES.studentHome;
}

interface FormError {
  message: string;
  requestId?: string;
  /** Where the account should sign in instead, when it used the wrong door. */
  redirect?: { href: string; label: string };
}

/**
 * `audience="staff"` is the admin sign-in: only staff accounts get through, and `next` must stay
 * inside the admin panel. The default (student and business pages) turns staff accounts away to
 * the admin sign-in, so the two doors stay separate.
 */
export function LoginForm({
  next,
  audience = 'member',
}: {
  next?: string;
  audience?: 'member' | 'staff';
}) {
  const router = useRouter();
  const { login, logout } = useSession();
  const [values, setValues] = useState(INITIAL);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [formError, setFormError] = useState<FormError | null>(null);
  const [unverifiedEmail, setUnverifiedEmail] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  async function handleSubmit(event: FormEvent) {
    event.preventDefault();
    setFormError(null);
    setUnverifiedEmail(null);

    const parsed = loginRequestSchema.safeParse(values);
    if (!parsed.success) {
      setErrors(flattenZodErrors(parsed.error));
      return;
    }
    setErrors({});
    setSubmitting(true);
    try {
      const user = await login(parsed.data);
      const staff = isStaff(user);
      if (audience === 'staff' && !staff) {
        await logout();
        setFormError({
          message: 'This is not a staff account. Students and businesses sign in on the main site.',
          redirect: { href: ROUTES.signIn, label: 'Go to student / business sign-in' },
        });
        return;
      }
      if (audience === 'member' && staff) {
        await logout();
        setFormError({
          message: 'Staff accounts sign in on the admin sign-in page.',
          redirect: { href: ROUTES.adminLogin, label: 'Go to admin sign-in' },
        });
        return;
      }
      let target = safeNext(next);
      if (audience === 'staff' && target) {
        const path = target.split(/[?#]/)[0];
        const inPanel = path === ROUTES.admin || path?.startsWith(`${ROUTES.admin}/`);
        if (!inPanel || path === ROUTES.adminLogin) target = null;
      }
      router.push(target ?? homeFor(user.roles));
    } catch (error) {
      if (error instanceof ApiClientError) {
        if (error.code === 'EMAIL_NOT_VERIFIED') {
          setUnverifiedEmail(parsed.data.email);
          setFormError({ message: error.message });
        } else if (error.fieldErrors) {
          setErrors(
            Object.fromEntries(
              Object.entries(error.fieldErrors).map(([key, messages]) => [key, messages[0] ?? '']),
            ),
          );
        } else {
          setFormError({ message: error.message, requestId: error.requestId });
        }
      } else {
        setFormError({ message: 'Something went wrong. Please try again.' });
      }
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <form onSubmit={(event) => void handleSubmit(event)} noValidate className="flex flex-col gap-5">
      {formError && (
        <FormAlert message={formError.message} requestId={formError.requestId}>
          {unverifiedEmail && (
            <Link
              href={`${ROUTES.verifyEmail}?email=${encodeURIComponent(unverifiedEmail)}`}
              className="font-medium underline"
            >
              Resend verification email
            </Link>
          )}
          {formError.redirect && (
            <Link href={formError.redirect.href} className="font-medium underline">
              {formError.redirect.label}
            </Link>
          )}
        </FormAlert>
      )}
      <Input
        label="Email"
        type="email"
        autoComplete="email"
        value={values.email}
        onChange={(event) => setValues((v) => ({ ...v, email: event.target.value }))}
        error={errors.email}
      />
      <Input
        label="Password"
        type="password"
        autoComplete="current-password"
        value={values.password}
        onChange={(event) => setValues((v) => ({ ...v, password: event.target.value }))}
        error={errors.password}
      />
      <Button type="submit" loading={submitting} fullWidth>
        Sign in
      </Button>
    </form>
  );
}
