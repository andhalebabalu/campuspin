import { Injectable, Logger } from '@nestjs/common';
import {
  QUICK_PRINT_FILE_TTL_MINUTES,
  QUICK_PRINT_MAX_BYTES,
  QUICK_PRINT_MAX_FILES,
  QUICK_PRINT_SESSION_MINUTES,
  type BusinessQuickPrintInbox,
  type BusinessQuickPrintQuery,
  type QuickPrintFile,
  type QuickPrintSession,
  type QuickPrintType,
  type QuickPrintUploadFields,
  type StartQuickPrintRequest,
  type UpdateQuickPrintFileRequest,
} from '@platform/contracts';
import { AppException } from '../../common/http/app-exception.js';
import type { ClientContext } from '../../common/http/request-client.decorator.js';
import { Prisma } from '../../generated/prisma/client.js';
import { PrismaService } from '../../infra/database/prisma.service.js';
import { sniffImageType } from '../../infra/storage/image-type.js';
import { PDF_MAX_PAGES, inspectPdf } from '../../infra/storage/pdf.js';
import { PrivateFileStorage } from '../../infra/storage/private-file-storage.js';
import { AuditService } from '../audit/audit.service.js';
import type { AuthenticatedUser } from '../auth/auth.types.js';
import { BusinessAccessService } from '../business/business-access.service.js';
import { CapabilitiesService } from '../capabilities/capabilities.service.js';
import { cleanFileName } from '../uploads/documents.service.js';
import {
  QUICK_PRINT_PURGE_AFTER_MS,
  displayFileName,
  fileExpiry,
  firstName,
  isLive,
  sessionCode,
  sessionExpiry,
  shopMayDownload,
  toQuickPrintFile,
} from './quick-print-rules.js';

const FILE_SELECT = {
  id: true,
  fileKey: true,
  fileName: true,
  contentType: true,
  sizeBytes: true,
  pageCount: true,
  allowDownload: true,
  printedAt: true,
  expiresAt: true,
  deletedAt: true,
  deletedBy: true,
  createdAt: true,
} satisfies Prisma.QuickPrintFileSelect;
type FileRow = Prisma.QuickPrintFileGetPayload<{ select: typeof FILE_SELECT }>;

const SESSION_SELECT = {
  id: true,
  code: true,
  expiresAt: true,
  place: { select: { id: true, slug: true, name: true } },
  files: { select: FILE_SELECT, orderBy: { createdAt: 'asc' } },
} satisfies Prisma.QuickPrintSessionSelect;
type SessionRow = Prisma.QuickPrintSessionGetPayload<{ select: typeof SESSION_SELECT }>;

/** How far back the shop's inbox looks: a session's upload window plus a file's lifetime. */
const INBOX_WINDOW_MS = (QUICK_PRINT_SESSION_MINUTES + QUICK_PRINT_FILE_TTL_MINUTES) * 60_000;

const isUniqueViolation = (error: unknown) =>
  error instanceof Prisma.PrismaClientKnownRequestError && error.code === 'P2002';

interface IncomingFile {
  buffer: Buffer;
  size: number;
  originalname?: string;
}

const ended = () =>
  AppException.conflict(
    'SERVICE_UNAVAILABLE_NOW',
    'This Quick Print session has ended. Scan the shop’s code again to send more files.',
  );
const fileGone = () => AppException.notFound('This file has been deleted.');

/**
 * Quick Print: a student scans a print shop's Quick Print code, which opens a session with that
 * shop only, and uploads PDFs or photos to it. The shop previews and prints them from its
 * dashboard and may download one only if the student allowed it. Files sit in private storage
 * (never a public URL) and are deleted an hour after upload; reads refuse an expired file even
 * before the sweep has removed it. Every upload, opening, download and deletion is audited.
 */
@Injectable()
export class QuickPrintService {
  private readonly logger = new Logger(QuickPrintService.name);

  constructor(
    private readonly prisma: PrismaService,
    private readonly storage: PrivateFileStorage,
    private readonly access: BusinessAccessService,
    private readonly capabilities: CapabilitiesService,
    private readonly audit: AuditService,
  ) {}

