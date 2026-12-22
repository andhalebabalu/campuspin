import { Injectable } from '@nestjs/common';
import {
  appReleaseSchema,
  compareVersions,
  DEFAULT_APP_RELEASE,
  type AppRelease,
  type UpdateAppRelease,
} from '@platform/contracts';
import { AppException } from '../../common/http/app-exception.js';
import type { ClientContext } from '../../common/http/request-client.decorator.js';
import { PrismaService } from '../../infra/database/prisma.service.js';
import { AuditService } from '../audit/audit.service.js';
import type { AuthenticatedUser } from '../auth/auth.types.js';

const SETTINGS_KEY = 'mobile.release';
/** Every app start asks; changes made here clear it at once. */
const CACHE_MS = 30_000;

/**
 * The newest Android app and the oldest one that still works. The app is downloaded from the
 * website, so this is how an installed copy learns that an update exists.
 */
@Injectable()
export class AppReleaseService {
  private cached: { release: AppRelease; loadedAt: number } | null = null;

  constructor(
    private readonly prisma: PrismaService,
    private readonly audit: AuditService,
  ) {}

  async current(): Promise<AppRelease> {
    if (this.cached && Date.now() - this.cached.loadedAt < CACHE_MS) return this.cached.release;
    const release = await this.read();
    this.cached = { release, loadedAt: Date.now() };
    return release;
  }

  async update(
    dto: UpdateAppRelease,
    actor: AuthenticatedUser,
    client: ClientContext,
  ): Promise<AppRelease> {
    const before = await this.read();
    const next = appReleaseSchema.parse({ ...before, ...dto });
    if (
      next.minimumVersion &&
      (!next.latestVersion || compareVersions(next.minimumVersion, next.latestVersion) > 0)
    ) {
      throw AppException.validation({
        minimumVersion: ['Cannot be newer than the latest version'],
      });
    }
    await this.prisma.$transaction(async (tx) => {
      await tx.platformSetting.upsert({
        where: { key: SETTINGS_KEY },
        create: { key: SETTINGS_KEY, value: next, updatedById: actor.id },
        update: { value: next, updatedById: actor.id },
      });
      await this.audit.record(
        {
          action: 'APP_RELEASE_UPDATED',
          actorId: actor.id,
          entityType: 'PlatformSetting',
          entityId: null,
          metadata: { before, after: next },
          client,
        },
        tx,
      );
    });
    this.cached = null;
    return next;
  }

  private async read(): Promise<AppRelease> {
    const row = await this.prisma.platformSetting.findUnique({ where: { key: SETTINGS_KEY } });
    const parsed = appReleaseSchema.partial().safeParse(row?.value ?? {});
    return { ...DEFAULT_APP_RELEASE, ...(parsed.success ? parsed.data : {}) };
  }
}
