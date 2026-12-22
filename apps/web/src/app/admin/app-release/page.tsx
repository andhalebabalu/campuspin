import type { Metadata } from 'next';
import { AppReleaseScreen } from '@/features/admin/components/app-release-screen';

export const metadata: Metadata = { title: 'Mobile app' };

export default function AdminAppReleasePage() {
  return <AppReleaseScreen />;
}
