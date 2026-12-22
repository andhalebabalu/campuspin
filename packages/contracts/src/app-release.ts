import { z } from 'zod';
import { multiLineField } from './text.js';

/**
 * The Android app is downloaded from the website, not a store, so nothing tells people a new
 * version exists. A super admin records the newest version here, and the oldest one that still
 * works; the app checks on start:
 *
 * - older than `minimumVersion`: it shows only "Update required" (the API changed under it);
 * - older than `latestVersion`: it offers the update once per version ("Later" dismisses it);
 * - otherwise nothing.
 */

/** "1.2.0": three numbers, as in app.json. */
export const appVersionSchema = z
  .string()
  .trim()
  .regex(/^\d{1,4}\.\d{1,4}\.\d{1,4}$/, 'Use three numbers, like 1.2.0')
  .meta({ example: '1.1.0' });

function parts(version: string): [number, number, number] | null {
  const match = /^(\d+)\.(\d+)\.(\d+)/.exec(version.trim());
  return match ? [Number(match[1]), Number(match[2]), Number(match[3])] : null;
}

/** Negative when `a` is older than `b`, zero when equal, positive when newer. Unreadable = 0.0.0. */
export function compareVersions(a: string, b: string): number {
  const left = parts(a) ?? [0, 0, 0];
  const right = parts(b) ?? [0, 0, 0];
  for (let i = 0; i < 3; i += 1) {
    const diff = (left[i] ?? 0) - (right[i] ?? 0);
    if (diff !== 0) return diff;
  }
  return 0;
}

export const appReleaseSchema = z.object({
  /** The newest version people can download; null = no update offered. */
  latestVersion: appVersionSchema.nullable(),
  /** The oldest version that still works; older ones must update. Null = all still work. */
  minimumVersion: appVersionSchema.nullable(),
  /** What changed, shown with the update. */
  notes: z.string().max(500).nullable(),
  /** Where to get it. Null = the website's download page. */
  downloadUrl: z.url({ protocol: /^https?$/ }).nullable(),
});
export type AppRelease = z.infer<typeof appReleaseSchema>;

export const DEFAULT_APP_RELEASE: AppRelease = {
  latestVersion: null,
  minimumVersion: null,
  notes: null,
  downloadUrl: null,
};

export const updateAppReleaseSchema = z
  .object({
    latestVersion: appVersionSchema.nullable(),
    minimumVersion: appVersionSchema.nullable(),
    notes: multiLineField('Notes', 500).nullable(),
    downloadUrl: z.url({ protocol: /^https?$/, error: 'Enter a full link (https://…)' }).nullable(),
  })
  .partial()
  .strict()
  .refine((value) => Object.keys(value).length > 0, { message: 'Nothing to change' });
export type UpdateAppRelease = z.output<typeof updateAppReleaseSchema>;

export type UpdateCheck = 'required' | 'available' | 'current';

/** What an installed version should do with this release. */
export function checkForUpdate(installed: string, release: AppRelease): UpdateCheck {
  if (release.minimumVersion && compareVersions(installed, release.minimumVersion) < 0) {
    return 'required';
  }
  if (release.latestVersion && compareVersions(installed, release.latestVersion) < 0) {
    return 'available';
  }
  return 'current';
}