  // ── Student ────────────────────────────────────────────────────────────────────────────────────

  /** Starts a session from a scanned code, or continues the student's open one at that shop. */
  async start(
    actor: AuthenticatedUser,
    dto: StartQuickPrintRequest,
    client: ClientContext,
  ): Promise<QuickPrintSession> {
    const qr = await this.prisma.placeQrCode.findUnique({
      where: { token: dto.qrToken },
      select: {
        kind: true,
        status: true,
        place: {
          select: {
            id: true,
            name: true,
            status: true,
            businessProfileId: true,
            businessProfile: { select: { status: true } },
          },
        },
      },
    });
    if (!qr || qr.kind !== 'QUICK_PRINT')
      throw AppException.notFound('This is not a Quick Print code');
    const { place } = qr;
    const live = place.status === 'ACTIVE' && place.businessProfile?.status === 'ACTIVE';
    if (qr.status !== 'ACTIVE' || !live || !place.businessProfileId) {
      throw new AppException(
        'QR_INACTIVE',
        'This code is no longer in use. Ask the shop for its current code.',
        410,
      );
    }
    if (!(await this.capabilities.has(place.businessProfileId, ['QUICK_PRINT']))) {
      throw AppException.conflict(
        'SERVICE_UNAVAILABLE_NOW',
        `${place.name} does not take Quick Print files on CampusPin.`,
      );
    }

    const now = new Date();
    const open = await this.prisma.quickPrintSession.findFirst({
      where: { userId: actor.id, placeId: place.id, expiresAt: { gt: now } },
      orderBy: { createdAt: 'desc' },
      select: SESSION_SELECT,
    });
    if (open) return this.toSession(open, now);

    for (let attempt = 0; ; attempt += 1) {
      try {
        const created = await this.prisma.$transaction(async (tx) => {
          const row = await tx.quickPrintSession.create({
            data: {
              code: sessionCode(),
              placeId: place.id,
              businessProfileId: place.businessProfileId!,
              userId: actor.id,
              expiresAt: sessionExpiry(now),
            },
            select: SESSION_SELECT,
          });
          await this.audit.record(
            {
              action: 'QUICK_PRINT_SESSION_STARTED',
              actorId: actor.id,
              entityType: 'QuickPrintSession',
              entityId: row.id,
              metadata: { placeId: place.id },
              client,
            },
            tx,
          );
          return row;
        });
        return this.toSession(created, now);
      } catch (error) {
        // A session code already taken: try another (codes are 4 characters of 32).
        if (isUniqueViolation(error) && attempt < 5) continue;
        throw error;
      }
    }
  }

  async mySession(actor: AuthenticatedUser, sessionId: string): Promise<QuickPrintSession> {
    const row = await this.prisma.quickPrintSession.findFirst({
      where: { id: sessionId, userId: actor.id },
      select: SESSION_SELECT,
    });
    if (!row) throw AppException.notFound('Quick Print session not found');
    return this.toSession(row);
  }

