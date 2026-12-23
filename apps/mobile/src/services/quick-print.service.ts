import { ApiClientError } from '@platform/api-client';
import {
  apiErrorSchema,
  apiSuccessSchema,
  quickPrintFileSchema,
  quickPrintSessionSchema,
  type QuickPrintFile,
} from '@platform/contracts';
import { File, UploadType } from 'expo-file-system';
import { z } from 'zod';
import { apiClient, authHeaders } from '@/lib/api';
import { env } from '@/lib/env';
import type { LocalFile } from '@/lib/files';

const enc = encodeURIComponent;
const fileSuccess = apiSuccessSchema(quickPrintFileSchema);

/** The API's error for a failed upload, or a plain one when the answer was not JSON. */
function uploadError(status: number, body: string): ApiClientError {
  try {
    const parsed = apiErrorSchema.safeParse(JSON.parse(body));
    if (parsed.success) {
      return new ApiClientError({
        status,
        code: parsed.data.error.code,
        message: parsed.data.message,
        details: parsed.data.error.details,
        requestId: parsed.data.requestId,
      });
    }
  } catch {
    // Not JSON (a proxy page, an empty body): fall through.
  }
  return new ApiClientError({
    status,
    code: status === 413 ? 'PAYLOAD_TOO_LARGE' : 'INVALID_RESPONSE',
    message: status === 413 ? 'The file is too large (20 MB at most).' : 'The upload failed. Please try again.',
  });
}

/** Quick Print: send files to a print shop by scanning its Quick Print code. */
export const quickPrintService = {
  /** `POST /quick-print/sessions`: start (or continue) a session from a scanned code. */
  start: (qrToken: string) =>
    apiClient.post('/quick-print/sessions', { body: { qrToken }, schema: quickPrintSessionSchema }),

  session: (sessionId: string, signal?: AbortSignal) =>
    apiClient.get(`/quick-print/sessions/${enc(sessionId)}`, { schema: quickPrintSessionSchema, signal }),

  /**
   * Uploads one file with progress (0..1). Uses expo-file-system's native upload: the JSON client
   * cannot report progress. The file name and the download choice travel as form fields.
   */
  async upload(
    sessionId: string,
    file: LocalFile,
    allowDownload: boolean,
    onProgress: (fraction: number) => void,
    signal?: AbortSignal,
  ): Promise<QuickPrintFile> {
    let result;
    try {
      result = await new File(file.uri).upload(`${env.API_URL}/quick-print/sessions/${enc(sessionId)}/files`, {
        httpMethod: 'POST',
        uploadType: UploadType.MULTIPART,
        fieldName: 'file',
        mimeType: file.type,
        parameters: { allowDownload: String(allowDownload), fileName: file.name },
        headers: await authHeaders(),
        onProgress: ({ bytesSent, totalBytes }) => {
          if (totalBytes > 0) onProgress(Math.min(1, bytesSent / totalBytes));
        },
        signal,
      });
    } catch (error) {
      if (signal?.aborted) throw error;
      throw new ApiClientError({
        status: 0,
        code: 'NETWORK_ERROR',
        message: 'Could not reach the server. Check your internet connection.',
        cause: error,
      });
    }
    if (result.status < 200 || result.status >= 300) throw uploadError(result.status, result.body);
    const parsed = fileSuccess.safeParse(JSON.parse(result.body));
    if (!parsed.success) throw uploadError(result.status, result.body);
    return parsed.data.data;
  },

  /** Print only (false) or allow the shop to download it (true). */
  setAllowDownload: (fileId: string, allowDownload: boolean) =>
    apiClient.patch(`/quick-print/files/${enc(fileId)}`, { body: { allowDownload }, schema: quickPrintFileSchema }),

  remove: (fileId: string) => apiClient.delete(`/quick-print/files/${enc(fileId)}`, { schema: z.null() }),
};
