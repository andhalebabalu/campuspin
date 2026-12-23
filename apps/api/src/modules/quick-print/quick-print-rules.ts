import {
  QUICK_PRINT_DELETED_BY,
  QUICK_PRINT_FILE_TTL_MINUTES,
  QUICK_PRINT_SESSION_MINUTES,
  QUICK_PRINT_TYPES,
  type QuickPrintDeletedBy,
  type QuickPrintFile,
  type QuickPrintFileStatus,
  type QuickPrintType,
} from '@platform/contracts';
import { shortCode } from '../orders/order-rules.js';

/** Rows (sessions and their files) are removed this long after the session ended. */
export const QUICK_PRINT_PURGE_AFTER_MS = 24 * 60 * 60 * 1000;
/** How often the API looks for files past their hour. Reads never wait for it: see `isLive`. */
export const QUICK_PRINT_SWEEP_MS = 60_000;

const MINUTE = 60_000;

export const fileExpiry = (uploadedAt: Date): Date =>
  new Date(uploadedAt.getTime() + QUICK_PRINT_FILE_TTL_MINUTES * MINUTE);

export const sessionExpiry = (startedAt: Date): Date =>
  new Date(startedAt.getTime() + QUICK_PRINT_SESSION_MINUTES * MINUTE);

/** "QP-7K2Q": short, and never ambiguous read aloud (no 0/O, 1/I). */
export const sessionCode = (): string => shortCode(4, 'QP-');

export interface FileState {
  fileKey: string | null;
  expiresAt: Date;
  deletedAt: Date | null;
}

/**
 * A file can be read only while its bytes are stored AND its hour is not over. The second check
 * means an expired file is never served, even before the sweep has deleted it.
 */
export const isLive = (file: FileState, now: Date = new Date()): boolean =>
  file.fileKey !== null && file.deletedAt === null && file.expiresAt.getTime() > now.getTime();

export function fileStatus(
  file: FileState & { printedAt: Date | null },
  now: Date = new Date(),
): QuickPrintFileStatus {
  if (!isLive(file, now)) return 'DELETED';
  return file.printedAt ? 'PRINTED' : 'WAITING';
}

/** The shop may download only a live file the student allowed to be downloaded. */
export const shopMayDownload = (
  file: FileState & { allowDownload: boolean },
  now: Date = new Date(),
): boolean => file.allowDownload && isLive(file, now);

export const isQuickPrintType = (type: string | null | undefined): type is QuickPrintType =>
  (QUICK_PRINT_TYPES as readonly string[]).includes(type ?? '');

const deletedByOf = (value: string | null): QuickPrintDeletedBy | null =>
  (QUICK_PRINT_DELETED_BY as readonly string[]).includes(value ?? '')
    ? (value as QuickPrintDeletedBy)
    : null;

export interface FileRow extends FileState {
  id: string;
  fileName: string;
  contentType: string;
  sizeBytes: number;
  pageCount: number | null;
  allowDownload: boolean;
  printedAt: Date | null;
  deletedBy: string | null;
  createdAt: Date;
}

/** The API shape. A file past its hour reads as deleted (by expiry) even before the sweep ran. */
export function toQuickPrintFile(row: FileRow, now: Date = new Date()): QuickPrintFile {
  const status = fileStatus(row, now);
  const expiredUnswept = status === 'DELETED' && row.deletedAt === null;
  return {
    id: row.id,
    fileName: row.fileName,
    contentType: isQuickPrintType(row.contentType) ? row.contentType : 'application/pdf',
    sizeBytes: row.sizeBytes,
    pageCount: row.pageCount,
    allowDownload: row.allowDownload,
    status,
    printedAt: row.printedAt?.toISOString() ?? null,
    uploadedAt: row.createdAt.toISOString(),
    expiresAt: row.expiresAt.toISOString(),
    deletedAt: expiredUnswept
      ? row.expiresAt.toISOString()
      : (row.deletedAt?.toISOString() ?? null),
    deletedBy: expiredUnswept ? 'EXPIRED' : deletedByOf(row.deletedBy),
  };
}

/** The name to show: the one the app sent (phones upload cache files with random names) or the part's. */
export function displayFileName(
  sent: string | undefined,
  partName: string | undefined,
  type: QuickPrintType,
): { raw: string | undefined; fallback: string } {
  const fallback = type === 'application/pdf' ? 'document.pdf' : 'photo';
  return { raw: sent?.trim() ? sent : partName, fallback };
}

/** The first word of a name, for the shop's screen ("Asha" from "Asha Patil"). */
export const firstName = (name: string | null | undefined): string =>
  name?.trim().split(/\s+/)[0] || 'Student';