  /** Validates the bytes (never the name), stores them privately and sends them to the shop. */
  async upload(
    actor: AuthenticatedUser,
    sessionId: string,
    file: IncomingFile | undefined,
    fields: QuickPrintUploadFields,
    client: ClientContext,
  ): Promise<QuickPrintFile> {
    const now = new Date();
    const session = await this.prisma.quickPrintSession.findFirst({
      where: { id: sessionId, userId: actor.id },
      select: {
        id: true,
        placeId: true,
        businessProfileId: true,
        expiresAt: true,
        place: {
          select: { name: true, status: true, businessProfile: { select: { status: true } } },
        },
      },
    });
    if (!session) throw AppException.notFound('Quick Print session not found');
    if (session.expiresAt <= now) throw ended();
    const placeLive =
      session.place.status === 'ACTIVE' && session.place.businessProfile?.status === 'ACTIVE';
    if (!placeLive || !(await this.capabilities.has(session.businessProfileId, ['QUICK_PRINT']))) {
      throw AppException.conflict(
        'SERVICE_UNAVAILABLE_NOW',
        `${session.place.name} is not taking Quick Print files right now.`,
      );
    }

    const checked = this.checkFile(file);
    const liveFiles = await this.prisma.quickPrintFile.count({
      where: { sessionId: session.id, deletedAt: null, expiresAt: { gt: now } },
    });
    if (liveFiles >= QUICK_PRINT_MAX_FILES) {
      throw AppException.validation({
        file: [`You can send at most ${QUICK_PRINT_MAX_FILES} files at once. Remove one first.`],
      });
    }

    const { raw, fallback } = displayFileName(fields.fileName, file?.originalname, checked.type);
    const key = await this.storage.save(checked.bytes, checked.type);
    try {
      const row = await this.prisma.$transaction(async (tx) => {
        const created = await tx.quickPrintFile.create({
          data: {
            sessionId: session.id,
            fileKey: key,
            fileName: cleanFileName(raw, fallback),
            contentType: checked.type,
            sizeBytes: checked.bytes.length,
            pageCount: checked.pageCount,
            allowDownload: fields.allowDownload,
            expiresAt: fileExpiry(now),
            createdAt: now,
          },
          select: FILE_SELECT,
        });
        await this.audit.record(
          {
            action: 'QUICK_PRINT_FILE_UPLOADED',
            actorId: actor.id,
            entityType: 'QuickPrintFile',
            entityId: created.id,
            metadata: {
              sessionId: session.id,
              placeId: session.placeId,
              contentType: checked.type,
              sizeBytes: checked.bytes.length,
              pageCount: checked.pageCount,
              allowDownload: fields.allowDownload,
            },
            client,
          },
          tx,
        );
        return created;
      });
      return toQuickPrintFile(row, now);
    } catch (error) {
      // Nothing points at the stored bytes: remove them rather than leave an orphan.
      await this.storage.delete(key).catch(() => undefined);
      throw error;
    }
  }

  async updateMine(
    actor: AuthenticatedUser,
    fileId: string,
    dto: UpdateQuickPrintFileRequest,
    client: ClientContext,
  ): Promise<QuickPrintFile> {
    const row = await this.prisma.quickPrintFile.findFirst({
      where: { id: fileId, session: { userId: actor.id } },
      select: FILE_SELECT,
    });
    if (!row) throw AppException.notFound('File not found');
    if (!isLive(row)) throw fileGone();
    const updated = await this.prisma.$transaction(async (tx) => {
      const saved = await tx.quickPrintFile.update({
        where: { id: row.id },
        data: { allowDownload: dto.allowDownload },
        select: FILE_SELECT,
      });
      await this.audit.record(
        {
          action: 'QUICK_PRINT_FILE_UPDATED',
          actorId: actor.id,
          entityType: 'QuickPrintFile',
          entityId: row.id,
          metadata: { allowDownload: dto.allowDownload },
          client,
        },
        tx,
      );
      return saved;
    });
    return toQuickPrintFile(updated);
  }

  async deleteMine(actor: AuthenticatedUser, fileId: string, client: ClientContext): Promise<void> {
    const row = await this.prisma.quickPrintFile.findFirst({
      where: { id: fileId, session: { userId: actor.id } },
      select: FILE_SELECT,
    });
    if (!row) throw AppException.notFound('File not found');
    await this.remove(row, 'STUDENT', actor.id, client);
  }

  // ── Shop ───────────────────────────────────────────────────────────────────────────────────────

