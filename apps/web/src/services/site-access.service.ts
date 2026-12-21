import {
  adminSiteAccessRequestSchema,
  adminSiteAccessSchema,
  siteAccessIpSchema,
  siteAccessRequestReceiptSchema,
  type ApproveSiteAccessRequest,
  type CreateSiteAccessIp,
  type CreateSiteAccessRequest,
  type RejectSiteAccessRequest,
  type SiteAccessRequestStatus,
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
  /** Super admin: "Request early access" from the closed page, newest first. */
  requests: (status?: SiteAccessRequestStatus, signal?: AbortSignal) =>
    apiClient.get('/admin/site-access/requests', {
      query: { status },
      schema: z.array(adminSiteAccessRequestSchema),
      signal,
      init: { cache: 'no-store' },
    }),
  approveRequest: (requestId: string, dto: ApproveSiteAccessRequest = {}) =>
    apiClient.post(`/admin/site-access/requests/${id(requestId)}/approve`, {
      body: dto,
      schema: adminSiteAccessRequestSchema,
    }),
  rejectRequest: (requestId: string, dto: RejectSiteAccessRequest = {}) =>
    apiClient.post(`/admin/site-access/requests/${id(requestId)}/reject`, {
      body: dto,
      schema: adminSiteAccessRequestSchema,
    }),
  /** Public (the closed page): ask staff to let this address in. */
  requestAccess: (dto: CreateSiteAccessRequest) =>
    apiClient.post('/site/access-requests', { body: dto, schema: siteAccessRequestReceiptSchema }),
  /** Public: the state of the request this browser sent (found by its id only). */
  accessRequest: (requestId: string, signal?: AbortSignal) =>
    apiClient.get(`/site/access-requests/${id(requestId)}`, {
      schema: siteAccessRequestReceiptSchema,
      signal,
      init: { cache: 'no-store' },
    }),
  /** This browser's address as the website's gate sees it (not the API: they can differ). */
  async myIp(signal?: AbortSignal): Promise<string | null> {
    // eslint-disable-next-line no-restricted-globals -- a route of this website (app/site-ip), not the API.
    const response = await fetch('/site-ip', { cache: 'no-store', signal });
    if (!response.ok) return null;
    const body = (await response.json()) as { ip?: unknown };
    return typeof body.ip === 'string' ? body.ip : null;
  },
};
