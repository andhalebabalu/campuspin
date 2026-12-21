import { z } from 'zod';
import { singleLineField } from './text.js';

/**
 * Who sees the real platform. A super admin puts the site in one of three modes:
 *
 * - LIVE: everyone sees the platform.
 * - LAUNCHING: a "Launching soon" page with a countdown to `launchAt`; at that moment the site
 *   opens by itself.
 * - MAINTENANCE: a "Back soon" page (with an optional countdown to `maintenanceUntil`) until
 *   someone switches it back.
 *
 * In both closed modes the visitors on an allowed IP address (or range) still see the platform,
 * and the admin panel stays reachable so staff can always switch it back.
 */

export const SITE_MODES = ['LIVE', 'LAUNCHING', 'MAINTENANCE'] as const;
export type SiteMode = (typeof SITE_MODES)[number];
export const siteModeSchema = z.enum(SITE_MODES);
export const SITE_MODE_LABELS: Record<SiteMode, string> = {
  LIVE: 'Live',
  LAUNCHING: 'Launching soon',
  MAINTENANCE: 'Maintenance',
};

const isoDate = z.iso.datetime({ offset: true });

export const siteAccessSettingsSchema = z.object({
  mode: siteModeSchema,
  /** LAUNCHING: when the site opens for everyone. */
  launchAt: isoDate.nullable(),
  /** MAINTENANCE: when it is expected back (shown as a countdown); null = no time given. */
  maintenanceUntil: isoDate.nullable(),
  /** A short line under the title of the closed page. */
  message: z.string().max(300).nullable(),
});
export type SiteAccessSettings = z.infer<typeof siteAccessSettingsSchema>;

/** With no settings saved, the site is simply live. */
export const DEFAULT_SITE_ACCESS_SETTINGS: SiteAccessSettings = {
  mode: 'LIVE',
  launchAt: null,
  maintenanceUntil: null,
  message: null,
};

export const updateSiteAccessSettingsSchema = z
  .object({
    mode: siteModeSchema,
    launchAt: isoDate.nullable(),
    maintenanceUntil: isoDate.nullable(),
    message: singleLineField('Message', 300).nullable(),
  })
  .partial()
  .strict()
  .refine((value) => Object.keys(value).length > 0, { message: 'Nothing to change' });
export type UpdateSiteAccessSettings = z.output<typeof updateSiteAccessSettingsSchema>;

/** What the website asks before showing a page. Public: it holds nothing secret. */
export const siteStatusSchema = z.object({
  /** The mode in force now: LAUNCHING turns into LIVE once `launchAt` has passed. */
  mode: siteModeSchema,
  /** Whether this visitor gets the platform (the site is live, or their IP is allowed). */
  open: z.boolean(),
  /** Whether the IP asked about is on the allowed list. */
  allowed: z.boolean(),
  launchAt: isoDate.nullable(),
  maintenanceUntil: isoDate.nullable(),
  message: z.string().nullable(),
  /** The server's clock, so a countdown does not depend on the visitor's clock being right. */
  now: isoDate,
});
export type SiteStatus = z.infer<typeof siteStatusSchema>;

// ── IP addresses and ranges ──────────────────────────────────────────────────────────────────────

interface ParsedIp {
  version: 4 | 6;
  value: bigint;
}

function parseIpv4(input: string): bigint | null {
  const parts = input.split('.');
  if (parts.length !== 4) return null;
  let value = 0n;
  for (const part of parts) {
    if (!/^\d{1,3}$/.test(part)) return null;
    const octet = Number(part);
    if (octet > 255) return null;
    value = (value << 8n) | BigInt(octet);
  }
  return value;
}

function parseIpv6(input: string): bigint | null {
  let text = input;
  // An embedded IPv4 tail (::ffff:1.2.3.4) becomes two hextets.
  const lastColon = text.lastIndexOf(':');
  if (text.slice(lastColon + 1).includes('.')) {
    const v4 = parseIpv4(text.slice(lastColon + 1));
    if (v4 === null) return null;
    text = `${text.slice(0, lastColon + 1)}${(v4 >> 16n).toString(16)}:${(v4 & 0xffffn).toString(16)}`;
  }
  const halves = text.split('::');
  if (halves.length > 2) return null;
  const head = halves[0] ? halves[0].split(':') : [];
  const tail = halves.length === 2 && halves[1] ? halves[1].split(':') : [];
  const missing = 8 - head.length - tail.length;
  if (halves.length === 2 ? missing < 1 : missing !== 0) return null;
  const groups = [...head, ...Array<string>(halves.length === 2 ? missing : 0).fill('0'), ...tail];
  let value = 0n;
  for (const group of groups) {
    if (!/^[0-9a-f]{1,4}$/i.test(group)) return null;
    value = (value << 16n) | BigInt(parseInt(group, 16));
  }
  return value;
}

