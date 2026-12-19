import {
  adminSiteAccessSchema,
  siteAccessIpSchema,
  type CreateSiteAccessIp,
  type UpdateSiteAccessSettings,
} from '@platform/contracts';
import { z } from 'zod';
import { apiClient } from '@/lib/api/client';

const id = (value: string) => encodeURIComponent(value);

/** Super admin: live / launching / maintenance, and the IPs that see the platform meanwhile. */
export const siteAccessService = {
  view: (signal?: AbortSignal) =>
    apiClient.get('/admin/site-access', {
      schema: adminSiteAccessSchema,
      signal,
      init: { cache: 'no-store' },
    }),
  update: (dto: UpdateSiteAccessSettings) =>
    apiClient.patch('/admin/site-access', { body: dto, schema: adminSiteAccessSchema }),
  addIp: (dto: CreateSiteAccessIp) =>
    apiClient.post('/admin/site-access/ips', { body: dto, schema: siteAccessIpSchema }),
  removeIp: (ipId: string) =>
    apiClient.delete(`/admin/site-access/ips/${id(ipId)}`, { schema: z.null() }),
  /** This browser's address as the website's gate sees it (not the API: they can differ). */
  async myIp(signal?: AbortSignal): Promise<string | null> {
    // eslint-disable-next-line no-restricted-globals -- a route of this website (app/site-ip), not the API.
    const response = await fetch('/site-ip', { cache: 'no-store', signal });
    if (!response.ok) return null;
    const body = (await response.json()) as { ip?: unknown };
    return typeof body.ip === 'string' ? body.ip : null;
  },
};