  /** The shop's sessions from the last two hours that have files, newest first. Poll it. */
  async inbox(
    actor: AuthenticatedUser,
    query: BusinessQuickPrintQuery,
  ): Promise<BusinessQuickPrintInbox> {
    const businessIds = await this.access.businessIdsOf(actor);
    if (query.placeId) await this.access.placeOf(actor, query.placeId);
    const now = new Date();
    const rows = await this.prisma.quickPrintSession.findMany({
      where: {
        businessProfileId: { in: businessIds },
        ...(query.placeId ? { placeId: query.placeId } : {}),
        createdAt: { gte: new Date(now.getTime() - INBOX_WINDOW_MS) },
        files: { some: {} },
      },
      orderBy: { createdAt: 'desc' },
      take: 50,
      select: {
        id: true,
        code: true,
        createdAt: true,
        place: { select: { id: true, name: true } },
        user: { select: { name: true } },
        files: { select: FILE_SELECT, orderBy: { createdAt: 'asc' } },
      },
    });
    return {
      serverTime: now.toISOString(),
      sessions: rows.map((row) => ({
        id: row.id,
        code: row.code,
        place: row.place,
        studentName: firstName(row.user.name),
        createdAt: row.createdAt.toISOString(),
        files: row.files.map((file) => toQuickPrintFile(file, now)),
      })),
    };
  }

  /** The bytes, to preview and print. Only for the shop the file was sent to; audited. */
  async preview(actor: AuthenticatedUser, fileId: string, client: ClientContext) {
    const row = await this.shopFile(actor, fileId);
    return this.readFor(row, actor, 'QUICK_PRINT_FILE_OPENED', client);
  }

  /** The bytes as a download: only when the student allowed it. */
  async download(actor: AuthenticatedUser, fileId: string, client: ClientContext) {
    const row = await this.shopFile(actor, fileId);
    if (!isLive(row)) throw fileGone();
    if (!shopMayDownload(row)) {
      throw AppException.forbidden(
        'FORBIDDEN',
        'The student chose print only: this file can be printed here, not downloaded.',
      );
    }
    return this.readFor(row, actor, 'QUICK_PRINT_FILE_DOWNLOADED', client);
  }

  async markPrinted(
    actor: AuthenticatedUser,
    fileId: string,
    client: ClientContext,
  ): Promise<QuickPrintFile> {
    const row = await this.shopFile(actor, fileId);
    if (!isLive(row)) throw fileGone();
    if (row.printedAt) return toQuickPrintFile(row);
    const updated = await this.prisma.$transaction(async (tx) => {
      const saved = await tx.quickPrintFile.update({
        where: { id: row.id },
        data: { printedAt: new Date() },
        select: FILE_SELECT,
      });
      await this.audit.record(
        {
          action: 'QUICK_PRINT_FILE_PRINTED',
          actorId: actor.id,
          entityType: 'QuickPrintFile',
          entityId: row.id,
          client,
        },
        tx,
      );
      return saved;
    });
    return toQuickPrintFile(updated);
  }

  async deleteForShop(actor: AuthenticatedUser, fileId: string, client: ClientContext) {
    const row = await this.shopFile(actor, fileId);
    await this.remove(row, 'SHOP', actor.id, client);
  }

  // ── Expiry ─────────────────────────────────────────────────────────────────────────────────────

  /**
   * Deletes the bytes of every file past its hour, then the rows of sessions that ended a day ago
   * and hold no stored file. Safe to run at any time, twice, or on two servers at once.
   */
  async sweep(now: Date = new Date()): Promise<{ deleted: number; purged: number }> {
    let deleted = 0;
    for (;;) {
      const due = await this.prisma.quickPrintFile.findMany({
        where: { deletedAt: null, expiresAt: { lte: now } },
        select: { id: true, fileKey: true },
        take: 100,
      });
      for (const file of due) {
        if (file.fileKey) await this.storage.delete(file.fileKey);
        const result = await this.prisma.quickPrintFile.updateMany({
          where: { id: file.id, deletedAt: null },
          data: { fileKey: null, deletedAt: now, deletedBy: 'EXPIRED' },
        });
        deleted += result.count;
      }
      if (due.length < 100) break;
    }
    const purged = await this.prisma.quickPrintSession.deleteMany({
      where: {
        expiresAt: { lt: new Date(now.getTime() - QUICK_PRINT_PURGE_AFTER_MS) },
        files: { none: { fileKey: { not: null } } },
      },
    });
    if (deleted > 0) {
      await this.audit.record({
        action: 'QUICK_PRINT_FILES_EXPIRED',
        entityType: 'QuickPrintFile',
        metadata: { count: deleted },
      });
      this.logger.log(`Quick Print: deleted ${deleted} expired file(s)`);
    }
    return { deleted, purged: purged.count };
  }

