import { appReleaseSchema, type UpdateAppRelease } from '@platform/contracts';
import { apiClient } from '@/lib/api/client';

/** Super admin: the newest Android app and the oldest one that still works. */
export const appReleaseService = {
  view: (signal?: AbortSignal) =>
    apiClient.get('/admin/app-release', {
      schema: appReleaseSchema,
      signal,
      init: { cache: 'no-store' },
    }),
  update: (dto: UpdateAppRelease) =>
    apiClient.patch('/admin/app-release', { body: dto, schema: appReleaseSchema }),
};
