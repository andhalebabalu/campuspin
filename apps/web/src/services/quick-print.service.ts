import { businessQuickPrintInboxSchema, quickPrintFileSchema } from '@platform/contracts';
import { z } from 'zod';
import { apiClient, fetchPrivateBlob } from '@/lib/api/client';

const enc = encodeURIComponent;
const fileBase = (fileId: string) => `/business/quick-print/files/${enc(fileId)}`;

/** The shop's Quick Print inbox: files students sent by scanning its Quick Print code. */
export const quickPrintService = {
  /** `GET /business/quick-print`: recent sessions with their files. Poll it. */
  inbox: (placeId?: string, signal?: AbortSignal) =>
    apiClient.get('/business/quick-print', {
      query: placeId ? { placeId } : undefined,
      schema: businessQuickPrintInboxSchema,
      signal,
    }),

  /** The bytes, to preview and print (audited). */
  preview: (fileId: string) => fetchPrivateBlob(`${fileBase(fileId)}/preview`),

  /** The bytes as a download: the API refuses unless the student allowed it. */
  download: (fileId: string) => fetchPrivateBlob(`${fileBase(fileId)}/download`),

  markPrinted: (fileId: string) =>
    apiClient.post(`${fileBase(fileId)}/printed`, { schema: quickPrintFileSchema }),

  remove: (fileId: string) => apiClient.delete(fileBase(fileId), { schema: z.null() }),
};
