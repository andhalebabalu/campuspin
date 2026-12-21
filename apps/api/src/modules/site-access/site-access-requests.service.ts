import { HttpStatus, Injectable } from '@nestjs/common';
import {
  canonicalIp,
  networkOf,
  parseWaitlistContact,
  waitlistContactError,
  type AdminSiteAccessRequest,
  type ApproveSiteAccessRequest,
  type CreateSiteAccessRequest,
  type RejectSiteAccessRequest,
  type SiteAccessRequestReceipt,
  type SiteAccessRequestStatus,
} from '@platform/contracts';
import { AppException } from '../../common/http/app-exception.js';
import type { ClientContext } from '../../common/http/request-client.decorator.js';
import { PrismaService } from '../../infra/database/prisma.service.js';
import { AuditService } from '../audit/audit.service.js';
import type { AuthenticatedUser } from '../auth/auth.types.js';
import { SiteAccessService } from './site-access.service.js';

/** Past this many waiting requests, new ones are refused until staff catch up. */
const MAX_PENDING = 1000;
const ADMIN_LIST_LIMIT = 200;

type Row = {
  id: string;
  ip: string;
  name: string;
  contact: string;
  reason: string | null;
  userAgent: string | null;
  status: SiteAccessRequestStatus;
  note: string | null;
  decidedAt: Date | null;
  createdAt: Date;
  decidedBy?: { id: string; name: string } | null;
};

/**
 * "Request early access" on the closed page. A visitor asks; staff approve (the IP, or its
 * network, joins the allowed list through SiteAccessService, so the gate opens for them) or
 * decline. One open request per address: asking again updates it instead of adding another.
 */
