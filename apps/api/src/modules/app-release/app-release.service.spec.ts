import { vi } from 'vitest';
import type { PrismaService } from '../../infra/database/prisma.service.js';
import type { AuditService } from '../audit/audit.service.js';
import type { AuthenticatedUser } from '../auth/auth.types.js';
import { AppReleaseService } from './app-release.service.js';

function serviceWith(value: unknown) {
  const upsert = vi.fn().mockResolvedValue(undefined);
  const record = vi.fn().mockResolvedValue(undefined);
  const prisma = {
    platformSetting: { findUnique: () => Promise.resolve(value === null ? null : { value }) },
    $transaction: (fn: (tx: unknown) => Promise<unknown>) => fn({ platformSetting: { upsert } }),
  } as unknown as PrismaService;
  const service = new AppReleaseService(prisma, { record } as unknown as AuditService);
  return { service, upsert, record };
}

const actor = { id: 'admin-1' } as AuthenticatedUser;
const client = { ipAddress: '127.0.0.1', userAgent: null } as never;

describe('AppReleaseService', () => {
  it('offers nothing when no release was ever recorded', async () => {
    await expect(serviceWith(null).service.current()).resolves.toEqual({
      latestVersion: null,
      minimumVersion: null,
      notes: null,
      downloadUrl: null,
    });
  });

  it('records a new version and audits it', async () => {
    const { service, upsert, record } = serviceWith({ latestVersion: '1.0.0' });
    const next = await service.update(
      { latestVersion: '1.1.0', minimumVersion: '1.0.0' },
      actor,
      client,
    );
    expect(next).toMatchObject({ latestVersion: '1.1.0', minimumVersion: '1.0.0' });
    expect(upsert).toHaveBeenCalledTimes(1);
    expect(record).toHaveBeenCalledWith(
      expect.objectContaining({ action: 'APP_RELEASE_UPDATED', actorId: 'admin-1' }),
      expect.anything(),
    );
  });

  it('refuses a minimum newer than the latest version', async () => {
    const { service, upsert } = serviceWith({ latestVersion: '1.1.0' });
    await expect(service.update({ minimumVersion: '1.2.0' }, actor, client)).rejects.toThrow();
    expect(upsert).not.toHaveBeenCalled();
  });
});
