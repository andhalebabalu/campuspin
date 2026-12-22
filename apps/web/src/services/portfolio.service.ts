import {
  myPortfolioSchema,
  portfolioSlugCheckSchema,
  publicPortfolioSchema,
  reportReceiptSchema,
  type CommunityReportRequest,
  type SavePortfolioInput,
} from '@platform/contracts';
import { apiClient } from '@/lib/api/client';

const enc = encodeURIComponent;

/** Student portfolios: my own (editor, needs a session) and published ones (anyone). */
export const portfolioService = {
  mine: (signal?: AbortSignal) =>
    apiClient.get('/me/portfolio', {
      schema: myPortfolioSchema,
      signal,
      init: { cache: 'no-store' },
    }),

  save: (dto: SavePortfolioInput) =>
    apiClient.put('/me/portfolio', { body: dto, schema: myPortfolioSchema }),

  checkSlug: (slug: string, signal?: AbortSignal) =>
    apiClient.get(`/me/portfolio/slug?slug=${enc(slug)}`, {
      schema: portfolioSlugCheckSchema,
      signal,
      init: { cache: 'no-store' },
    }),

  /** Server-rendered at /p/<slug>; a saved change shows within a minute. */
  get: (slug: string, signal?: AbortSignal) =>
    apiClient.get(`/portfolios/${enc(slug)}`, {
      schema: publicPortfolioSchema,
      signal,
      init: { next: { revalidate: 60, tags: [`portfolio:${slug}`] } },
    }),

  report: (slug: string, dto: CommunityReportRequest) =>
    apiClient.post(`/portfolios/${enc(slug)}/report`, { body: dto, schema: reportReceiptSchema }),
};