const V4_MAPPED_PREFIX = 0xffffn << 32n;

/**
 * Reads an IPv4 or IPv6 address. An IPv4 address written as IPv6 (`::ffff:1.2.3.4`, how many
 * servers report IPv4 visitors) is read as the IPv4 address, so either spelling matches.
 */
export function parseIp(input: string): ParsedIp | null {
  const text =
    input
      .trim()
      .replace(/^\[|\]$/g, '')
      .split('%')[0] ?? '';
  if (!text) return null;
  if (!text.includes(':')) {
    const v4 = parseIpv4(text);
    return v4 === null ? null : { version: 4, value: v4 };
  }
  const v6 = parseIpv6(text);
  if (v6 === null) return null;
  if (v6 >> 32n === V4_MAPPED_PREFIX >> 32n) return { version: 4, value: v6 & 0xffffffffn };
  return { version: 6, value: v6 };
}

function formatIp({ version, value }: ParsedIp): string {
  if (version === 4) {
    return [24n, 16n, 8n, 0n].map((shift) => String((value >> shift) & 0xffn)).join('.');
  }
  const groups = Array.from({ length: 8 }, (_, i) =>
    ((value >> BigInt((7 - i) * 16)) & 0xffffn).toString(16),
  );
  // Shorten the longest run of zero groups to "::".
  let bestStart = -1;
  let bestLength = 0;
  for (let i = 0; i < 8;) {
    if (groups[i] !== '0') {
      i += 1;
      continue;
    }
    let j = i;
    while (j < 8 && groups[j] === '0') j += 1;
    if (j - i > bestLength && j - i > 1) {
      bestStart = i;
      bestLength = j - i;
    }
    i = j;
  }
  if (bestStart === -1) return groups.join(':');
  const head = groups.slice(0, bestStart).join(':');
  const tail = groups.slice(bestStart + bestLength).join(':');
  return `${head}::${tail}`;
}

export interface IpRule {
  version: 4 | 6;
  /** The network address (host bits cleared). */
  network: bigint;
  prefix: number;
}

/**
 * Reads an allowed-list entry: one address (`49.36.12.7`, `2405:201::1`) or a range in CIDR form
 * (`49.36.12.0/24`, `2405:201:abcd::/64`). Null when it is neither.
 */
export function parseIpRule(input: string): IpRule | null {
  const [address = '', prefixText, extra] = input.trim().split('/');
  if (extra !== undefined) return null;
  const ip = parseIp(address);
  if (!ip) return null;
  const bits = ip.version === 4 ? 32 : 128;
  let prefix = bits;
  if (prefixText !== undefined) {
    if (!/^\d{1,3}$/.test(prefixText)) return null;
    prefix = Number(prefixText);
    // An IPv4 address typed as ::ffff:a.b.c.d/120 keeps its meaning.
    if (ip.version === 4 && address.includes(':')) prefix -= 96;
    if (prefix < 0 || prefix > bits) return null;
  }
  const hostBits = BigInt(bits - prefix);
  const network = (ip.value >> hostBits) << hostBits;
  return { version: ip.version, network, prefix };
}

/** The canonical spelling of an entry, so the same address is never stored twice. */
export function formatIpRule(rule: IpRule): string {
  const bits = rule.version === 4 ? 32 : 128;
  const address = formatIp({ version: rule.version, value: rule.network });
  return rule.prefix === bits ? address : `${address}/${rule.prefix}`;
}

export function ipMatchesRule(ip: string, rule: IpRule): boolean {
  const parsed = parseIp(ip);
  if (!parsed || parsed.version !== rule.version) return false;
  const hostBits = BigInt((rule.version === 4 ? 32 : 128) - rule.prefix);
  return parsed.value >> hostBits === rule.network >> hostBits;
}

const ipRuleField = z
  .string()
  .trim()
  .min(1, 'Enter an IP address')
  .max(50)
  .refine((value) => parseIpRule(value) !== null, {
    message: 'Enter an IP address (49.36.12.7) or a range (49.36.12.0/24)',
  })
  .meta({ example: '49.36.12.7' });

export const siteAccessIpSchema = z.object({
  id: z.string(),
  /** An address or a CIDR range, in canonical form. */
  address: z.string(),
  label: z.string().nullable(),
  createdAt: isoDate,
  createdBy: z.object({ id: z.string(), name: z.string() }).nullable(),
});
export type SiteAccessIp = z.infer<typeof siteAccessIpSchema>;

