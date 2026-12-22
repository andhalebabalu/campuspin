'use client';

import { ApiClientError } from '@platform/api-client';
import { compareVersions, type AppRelease } from '@platform/contracts';
import { useEffect, useState, type FormEvent } from 'react';
import { ErrorState } from '@/components/shared/error-state';
import { Skeleton } from '@/components/shared/skeleton';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { FormAlert } from '@/components/ui/form-alert';
import { Input } from '@/components/ui/input';
import { useToast } from '@/components/ui/toast';
import { ANDROID_APP } from '@/constants/app-download';
import { appReleaseService } from '@/services/app-release.service';
import { AdminHeader, errorMessage } from './admin-ui';

interface FormValues {
  latestVersion: string;
  minimumVersion: string;
  notes: string;
  downloadUrl: string;
}

const toForm = (release: AppRelease): FormValues => ({
  latestVersion: release.latestVersion ?? '',
  minimumVersion: release.minimumVersion ?? '',
  notes: release.notes ?? '',
  downloadUrl: release.downloadUrl ?? '',
});

const orNull = (value: string) => (value.trim() ? value.trim() : null);

/**
 * Super admin: tell installed copies of the Android app that a new version exists. The app is
 * downloaded from the website, so nothing else tells people. Older than "latest" sees a banner;
 * older than "minimum" can only update.
 */
export function AppReleaseScreen() {
  const toast = useToast();
  const [values, setValues] = useState<FormValues | null>(null);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [reload, setReload] = useState(0);
  const [saving, setSaving] = useState(false);
  const [saveError, setSaveError] = useState<{
    message: string;
    fields: Record<string, string>;
  } | null>(null);

  useEffect(() => {
    const controller = new AbortController();
    appReleaseService
      .view(controller.signal)
      .then((result) => {
        setValues(toForm(result.data));
        setLoadError(null);
      })
      .catch((caught: unknown) => {
        if (!controller.signal.aborted)
          setLoadError(errorMessage(caught, 'Could not load the app release.'));
      });
    return () => controller.abort();
  }, [reload]);

  if (loadError) return <ErrorState message={loadError} onRetry={() => setReload((n) => n + 1)} />;
  if (!values) return <Skeleton className="h-96 w-full" />;

  const set = <K extends keyof FormValues>(key: K, value: FormValues[K]) =>
    setValues((current) => (current ? { ...current, [key]: value } : current));

  async function save(event: FormEvent) {
    event.preventDefault();
    if (!values) return;
    setSaving(true);
    setSaveError(null);
    try {
      const result = await appReleaseService.update({
        latestVersion: orNull(values.latestVersion),
        minimumVersion: orNull(values.minimumVersion),
        notes: orNull(values.notes),
        downloadUrl: orNull(values.downloadUrl),
      });
      setValues(toForm(result.data));
      toast.show('Saved. Apps pick it up the next time they open.');
    } catch (caught) {
      const fields =
        caught instanceof ApiClientError && caught.fieldErrors
          ? Object.fromEntries(
              Object.entries(caught.fieldErrors).map(([key, messages]) => [key, messages[0] ?? '']),
            )
          : {};
      setSaveError({ message: errorMessage(caught, 'Could not save.'), fields });
    } finally {
      setSaving(false);
    }
  }

  const behindWebsite =
    values.latestVersion.trim() !== '' &&
    compareVersions(values.latestVersion, ANDROID_APP.version) !== 0;

  return (
    <div>
      <AdminHeader
        title="Mobile app"
        description="When you publish a new APK, record its version here. Installed apps that are older are asked to update (once per version); apps older than the minimum can only update."
      />

      <form onSubmit={(event) => void save(event)} className="flex max-w-3xl flex-col gap-5">
        {saveError && <FormAlert message={saveError.message} />}
        <Card className="flex flex-col gap-4 p-5">
          <div className="grid gap-4 sm:grid-cols-2">
            <Input
              label="Latest version"
              placeholder={ANDROID_APP.version}
              inputMode="decimal"
              value={values.latestVersion}
              onChange={(event) => set('latestVersion', event.target.value)}
              error={saveError?.fields.latestVersion}
              hint="Older apps are asked once to update, and can choose Later. Empty: no update offered."
            />
            <Input
              label="Minimum version (optional)"
              placeholder="1.0.0"
              inputMode="decimal"
              value={values.minimumVersion}
              onChange={(event) => set('minimumVersion', event.target.value)}
              error={saveError?.fields.minimumVersion}
              hint="Older apps show only “Update required”. Use it when old apps would break."
            />
          </div>
          {behindWebsite && (
            <p className="rounded-md bg-amber-50 px-3 py-2 text-sm text-amber-800">
              The download page offers version {ANDROID_APP.version}. Update the APK and
              constants/app-download.ts too, or people will download the old version again.
            </p>
          )}
          <div className="flex flex-col gap-1.5">
            <label htmlFor="release-notes" className="text-sm font-medium text-ink">
              What’s new (optional)
            </label>
            <textarea
              id="release-notes"
              rows={3}
              maxLength={500}
              value={values.notes}
              onChange={(event) => set('notes', event.target.value)}
              placeholder="One or two lines, shown with the update."
              className="rounded-md border border-control bg-surface px-3 py-2 text-sm text-ink placeholder:text-muted"
            />
            {saveError?.fields.notes && (
              <p className="text-sm text-danger-700">{saveError.fields.notes}</p>
            )}
          </div>
          <Input
            label="Download link (optional)"
            type="url"
            placeholder="https://campuspin.online/download"
            value={values.downloadUrl}
            onChange={(event) => set('downloadUrl', event.target.value)}
            error={saveError?.fields.downloadUrl}
            hint="Empty: the website’s download page."
          />
          <div>
            <Button type="submit" loading={saving}>
              Save
            </Button>
          </div>
        </Card>
      </form>
    </div>
  );
}
