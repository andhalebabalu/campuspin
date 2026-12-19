import type { SiteAccessSettings } from '@platform/contracts';
import type { PrismaService } from '../../infra/database/prisma.service.js';
import type { AuditService } from '../audit/audit.service.js';
import { SiteAccessService } from './site-access.service.js';

/** A service over an in-memory setting and allowed list (status() only reads). */
function serviceWith(settings: Partial<SiteAccessSettings> | null, addresses: string[] = []) {
  const prisma = {
    platformSetting: {
      findUnique: () => Promise.resolve(settings === null ? null : { value: settings }),
    },
    siteAccessIp: {
      findMany: () => Promise.resolve(addresses.map((address) => ({ address }))),
    },
  } as unknown as PrismaService;
  return new SiteAccessService(prisma, {} as AuditService);
}

const LAUNCH = '2026-12-31T18:30:00.000Z';
const BEFORE = new Date('2026-12-20T10:00:00.000Z');
const AFTER = new Date('2027-01-01T00:00:00.000Z');

describe('SiteAccessService.status', () => {
  it('is live for everyone when nothing was ever saved', async () => {
    const status = await serviceWith(null).status('8.8.8.8', BEFORE);
    expect(status).toMatchObject({ mode: 'LIVE', open: true, allowed: false });
  });

  it('closes the site before the launch, except for allowed addresses', async () => {
    const service = serviceWith({ mode: 'LAUNCHING', launchAt: LAUNCH }, ['49.36.12.0/24']);
    await expect(service.status('8.8.8.8', BEFORE)).resolves.toMatchObject({
      mode: 'LAUNCHING',
      open: false,
      launchAt: LAUNCH,
      now: BEFORE.toISOString(),
    });
    await expect(service.status('49.36.12.7', BEFORE)).resolves.toMatchObject({
      open: true,
      allowed: true,
    });
    await expect(service.status('::ffff:49.36.12.7', BEFORE)).resolves.toMatchObject({
      open: true,
    });
  });

  it('opens by itself at the launch time', async () => {
    const service = serviceWith({ mode: 'LAUNCHING', launchAt: LAUNCH });
    await expect(service.status('8.8.8.8', AFTER)).resolves.toMatchObject({
      mode: 'LIVE',
      open: true,
    });
  });

  it('stays in maintenance until switched back, whatever the time', async () => {
    const service = serviceWith({ mode: 'MAINTENANCE', maintenanceUntil: LAUNCH });
    await expect(service.status('8.8.8.8', AFTER)).resolves.toMatchObject({
      mode: 'MAINTENANCE',
      open: false,
    });
  });

  it('never lets an unknown address in', async () => {
    const service = serviceWith({ mode: 'MAINTENANCE' }, ['0.0.0.0/0']);
    await expect(service.status(undefined, BEFORE)).resolves.toMatchObject({ open: false });
    await expect(service.status('not-an-ip', BEFORE)).resolves.toMatchObject({ open: false });
    await expect(service.status('1.2.3.4', BEFORE)).resolves.toMatchObject({ open: true });
  });
});
