import { describe, expect, it } from 'vitest';
import { quickPrintCountdown, quickPrintMinutesLeft } from '@platform/contracts';
import {
  displayFileName,
  fileExpiry,
  fileStatus,
  firstName,
  isLive,
  isQuickPrintType,
  sessionCode,
  sessionExpiry,
  shopMayDownload,
  toQuickPrintFile,
  type FileRow,
} from './quick-print-rules.js';

const uploadedAt = new Date('2026-12-23T10:00:00.000Z');
const row = (patch: Partial<FileRow> = {}): FileRow => ({
  id: 'f1',
  fileKey: '0b9e2c1a-1111-4222-8333-444455556666.pdf',
  fileName: 'notes.pdf',
  contentType: 'application/pdf',
  sizeBytes: 2048,
  pageCount: 3,
  allowDownload: false,
  printedAt: null,
  expiresAt: fileExpiry(uploadedAt),
  deletedAt: null,
  deletedBy: null,
  createdAt: uploadedAt,
  ...patch,
});
const at = (minutes: number) => new Date(uploadedAt.getTime() + minutes * 60_000);

describe('quick print rules', () => {
  it('deletes a file one hour after upload, and a session takes uploads for an hour', () => {
    expect(fileExpiry(uploadedAt).toISOString()).toBe('2026-12-23T11:00:00.000Z');
    expect(sessionExpiry(uploadedAt).toISOString()).toBe('2026-12-23T11:00:00.000Z');
  });

  it('never serves a file past its hour, even before the sweep deleted it', () => {
    expect(isLive(row(), at(59))).toBe(true);
    expect(isLive(row(), at(60))).toBe(false);
    expect(isLive(row({ fileKey: null }), at(1))).toBe(false);
    expect(isLive(row({ deletedAt: at(5) }), at(6))).toBe(false);
  });

  it('reads waiting, printed or deleted', () => {
    expect(fileStatus(row(), at(1))).toBe('WAITING');
    expect(fileStatus(row({ printedAt: at(2) }), at(3))).toBe('PRINTED');
    expect(fileStatus(row({ printedAt: at(2) }), at(61))).toBe('DELETED');
  });

  it('lets the shop download only what the student allowed, while it lasts', () => {
    expect(shopMayDownload(row(), at(1))).toBe(false);
    expect(shopMayDownload(row({ allowDownload: true }), at(1))).toBe(true);
    expect(shopMayDownload(row({ allowDownload: true }), at(61))).toBe(false);
  });

  it('shows an expired, unswept file as deleted by expiry', () => {
    const file = toQuickPrintFile(row(), at(70));
    expect(file).toMatchObject({
      status: 'DELETED',
      deletedBy: 'EXPIRED',
      deletedAt: '2026-12-23T11:00:00.000Z',
    });
    expect(toQuickPrintFile(row({ deletedAt: at(5), deletedBy: 'SHOP' }), at(6))).toMatchObject({
      status: 'DELETED',
      deletedBy: 'SHOP',
    });
  });

  it('accepts PDF, JPG and PNG only', () => {
    expect(isQuickPrintType('application/pdf')).toBe(true);
    expect(isQuickPrintType('image/png')).toBe(true);
    expect(isQuickPrintType('image/jpeg')).toBe(true);
    expect(isQuickPrintType('image/webp')).toBe(false);
    expect(isQuickPrintType(undefined)).toBe(false);
  });

  it('prefers the name the app sent over the cache file name', () => {
    expect(displayFileName('Unit 3 notes.pdf', '8f2a.pdf', 'application/pdf').raw).toBe(
      'Unit 3 notes.pdf',
    );
    expect(displayFileName('  ', 'scan.png', 'image/png')).toEqual({
      raw: 'scan.png',
      fallback: 'photo',
    });
  });

  it('makes short unambiguous session codes and first names', () => {
    expect(sessionCode()).toMatch(/^QP-[A-HJ-NP-Z2-9]{4}$/);
    expect(firstName('Asha  Patil')).toBe('Asha');
    expect(firstName('')).toBe('Student');
  });

  it('counts down in minutes and mm:ss', () => {
    const expires = fileExpiry(uploadedAt);
    expect(quickPrintMinutesLeft(expires, at(0.5))).toBe(60);
    expect(quickPrintMinutesLeft(expires, at(75))).toBe(0);
    expect(quickPrintCountdown(expires, new Date(expires.getTime() - 61_000))).toBe('1:01');
    expect(quickPrintCountdown(expires, at(90))).toBe('0:00');
  });
});
