import type { Metadata } from 'next';
import { QuickPrintSection } from '@/features/business-dashboard/sections/panels';

export const metadata: Metadata = { title: 'Quick Print' };

export default function Page() {
  return <QuickPrintSection />;
}
