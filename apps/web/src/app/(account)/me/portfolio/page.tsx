import type { Metadata } from 'next';
import { PortfolioEditor } from '@/features/portfolio/components/portfolio-editor';

export const metadata: Metadata = { title: 'My portfolio', robots: { index: false } };

export default function MyPortfolioPage() {
  return <PortfolioEditor />;
}
