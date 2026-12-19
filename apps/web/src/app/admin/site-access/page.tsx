import type { Metadata } from 'next';
import { SiteAccessScreen } from '@/features/admin/components/site-access-screen';

export const metadata: Metadata = { title: 'Site access' };

export default function AdminSiteAccessPage() {
  return <SiteAccessScreen />;
}
