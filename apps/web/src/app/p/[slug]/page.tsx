import { ApiClientError } from '@platform/api-client';
import { portfolioSlugSchema, type PublicPortfolio } from '@platform/contracts';
import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { cache } from 'react';
import { ROUTES } from '@/constants/routes';
import { absoluteUrl } from '@/features/business-page/lib/seo';
import { PortfolioView } from '@/features/portfolio/components/portfolio-view';
import { portfolioService } from '@/services/portfolio.service';

interface PageParams {
  slug: string;
}

/** One fetch per request for both the metadata and the page; anything not published is a 404. */
const loadPortfolio = cache(async (raw: string): Promise<PublicPortfolio | null> => {
  const slug = portfolioSlugSchema.safeParse(raw);
  if (!slug.success) return null;
  try {
    return (await portfolioService.get(slug.data)).data;
  } catch (error) {
    if (error instanceof ApiClientError && error.status === 404) return null;
    throw error;
  }
});

function describe(p: PublicPortfolio): string {
  const parts = [p.headline, p.verifiedCollege?.name, p.skills.slice(0, 5).join(', ')].filter(
    Boolean,
  );
  const text = parts.join(' · ') || `${p.name}'s portfolio`;
  return text.length > 160 ? `${text.slice(0, 157)}…` : text;
}

export async function generateMetadata({
  params,
}: {
  params: Promise<PageParams>;
}): Promise<Metadata> {
  const { slug } = await params;
  const portfolio = await loadPortfolio(slug);
  if (!portfolio) notFound();
  const url = absoluteUrl(ROUTES.portfolio(portfolio.slug));
  const title = `${portfolio.name} · Portfolio`;
  const description = describe(portfolio);
  return {
    title,
    description,
    alternates: { canonical: url },
    openGraph: {
      type: 'profile',
      url,
      title,
      description,
      ...(portfolio.avatarUrl
        ? { images: [{ url: portfolio.avatarUrl, alt: portfolio.name }] }
        : {}),
    },
    twitter: { card: portfolio.avatarUrl ? 'summary' : 'summary_large_image', title, description },
  };
}

/** A student's portfolio, as they shared it. */
export default async function PortfolioPage({ params }: { params: Promise<PageParams> }) {
  const { slug } = await params;
  const portfolio = await loadPortfolio(slug);
  if (!portfolio) notFound();
  const url = absoluteUrl(ROUTES.portfolio(portfolio.slug));
  const person = {
    '@context': 'https://schema.org',
    '@type': 'Person',
    name: portfolio.name,
    url,
    ...(portfolio.headline ? { jobTitle: portfolio.headline } : {}),
    ...(portfolio.avatarUrl ? { image: portfolio.avatarUrl } : {}),
    ...(portfolio.verifiedCollege
      ? { affiliation: { '@type': 'CollegeOrUniversity', name: portfolio.verifiedCollege.name } }
      : {}),
    ...(portfolio.skills.length > 0 ? { knowsAbout: portfolio.skills } : {}),
    ...(portfolio.links.length > 0 ? { sameAs: portfolio.links.map((link) => link.url) } : {}),
  };
  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(person).replace(/</g, '\\u003c') }}
      />
      <PortfolioView portfolio={portfolio} />
    </>
  );
}
