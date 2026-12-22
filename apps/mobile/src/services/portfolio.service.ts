import {
  myPortfolioSchema,
  portfolioSlugCheckSchema,
  type SavePortfolioInput,
} from '@platform/contracts';
import { apiClient } from '@/lib/api';

/** My portfolio (students): read, check a link, save. The public page lives on the website. */
export const portfolioService = {
  mine: (signal?: AbortSignal) => apiClient.get('/me/portfolio', { schema: myPortfolioSchema, signal }),
  save: (dto: SavePortfolioInput) => apiClient.put('/me/portfolio', { body: dto, schema: myPortfolioSchema }),
  checkSlug: (slug: string, signal?: AbortSignal) =>
    apiClient.get(`/me/portfolio/slug?slug=${encodeURIComponent(slug)}`, { schema: portfolioSlugCheckSchema, signal }),
};
