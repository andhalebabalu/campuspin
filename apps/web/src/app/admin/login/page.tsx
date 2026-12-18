import type { Metadata } from 'next';
import { AdminLoginScreen } from '@/features/admin/components/admin-login';

export const metadata: Metadata = { title: 'Sign in' };

/** Staff sign-in, apart from the student and business sign-in. */
export default async function AdminLoginPage({
  searchParams,
}: {
  searchParams: Promise<{ next?: string }>;
}) {
  const { next } = await searchParams;
  return <AdminLoginScreen next={next} />;
}