export const createSiteAccessIpSchema = z
  .object({
    address: ipRuleField,
    label: singleLineField('Label', 80).optional(),
  })
  .strict();
export type CreateSiteAccessIp = z.output<typeof createSiteAccessIpSchema>;

/** The admin screen: the settings and the allowed list together. */
export const adminSiteAccessSchema = z.object({
  settings: siteAccessSettingsSchema,
  ips: z.array(siteAccessIpSchema),
});
export type AdminSiteAccess = z.infer<typeof adminSiteAccessSchema>;

// ── Early access requests ────────────────────────────────────────────────────────────────────────

/**
 * "Request early access" on the closed page. The visitor sends who they are; staff see it in
 * Admin → Site access with the visitor's IP and approve it (the IP joins the allowed list, so
 * the site opens for them) or decline it. The IP is the one the website's gate checks (the page
 * reads it from the website's /site-ip), so an approval opens exactly what the gate tests.
 */
export const SITE_ACCESS_REQUEST_STATUSES = ['PENDING', 'APPROVED', 'REJECTED'] as const;
export type SiteAccessRequestStatus = (typeof SITE_ACCESS_REQUEST_STATUSES)[number];
export const siteAccessRequestStatusSchema = z.enum(SITE_ACCESS_REQUEST_STATUSES);

export const createSiteAccessRequestSchema = z
  .object({
    /** The visitor's IP as the website sees it. */
    ip: z
      .string()
      .trim()
      .max(64)
      .refine((value) => parseIp(value) !== null, { message: 'Could not read your IP address' }),
    name: singleLineField('Name', 80).refine((value) => value.length >= 2, {
      message: 'Enter your name',
    }),
    /** An email or an Indian mobile number (the same rules as the waitlist). */
    contact: singleLineField('Email or mobile', 254),
    reason: singleLineField('Reason', 300).optional(),
  })
  .strict();
export type CreateSiteAccessRequest = z.output<typeof createSiteAccessRequestSchema>;

/** What the visitor's page sees: only its own request, found by its id. */
export const siteAccessRequestReceiptSchema = z.object({
  id: z.string(),
  status: siteAccessRequestStatusSchema,
  /** The address the request is for, canonical form. */
  ip: z.string(),
  /** Set when declined, if staff gave a reason. */
  note: z.string().nullable(),
  createdAt: isoDate,
  decidedAt: isoDate.nullable(),
});
export type SiteAccessRequestReceipt = z.infer<typeof siteAccessRequestReceiptSchema>;

export const adminSiteAccessRequestSchema = siteAccessRequestReceiptSchema.extend({
  name: z.string(),
  contact: z.string(),
  reason: z.string().nullable(),
  /** The browser, trimmed: helps tell two requests from one address apart. */
  userAgent: z.string().nullable(),
  /** Whether this address is on the allowed list right now. */
  allowedNow: z.boolean(),
  decidedBy: z.object({ id: z.string(), name: z.string() }).nullable(),
});
export type AdminSiteAccessRequest = z.infer<typeof adminSiteAccessRequestSchema>;

export const adminSiteAccessRequestsQuerySchema = z.object({
  status: siteAccessRequestStatusSchema.optional(),
});
export type AdminSiteAccessRequestsQuery = z.output<typeof adminSiteAccessRequestsQuerySchema>;

export const approveSiteAccessRequestSchema = z
  .object({
    /**
     * Allow the visitor's whole network (/24 for IPv4, /64 for IPv6) instead of the one address.
     * Mobile data and home routers often change the last part of the address.
     */
    network: z.boolean().optional(),
  })
  .strict()
  .optional();
export type ApproveSiteAccessRequest = z.output<typeof approveSiteAccessRequestSchema>;

export const rejectSiteAccessRequestSchema = z
  .object({ note: singleLineField('Note', 300).optional() })
  .strict()
  .optional();
export type RejectSiteAccessRequest = z.output<typeof rejectSiteAccessRequestSchema>;

/** The canonical spelling of one address ("::ffff:1.2.3.4" → "1.2.3.4"). */
export function canonicalIp(input: string): string | null {
  const ip = parseIp(input);
  return ip ? formatIp(ip) : null;
}

/** The visitor's network as an allowed-list range: a.b.c.0/24, or the IPv6 /64. */
export function networkOf(input: string): string | null {
  const ip = parseIp(input);
  if (!ip) return null;
  const prefix = ip.version === 4 ? 24 : 64;
  const rule = parseIpRule(`${formatIp(ip)}/${prefix}`);
  return rule ? formatIpRule(rule) : null;
}
