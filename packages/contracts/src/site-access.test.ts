import { describe, expect, it } from 'vitest';
import {
  canonicalIp,
  createSiteAccessRequestSchema,
  networkOf,
  DEFAULT_SITE_ACCESS_SETTINGS,
  createSiteAccessIpSchema,
  formatIpRule,
  ipMatchesRule,
  parseIp,
  parseIpRule,
  siteAccessSettingsSchema,
  updateSiteAccessSettingsSchema,
} from './site-access.js';

const rule = (text: string) => {
  const parsed = parseIpRule(text);
  if (!parsed) throw new Error(`not a rule: ${text}`);
  return parsed;
};

describe('site access settings', () => {
  it('is live when nothing was ever saved', () => {
    expect(siteAccessSettingsSchema.parse(DEFAULT_SITE_ACCESS_SETTINGS).mode).toBe('LIVE');
  });

  it('refuses an empty change and unknown fields', () => {
    expect(updateSiteAccessSettingsSchema.safeParse({}).success).toBe(false);
    expect(updateSiteAccessSettingsSchema.safeParse({ mode: 'LIVE', extra: 1 }).success).toBe(
      false,
    );
    expect(
      updateSiteAccessSettingsSchema.safeParse({
        mode: 'LAUNCHING',
        launchAt: '2027-01-01T00:00:00+05:30',
      }).success,
    ).toBe(true);
  });
});

describe('IP addresses', () => {
  it('reads IPv4, IPv6 and IPv4 written as IPv6', () => {
    expect(parseIp('49.36.12.7')?.version).toBe(4);
    expect(parseIp('2405:201:abcd::1')?.version).toBe(6);
    expect(parseIp('::ffff:49.36.12.7')).toEqual(parseIp('49.36.12.7'));
    expect(parseIp('[::1]')?.version).toBe(6);
    expect(parseIp('fe80::1%eth0')?.version).toBe(6);
  });

  it('refuses what is not an address', () => {
    for (const bad of [
      '',
      'abc',
      '1.2.3',
      '1.2.3.256',
      '1.2.3.4.5',
      '1::2::3',
      '12345::1',
      ':::',
    ]) {
      expect(parseIp(bad), bad).toBeNull();
    }
  });

  it('stores one spelling per address or range', () => {
    expect(formatIpRule(rule('49.36.12.7'))).toBe('49.36.12.7');
    expect(formatIpRule(rule('49.36.12.99/24'))).toBe('49.36.12.0/24');
    expect(formatIpRule(rule('2405:0201:ABCD:0000:0000:0000:0000:0001'))).toBe('2405:201:abcd::1');
    expect(formatIpRule(rule('2405:201:abcd:1234:5:6:7:8/64'))).toBe('2405:201:abcd:1234::/64');
    expect(formatIpRule(rule('::ffff:49.36.12.7'))).toBe('49.36.12.7');
    expect(formatIpRule(rule('::1'))).toBe('::1');
  });

  it('matches an address and the addresses in a range, nothing else', () => {
    expect(ipMatchesRule('49.36.12.7', rule('49.36.12.7'))).toBe(true);
    expect(ipMatchesRule('::ffff:49.36.12.7', rule('49.36.12.7'))).toBe(true);
    expect(ipMatchesRule('49.36.12.8', rule('49.36.12.7'))).toBe(false);
    expect(ipMatchesRule('49.36.12.200', rule('49.36.12.0/24'))).toBe(true);
    expect(ipMatchesRule('49.36.13.1', rule('49.36.12.0/24'))).toBe(false);
    expect(ipMatchesRule('2405:201:abcd:1234:aaaa::9', rule('2405:201:abcd:1234::/64'))).toBe(true);
    expect(ipMatchesRule('2405:201:abcd:1235::9', rule('2405:201:abcd:1234::/64'))).toBe(false);
    // An IPv4 rule never matches an IPv6 visitor, and the reverse.
    expect(ipMatchesRule('::1', rule('127.0.0.1'))).toBe(false);
    expect(ipMatchesRule('anything', rule('0.0.0.0/0'))).toBe(false);
    expect(ipMatchesRule('8.8.8.8', rule('0.0.0.0/0'))).toBe(true);
  });

  it('refuses a bad range', () => {
    for (const bad of ['1.2.3.4/33', '1.2.3.4/x', '1.2.3.4/24/1', '::/129']) {
      expect(parseIpRule(bad), bad).toBeNull();
    }
  });

  it('validates what an admin types', () => {
    expect(createSiteAccessIpSchema.safeParse({ address: ' 49.36.12.7 ' }).success).toBe(true);
    expect(createSiteAccessIpSchema.safeParse({ address: 'office wifi' }).success).toBe(false);
  });
});

describe('early access request addresses', () => {
  it('canonicalIp: one spelling per address', () => {
    expect(canonicalIp('::ffff:49.36.12.7')).toBe('49.36.12.7');
    expect(canonicalIp(' 2405:0201:0000::0001 ')).toBe('2405:201::1');
    expect(canonicalIp('not an ip')).toBeNull();
  });

  it('networkOf: the /24 or /64 the address sits in', () => {
    expect(networkOf('49.36.12.7')).toBe('49.36.12.0/24');
    expect(networkOf('2405:201:abcd:12:1:2:3:4')).toBe('2405:201:abcd:12::/64');
    expect(networkOf('')).toBeNull();
  });

  it('a request needs a readable IP and a name', () => {
    const ok = createSiteAccessRequestSchema.safeParse({
      ip: '49.36.12.7',
      name: 'Asha',
      contact: 'asha@example.com',
    });
    expect(ok.success).toBe(true);
    const badIp = createSiteAccessRequestSchema.safeParse({ ip: 'x', name: 'Asha', contact: 'a' });
    expect(badIp.success).toBe(false);
  });
});
