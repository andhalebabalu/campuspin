import { defineCloudflareConfig } from '@opennextjs/cloudflare';

// OpenNext adapter settings for Cloudflare Workers. No incremental cache is configured, so `fetch`
// revalidation data is not persisted between requests: pages always read fresh data from the API.
// To cache ISR/fetch results later, add an R2 or KV incremental cache here (see DEPLOYMENT.md).
export default defineCloudflareConfig({});
