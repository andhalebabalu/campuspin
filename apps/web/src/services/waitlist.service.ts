import {
  adminWaitlistSchema,
  joinWaitlistResponseSchema,
  type JoinWaitlistRequest,
} from '@platform/contracts';
import { apiClient } from '@/lib/api/client';

/** The launch waitlist ("Get notified"). */
export const waitlistService = {
  join: (dto: JoinWaitlistRequest) =>
    apiClient.post('/waitlist', { body: dto, schema: joinWaitlistResponseSchema }),
  /** Super admin: totals and the newest entries. */
  adminView: (signal?: AbortSignal) =>
    apiClient.get('/admin/waitlist', {
      schema: adminWaitlistSchema,
      signal,
      init: { cache: 'no-store' },
    }),
};