  // ── Helpers ────────────────────────────────────────────────────────────────────────────────────

  private checkFile(file: IncomingFile | undefined): {
    bytes: Buffer;
    type: QuickPrintType;
    pageCount: number | null;
  } {
    if (!file || file.size === 0)
      throw AppException.validation({ file: ['Choose a file to send'] });
    if (file.size > QUICK_PRINT_MAX_BYTES)
      throw new AppException('PAYLOAD_TOO_LARGE', 'Files can be at most 20 MB.', 413);
    const image = sniffImageType(file.buffer);
    if (image === 'image/jpeg' || image === 'image/png') {
      return { bytes: file.buffer, type: image, pageCount: null };
    }
    const pdf = image ? null : inspectPdf(file.buffer);
    if (!pdf) {
      throw new AppException('UNSUPPORTED_MEDIA_TYPE', 'Send a PDF, JPG or PNG file.', 415);
    }
    if (pdf.encrypted)
      throw AppException.validation({
        file: ['This PDF is password-protected. Save it without a password first.'],
      });
    if (pdf.pageCount > PDF_MAX_PAGES)
      throw AppException.validation({ file: [`A PDF can have at most ${PDF_MAX_PAGES} pages.`] });
    return { bytes: file.buffer, type: 'application/pdf', pageCount: pdf.pageCount };
  }

  /** A file of one of the caller's businesses; anyone else's is "not found". */
  private async shopFile(actor: AuthenticatedUser, fileId: string): Promise<FileRow> {
    const businessIds = await this.access.businessIdsOf(actor);
    const row = await this.prisma.quickPrintFile.findFirst({
      where: { id: fileId, session: { businessProfileId: { in: businessIds } } },
      select: FILE_SELECT,
    });
    if (!row) throw AppException.notFound('File not found');
    return row;
  }

  private async readFor(
    row: FileRow,
    actor: AuthenticatedUser,
    action: 'QUICK_PRINT_FILE_OPENED' | 'QUICK_PRINT_FILE_DOWNLOADED',
    client: ClientContext,
  ): Promise<{ bytes: Buffer; contentType: string; fileName: string }> {
    if (!isLive(row) || !row.fileKey) throw fileGone();
    const bytes = await this.storage.read(row.fileKey);
    await this.audit.record({
      action,
      actorId: actor.id,
      entityType: 'QuickPrintFile',
      entityId: row.id,
      client,
    });
    return { bytes, contentType: row.contentType, fileName: row.fileName };
  }

  /** Deletes the bytes first, then marks the row: a failure in between is finished by the sweep. */
  private async remove(
    row: FileRow,
    by: 'STUDENT' | 'SHOP',
    actorId: string,
    client: ClientContext,
  ): Promise<void> {
    if (row.deletedAt) return;
    if (row.fileKey) await this.storage.delete(row.fileKey);
    await this.prisma.$transaction(async (tx) => {
      await tx.quickPrintFile.updateMany({
        where: { id: row.id, deletedAt: null },
        data: { fileKey: null, deletedAt: new Date(), deletedBy: by },
      });
      await this.audit.record(
        {
          action: 'QUICK_PRINT_FILE_DELETED',
          actorId,
          entityType: 'QuickPrintFile',
          entityId: row.id,
          metadata: { by },
          client,
        },
        tx,
      );
    });
  }

  private toSession(row: SessionRow, now: Date = new Date()): QuickPrintSession {
    return {
      id: row.id,
      code: row.code,
      place: row.place,
      expiresAt: row.expiresAt.toISOString(),
      uploadsOpen: row.expiresAt > now,
      files: row.files.map((file) => toQuickPrintFile(file, now)),
    };
  }
}
