import {
  appReleaseSchema,
  joinWaitlistResponseSchema,
  siteStatusSchema,
  type JoinWaitlistRequest,
} from '@platform/contracts';
import { apiClient } from '@/lib/api';

/** What the app asks before it shows anything: is CampusPin open, and is this version current. */
export const appGateService = {
  /** No `ip`: the API uses this phone's own public address, so the admin's allowed list applies. */
  siteStatus: (signal?: AbortSignal) =>
    apiClient.get('/site/status', { schema: siteStatusSchema, signal }),
  release: (signal?: AbortSignal) =>
    apiClient.get('/app/release', { schema: appReleaseSchema, signal }),
  joinWaitlist: (dto: JoinWaitlistRequest) =>
    apiClient.post('/waitlist', { body: dto, schema: joinWaitlistResponseSchema }),
};
