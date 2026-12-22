import { describe, expect, it } from 'vitest';
import {
  DEFAULT_APP_RELEASE,
  checkForUpdate,
  compareVersions,
  updateAppReleaseSchema,
} from './app-release.js';

describe('app release', () => {
  it('compares versions number by number, not as text', () => {
    expect(compareVersions('1.0.0', '1.0.0')).toBe(0);
    expect(compareVersions('1.0.9', '1.0.10')).toBeLessThan(0);
    expect(compareVersions('1.10.0', '1.9.9')).toBeGreaterThan(0);
    expect(compareVersions('2.0.0', '10.0.0')).toBeLessThan(0);
  });

  it('offers nothing when no release was recorded', () => {
    expect(checkForUpdate('1.0.0', DEFAULT_APP_RELEASE)).toBe('current');
  });

  it('offers a newer version, and requires one below the minimum', () => {
    const release = { ...DEFAULT_APP_RELEASE, latestVersion: '1.2.0', minimumVersion: '1.1.0' };
    expect(checkForUpdate('1.0.0', release)).toBe('required');
    expect(checkForUpdate('1.1.0', release)).toBe('available');
    expect(checkForUpdate('1.2.0', release)).toBe('current');
    expect(checkForUpdate('1.3.0', release)).toBe('current');
  });

  it('validates what an admin types', () => {
    expect(updateAppReleaseSchema.safeParse({ latestVersion: '1.1.0' }).success).toBe(true);
    expect(updateAppReleaseSchema.safeParse({ latestVersion: 'v1.1' }).success).toBe(false);
    expect(updateAppReleaseSchema.safeParse({ downloadUrl: 'campuspin.online/x' }).success).toBe(
      false,
    );
    expect(updateAppReleaseSchema.safeParse({}).success).toBe(false);
  });
});