@Injectable()
export class SiteAccessRequestsService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly audit: AuditService,
    private readonly siteAccess: SiteAccessService,
  ) {}

  // ── Visitor ────────────────────────────────────────────────────────────────────────────────────

  async create(
    dto: CreateSiteAccessRequest,
    client: ClientContext,
  ): Promise<SiteAccessRequestReceipt> {
    const ip = canonicalIp(dto.ip);
    if (!ip) throw AppException.validation({ ip: ['Could not read your IP address'] });
    const contact = parseWaitlistContact(dto.contact);
    if (!contact) {
      throw AppException.validation({
        contact: [waitlistContactError(dto.contact) ?? 'Enter your email or mobile number.'],
      });
    }
    const details = {
      name: dto.name,
      contact: contact.value,
      reason: dto.reason ?? null,
      userAgent: client.userAgent?.slice(0, 200) ?? null,
    };

    // Already allowed (staff added it by hand, or approved an earlier request): nothing to wait for.
    if (await this.isAllowed(ip)) {
      const row = await this.prisma.siteAccessRequest.create({
        data: { ip, ...details, status: 'APPROVED', decidedAt: new Date() },
      });
      return this.receipt(row);
    }

    const open = await this.prisma.siteAccessRequest.findFirst({
      where: { ip, status: 'PENDING' },
      orderBy: { createdAt: 'desc' },
    });
    if (open) {
      const row = await this.prisma.siteAccessRequest.update({
        where: { id: open.id },
        data: details,
      });
      return this.receipt(row);
    }

    const waiting = await this.prisma.siteAccessRequest.count({ where: { status: 'PENDING' } });
    if (waiting >= MAX_PENDING) {
      throw new AppException(
        'RATE_LIMITED',
        'Too many requests are waiting right now. Please try again later.',
        HttpStatus.TOO_MANY_REQUESTS,
      );
    }
    const row = await this.prisma.siteAccessRequest.create({ data: { ip, ...details } });
    return this.receipt(row);
  }

  /** The visitor's page checks its own request by id (an unguessable UUID). */
  async receiptOf(id: string): Promise<SiteAccessRequestReceipt> {
    const row = await this.prisma.siteAccessRequest.findUnique({ where: { id } });
    if (!row) throw AppException.notFound('Request not found');
    // Allowed meanwhile by other means (staff added the address by hand): it is open.
    if (row.status === 'PENDING' && (await this.isAllowed(row.ip))) {
      return this.receipt({ ...row, status: 'APPROVED', decidedAt: new Date() });
    }
    return this.receipt(row);
  }

  // ── Staff ──────────────────────────────────────────────────────────────────────────────────────

  async list(status?: SiteAccessRequestStatus): Promise<AdminSiteAccessRequest[]> {
    const rows = await this.prisma.siteAccessRequest.findMany({
      where: status ? { status } : {},
      orderBy: { createdAt: 'desc' },
      take: ADMIN_LIST_LIMIT,
      include: { decidedBy: { select: { id: true, name: true } } },
    });
    return Promise.all(rows.map((row) => this.adminView(row)));
  }

  async approve(
    id: string,
    dto: ApproveSiteAccessRequest,
    actor: AuthenticatedUser,
    client: ClientContext,
  ): Promise<AdminSiteAccessRequest> {
    const row = await this.prisma.siteAccessRequest.findUnique({ where: { id } });
    if (!row) throw AppException.notFound('Request not found');
    if (row.status === 'APPROVED') {
      throw AppException.conflict('CONFLICT', 'This request is already approved');
    }
    const address = dto?.network ? (networkOf(row.ip) ?? row.ip) : row.ip;

    // The allowed list is what opens the site; an address already covered needs no new entry.
    if (!(await this.isAllowed(row.ip)) || dto?.network) {
      try {
        await this.siteAccess.addIp(
          { address, label: `Early access: ${row.name}`.slice(0, 80) },
          actor,
          client,
        );
      } catch (error) {
        // The same entry is already on the list: that is the outcome we want.
        if (!(error instanceof AppException && error.getStatus() === 409)) throw error;
      }
    }

    const updated = await this.prisma.$transaction(async (tx) => {
      const saved = await tx.siteAccessRequest.update({
        where: { id },
        data: { status: 'APPROVED', note: null, decidedById: actor.id, decidedAt: new Date() },
        include: { decidedBy: { select: { id: true, name: true } } },
      });
      await this.audit.record(
        {
          action: 'SITE_ACCESS_REQUEST_APPROVED',
          actorId: actor.id,
          entityType: 'SiteAccessRequest',
          entityId: id,
          metadata: { ip: row.ip, allowed: address },
          client,
        },
        tx,
      );
      return saved;
    });
    return this.adminView(updated);
  }

  async reject(
    id: string,
    dto: RejectSiteAccessRequest,
    actor: AuthenticatedUser,
    client: ClientContext,
  ): Promise<AdminSiteAccessRequest> {
    const row = await this.prisma.siteAccessRequest.findUnique({ where: { id } });
    if (!row) throw AppException.notFound('Request not found');
    if (row.status !== 'PENDING') {
      throw AppException.conflict('CONFLICT', 'Only a waiting request can be declined');
    }
    const updated = await this.prisma.$transaction(async (tx) => {
      const saved = await tx.siteAccessRequest.update({
        where: { id },
        data: {
          status: 'REJECTED',
          note: dto?.note ?? null,
          decidedById: actor.id,
          decidedAt: new Date(),
        },
        include: { decidedBy: { select: { id: true, name: true } } },
      });
      await this.audit.record(
        {
          action: 'SITE_ACCESS_REQUEST_REJECTED',
          actorId: actor.id,
          entityType: 'SiteAccessRequest',
          entityId: id,
          metadata: { ip: row.ip },
          client,
        },
        tx,
      );
      return saved;
    });
    return this.adminView(updated);
  }

  // ── Internals ──────────────────────────────────────────────────────────────────────────────────

  private async isAllowed(ip: string): Promise<boolean> {
    return (await this.siteAccess.status(ip)).allowed;
  }

  private receipt(row: Row): SiteAccessRequestReceipt {
    return {
      id: row.id,
      status: row.status,
      ip: row.ip,
      note: row.status === 'REJECTED' ? row.note : null,
      createdAt: row.createdAt.toISOString(),
      decidedAt: row.decidedAt?.toISOString() ?? null,
    };
  }

  private async adminView(row: Row): Promise<AdminSiteAccessRequest> {
    return {
      ...this.receipt(row),
      note: row.note,
      name: row.name,
      contact: row.contact,
      reason: row.reason,
      userAgent: row.userAgent,
      allowedNow: await this.isAllowed(row.ip),
      decidedBy: row.decidedBy ?? null,
    };
  }
}
