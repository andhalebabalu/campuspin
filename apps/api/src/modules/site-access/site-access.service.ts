import { Injectable } from '@nestjs/common';
import {
  DEFAULT_SITE_ACCESS_SETTINGS,
  formatIpRule,
  ipMatchesRule,
  parseIpRule,
  siteAccessSettingsSchema,
  type AdminSiteAccess,
  type CreateSiteAccessIp,
  type IpRule,
  type SiteAccessIp,
  type SiteAccessSettings,
  type SiteStatus,
  type UpdateSiteAccessSettings,
} from '@platform/contracts';
import { AppException } from '../../common/http/app-exception.js';
import type { ClientContext } from '../../common/http/request-client.decorator.js';
import { Prisma } from '../../generated/prisma/client.js';
import { PrismaService } from '../../infra/database/prisma.service.js';
import { AuditService } from '../audit/audit.service.js';
import type { AuthenticatedUser } from '../auth/auth.types.js';

const SETTINGS_KEY = 'site.access';
/**
 * The website asks on every page view, so the settings and the allowed list are kept in memory
 * this long. Changes made here clear it at once; another API instance catches up within this time.
 */
const CACHE_MS = 10_000;

interface Snapshot {
  settings: SiteAccessSettings;
  rules: IpRule[];
  loadedAt: number;
}

const toIp = (row: {
  id: string;
  address: string;
  label: string | null;
  createdAt: Date;
  createdBy: { id: string; name: string } | null;
}): SiteAccessIp => ({
  id: row.id,
  address: row.address,
  label: row.label,
  createdAt: row.createdAt.toISOString(),
  createdBy: row.createdBy,
});

/**
 * Site access: whether the site is live, launching (countdown) or in maintenance, and which IP
 * addresses see the real platform meanwhile. The website enforces it (see apps/web/src/proxy.ts);
 * this service decides.
 */
@Injectable()
export class SiteAccessService {
  private snapshot: Snapshot | null = null;

  constructor(
    private readonly prisma: PrismaService,
    private readonly audit: AuditService,
  ) {}

  // ── Public ─────────────────────────────────────────────────────────────────────────────────────

  /** What one visitor gets right now. */
  async status(ip: string | undefined, now = new Date()): Promise<SiteStatus> {
    const { settings, rules } = await this.load();
    const allowed = Boolean(ip) && rules.some((rule) => ipMatchesRule(ip ?? '', rule));
    const launched =
      settings.mode === 'LAUNCHING' &&
      settings.launchAt !== null &&
      new Date(settings.launchAt).getTime() <= now.getTime();
    const mode = launched ? 'LIVE' : settings.mode;
    return {
      mode,
      open: mode === 'LIVE' || allowed,
      allowed,
      launchAt: settings.launchAt,
      maintenanceUntil: settings.maintenanceUntil,
      message: settings.message,
      now: now.toISOString(),
    };
  }

  // ── Admin ──────────────────────────────────────────────────────────────────────────────────────

  async adminView(): Promise<AdminSiteAccess> {
    const [settings, rows] = await Promise.all([this.readSettings(), this.listIps()]);
    return { settings, ips: rows };
  }

  async updateSettings(
    dto: UpdateSiteAccessSettings,
    actor: AuthenticatedUser,
    client: ClientContext,
  ): Promise<AdminSiteAccess> {
    const before = await this.readSettings();
    const next = siteAccessSettingsSchema.parse({
      ...before,
      ...dto,
      ...(dto.launchAt ? { launchAt: new Date(dto.launchAt).toISOString() } : {}),
      ...(dto.maintenanceUntil
        ? { maintenanceUntil: new Date(dto.maintenanceUntil).toISOString() }
        : {}),
    });
    if (next.mode === 'LAUNCHING' && !next.launchAt) {
      throw AppException.validation({ launchAt: ['Choose when the site opens'] });
    }
    await this.prisma.$transaction(async (tx) => {
      await tx.platformSetting.upsert({
        where: { key: SETTINGS_KEY },
        create: { key: SETTINGS_KEY, value: next, updatedById: actor.id },
        update: { value: next, updatedById: actor.id },
      });
      await this.audit.record(
        {
          action: 'SITE_ACCESS_UPDATED',
          actorId: actor.id,
          entityType: 'PlatformSetting',
          entityId: null,
          metadata: { before, after: next },
          client,
        },
        tx,
      );
    });
    this.snapshot = null;
    return this.adminView();
  }

  async addIp(
    dto: CreateSiteAccessIp,
    actor: AuthenticatedUser,
    client: ClientContext,
  ): Promise<SiteAccessIp> {
    const rule = parseIpRule(dto.address);
    if (!rule) throw AppException.validation({ address: ['Enter an IP address or a range'] });
    const address = formatIpRule(rule);
    try {
      const row = await this.prisma.$transaction(async (tx) => {
        const created = await tx.siteAccessIp.create({
          data: { address, label: dto.label ?? null, createdById: actor.id },
          include: { createdBy: { select: { id: true, name: true } } },
        });
        await this.audit.record(
          {
            action: 'SITE_ACCESS_IP_ADDED',
            actorId: actor.id,
            entityType: 'SiteAccessIp',
            entityId: created.id,
            metadata: { address, label: dto.label ?? null },
            client,
          },
          tx,
        );
        return created;
      });
      this.snapshot = null;
      return toIp(row);
    } catch (error) {
      if (error instanceof Prisma.PrismaClientKnownRequestError && error.code === 'P2002') {
        throw AppException.conflict('CONFLICT', `${address} is already on the list`);
      }
      throw error;
    }
  }

  async removeIp(id: string, actor: AuthenticatedUser, client: ClientContext): Promise<void> {
    const row = await this.prisma.siteAccessIp.findUnique({ where: { id } });
    if (!row) throw AppException.notFound('That address is not on the list');
    await this.prisma.$transaction(async (tx) => {
      await tx.siteAccessIp.delete({ where: { id } });
      await this.audit.record(
        {
          action: 'SITE_ACCESS_IP_REMOVED',
          actorId: actor.id,
          entityType: 'SiteAccessIp',
          entityId: id,
          metadata: { address: row.address, label: row.label },
          client,
        },
        tx,
      );
    });
    this.snapshot = null;
  }

  // ── Internals ──────────────────────────────────────────────────────────────────────────────────

  private async readSettings(): Promise<SiteAccessSettings> {
    const row = await this.prisma.platformSetting.findUnique({ where: { key: SETTINGS_KEY } });
    // Anything missing or no longer valid falls back to the default, field by field.
    const parsed = siteAccessSettingsSchema.partial().safeParse(row?.value ?? {});
    return { ...DEFAULT_SITE_ACCESS_SETTINGS, ...(parsed.success ? parsed.data : {}) };
  }

  private async listIps(): Promise<SiteAccessIp[]> {
    const rows = await this.prisma.siteAccessIp.findMany({
      orderBy: { createdAt: 'asc' },
      include: { createdBy: { select: { id: true, name: true } } },
    });
    return rows.map(toIp);
  }

  private async load(): Promise<Snapshot> {
    if (this.snapshot && Date.now() - this.snapshot.loadedAt < CACHE_MS) return this.snapshot;
    const [settings, rows] = await Promise.all([
      this.readSettings(),
      this.prisma.siteAccessIp.findMany({ select: { address: true } }),
    ]);
    const rules = rows
      .map((row) => parseIpRule(row.address))
      .filter((rule): rule is IpRule => rule !== null);
    this.snapshot = { settings, rules, loadedAt: Date.now() };
    return this.snapshot;
  }
}
