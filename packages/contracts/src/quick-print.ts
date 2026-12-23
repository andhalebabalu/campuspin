import { z } from 'zod';
import { qrTokenSchema } from './orders.js';
import { uuidSchema } from './text.js';

/**
 * Quick Print (scan & print). A print shop shows its Quick Print QR code; a student scans it in the
 * app, which opens a session with that shop only; the student uploads PDFs or photos, and they
 * appear at once on the shop's dashboard, which previews and prints them. The shop may download a
 * file only when the student allowed it. Every file is deleted an hour after it was uploaded.
 */

/** Each file is deleted this long after it was uploaded. */
export const QUICK_PRINT_FILE_TTL_MINUTES = 60;
/** A session accepts uploads this long after the code was scanned; scanning again starts a new one. */
export const QUICK_PRINT_SESSION_MINUTES = 60;
/** At most this many files at once in one session (deleted ones do not count). */
export const QUICK_PRINT_MAX_FILES = 10;
/** Largest file accepted: PDFs and photos alike. */
export const QUICK_PRINT_MAX_BYTES = 20 * 1024 * 1024;
/** What can be sent. Checked against the file's bytes, never its name or declared type. */
export const QUICK_PRINT_TYPES = ['application/pdf', 'image/jpeg', 'image/png'] as const;
export type QuickPrintType = (typeof QUICK_PRINT_TYPES)[number];

export const QUICK_PRINT_FILE_STATUSES = ['WAITING', 'PRINTED', 'DELETED'] as const;
export type QuickPrintFileStatus = (typeof QUICK_PRINT_FILE_STATUSES)[number];

/** Who or what removed a file before or at its expiry. */
export const QUICK_PRINT_DELETED_BY = ['EXPIRED', 'STUDENT', 'SHOP'] as const;
export type QuickPrintDeletedBy = (typeof QUICK_PRINT_DELETED_BY)[number];

export const quickPrintFileSchema = z.object({
  id: z.string(),
  fileName: z.string(),
  contentType: z.enum(QUICK_PRINT_TYPES),
  sizeBytes: z.number().int(),
  /** PDFs only. */
  pageCount: z.number().int().nullable(),
  /** False (the default) = print only: the shop can preview and print it, not download it. */
  allowDownload: z.boolean(),
  status: z.enum(QUICK_PRINT_FILE_STATUSES),
  printedAt: z.string().nullable(),
  uploadedAt: z.string(),
  /** When the file is deleted (or was due to be). */
  expiresAt: z.string(),
  deletedAt: z.string().nullable(),
  deletedBy: z.enum(QUICK_PRINT_DELETED_BY).nullable(),
});
export type QuickPrintFile = z.infer<typeof quickPrintFileSchema>;

/** The student's view of a session. */
export const quickPrintSessionSchema = z.object({
  id: z.string(),
  /** Shown on both screens so the shop can match the files to the student at the counter. */
  code: z.string(),
  place: z.object({ id: z.string(), slug: z.string(), name: z.string() }),
  /** Uploads are accepted until then. */
  expiresAt: z.string(),
  uploadsOpen: z.boolean(),
  files: z.array(quickPrintFileSchema),
});
export type QuickPrintSession = z.infer<typeof quickPrintSessionSchema>;

/** `POST /quick-print/sessions`: start (or continue) a session from a scanned Quick Print code. */
export const startQuickPrintSchema = z.strictObject({ qrToken: qrTokenSchema });
export type StartQuickPrintRequest = z.output<typeof startQuickPrintSchema>;

/**
 * The text fields sent with `POST /quick-print/sessions/:id/files` (multipart, next to `file`).
 * `fileName` is the name to show (phones often upload a cache file with a random name).
 */
export const quickPrintUploadFieldsSchema = z.object({
  allowDownload: z
    .enum(['true', 'false'])
    .optional()
    .transform((value) => value === 'true'),
  fileName: z.string().max(255).optional(),
});
export type QuickPrintUploadFields = z.output<typeof quickPrintUploadFieldsSchema>;

/** `PATCH /quick-print/files/:id`: the student changes "print only" / "allow download". */
export const updateQuickPrintFileSchema = z.strictObject({ allowDownload: z.boolean() });
export type UpdateQuickPrintFileRequest = z.output<typeof updateQuickPrintFileSchema>;

/** One student's session as the shop sees it: files only, no contact details. */
export const businessQuickPrintSessionSchema = z.object({
  id: z.string(),
  code: z.string(),
  place: z.object({ id: z.string(), name: z.string() }),
  /** The student's first name, as on their CampusPin profile. */
  studentName: z.string(),
  createdAt: z.string(),
  files: z.array(quickPrintFileSchema),
});
export type BusinessQuickPrintSession = z.infer<typeof businessQuickPrintSessionSchema>;

/** `GET /business/quick-print`: the shop's recent sessions, newest first. */
export const businessQuickPrintInboxSchema = z.object({
  sessions: z.array(businessQuickPrintSessionSchema),
  /** Server time, so a dashboard with a wrong clock still counts down correctly. */
  serverTime: z.string(),
});
export type BusinessQuickPrintInbox = z.infer<typeof businessQuickPrintInboxSchema>;

export const businessQuickPrintQuerySchema = z.object({ placeId: uuidSchema.optional() });
export type BusinessQuickPrintQuery = z.output<typeof businessQuickPrintQuerySchema>;

/** Whole minutes (rounded up) until a file is deleted, never below 0. */
export function quickPrintMinutesLeft(expiresAt: string | Date, now: Date = new Date()): number {
  const ms = new Date(expiresAt).getTime() - now.getTime();
  return Math.max(0, Math.ceil(ms / 60_000));
}

/** "mm:ss" until expiry, or "0:00". For live countdowns. */
export function quickPrintCountdown(expiresAt: string | Date, now: Date = new Date()): string {
  const seconds = Math.max(0, Math.floor((new Date(expiresAt).getTime() - now.getTime()) / 1000));
  return `${Math.floor(seconds / 60)}:${String(seconds % 60).padStart(2, '0')}`;
}

/** "2.4 MB", "830 KB". */
export function fileSizeLabel(bytes: number): string {
  if (bytes >= 1024 * 1024) return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
  return `${Math.max(1, Math.round(bytes / 1024))} KB`;
}
