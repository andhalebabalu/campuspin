import { checkForUpdate } from '@platform/contracts';
import { useQuery } from '@tanstack/react-query';
import Constants from 'expo-constants';
import * as SplashScreen from 'expo-splash-screen';
import { useCallback, useEffect, type ReactNode } from 'react';
import { BootScreen } from '@/components/boot-screen';
import { useSession } from '@/lib/session';
import { appGateService } from '@/services/app-gate.service';
import { SiteClosedScreen } from './site-closed-screen';
import { UpdateAvailableSheet, UpdateRequiredScreen } from './update';

/** The version in app.json, embedded in the APK at build time. */
const INSTALLED_VERSION = Constants.expoConfig?.version ?? null;

/**
 * Runs before the app itself, the way apps/web/src/proxy.ts runs before every page:
 *
 * 1. An app older than the admin's minimum version shows only "Update required".
 * 2. While CampusPin is launching or in maintenance, the closed screen shows instead of the app,
 *    unless this phone's network (its public IP) is on the admin's allowed list, or a staff
 *    account is signed in. Asked again every minute and when the app comes back to the front.
 * 3. If the status cannot be read the app stays shut and offers a retry (fail closed).
 */
export function AppGate({ children }: { children: ReactNode }) {
  const { app } = useSession();
  const site = useQuery({
    queryKey: ['app-gate', 'site-status'],
    queryFn: ({ signal }) => appGateService.siteStatus(signal).then((result) => result.data),
    staleTime: 30_000,
    refetchInterval: 60_000,
    retry: 2,
  });
  const release = useQuery({
    queryKey: ['app-gate', 'release'],
    queryFn: ({ signal }) => appGateService.release(signal).then((result) => result.data),
    staleTime: 30 * 60_000,
    refetchInterval: 60 * 60_000,
    retry: 1,
  });

  const update =
    INSTALLED_VERSION && release.data ? checkForUpdate(INSTALLED_VERSION, release.data) : 'current';
  const open = app === 'staff' || site.data?.open === true;
  const blocked = update === 'required' || !open;

  // The navigator hides the splash screen when it renders; a gate screen in its place must too.
  useEffect(() => {
    if (blocked) void SplashScreen.hideAsync();
  }, [blocked]);

  const { refetch } = site;
  const retry = useCallback(() => void refetch(), [refetch]);

  if (update === 'required' && release.data && INSTALLED_VERSION) {
    return <UpdateRequiredScreen installed={INSTALLED_VERSION} release={release.data} />;
  }
  if (!open) {
    if (site.data) {
      return <SiteClosedScreen status={site.data} checking={site.isFetching} onRetry={retry} />;
    }
    if (site.isError) {
      return (
        <SiteClosedScreen status={null} unreachable checking={site.isFetching} onRetry={retry} />
      );
    }
    // The first answer is on its way: the same picture as the native splash screen.
    return <BootScreen />;
  }

  return (
    <>
      {children}
      {update === 'available' && release.data && <UpdateAvailableSheet release={release.data} />}
    </>
  );
}
