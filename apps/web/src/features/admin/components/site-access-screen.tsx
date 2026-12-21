'use client';

import { ApiClientError } from '@platform/api-client';
import {
  SITE_MODES,
  SITE_MODE_LABELS,
  ipMatchesRule,
  parseIpRule,
  type AdminSiteAccess,
  type SiteAccessIp,
  type SiteMode,
} from '@platform/contracts';
import { useEffect, useState, type FormEvent } from 'react';
import { ErrorState } from '@/components/shared/error-state';
import { Skeleton } from '@/components/shared/skeleton';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { FormAlert } from '@/components/ui/form-alert';
import { Icon, type IconName } from '@/components/ui/icon';
import { Input } from '@/components/ui/input';
import { useToast } from '@/components/ui/toast';
import { siteAccessService } from '@/services/site-access.service';
import { AccessRequestsPanel } from './access-requests-panel';
import { AdminHeader, dateFormat, errorMessage } from './admin-ui';
import { WaitlistPanel } from './waitlist-panel';

const MODE_INFO: Record<SiteMode, { icon: IconName; body: string }> = {
  LIVE: { icon: 'globe', body: 'Everyone sees the platform.' },
  LAUNCHING: {
    icon: 'sparkles',
    body: 'Visitors see "Launching soon" with a countdown. The site opens by itself at the launch time.',
  },
  MAINTENANCE: {
    icon: 'wrench',
    body: 'Visitors see "Back soon" until you switch it back. Optional countdown to a time.',
  },
};

const IST = new Intl.DateTimeFormat('en-IN', {
  timeZone: 'Asia/Kolkata',
  dateStyle: 'long',
  timeStyle: 'short',
});

/** ISO → the value of a `datetime-local` field, in this browser's time zone. */
function toLocalInput(iso: string | null): string {
  if (!iso) return '';
  const date = new Date(iso);
  const local = new Date(date.getTime() - date.getTimezoneOffset() * 60_000);
  return local.toISOString().slice(0, 16);
}

/** A `datetime-local` value (this browser's time zone) → ISO, or null when empty. */
function fromLocalInput(value: string): string | null {
  if (!value) return null;
  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? null : date.toISOString();
}

const hasPassed = (iso: string) => new Date(iso).getTime() <= Date.now();

function timeLeft(iso: string): string {
  const ms = new Date(iso).getTime() - Date.now();
  if (ms <= 0) return 'time passed';
  const days = Math.floor(ms / 86_400_000);
  const hours = Math.floor((ms % 86_400_000) / 3_600_000);
  return days > 0
    ? `in ${days} d ${hours} h`
    : `in ${hours} h ${Math.floor((ms % 3_600_000) / 60_000)} min`;
}

interface FormValues {
  mode: SiteMode;
  launchAt: string;
  maintenanceUntil: string;
  message: string;
}

const toForm = (data: AdminSiteAccess): FormValues => ({
  mode: data.settings.mode,
  launchAt: toLocalInput(data.settings.launchAt),
  maintenanceUntil: toLocalInput(data.settings.maintenanceUntil),
  message: data.settings.message ?? '',
});

/**
 * Super admin: whether the site is live, launching (countdown page) or in maintenance, and the IP
 * addresses that see the real platform meanwhile. The admin panel itself always stays reachable.
 */
export function SiteAccessScreen() {
  const toast = useToast();
  const [data, setData] = useState<AdminSiteAccess | null>(null);
  const [values, setValues] = useState<FormValues | null>(null);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [reload, setReload] = useState(0);
  const [saving, setSaving] = useState(false);
  const [saveError, setSaveError] = useState<{
    message: string;
    fields: Record<string, string>;
  } | null>(null);
  const [myIp, setMyIp] = useState<string | null | undefined>(undefined);

  useEffect(() => {
    const controller = new AbortController();
    siteAccessService
      .view(controller.signal)
      .then((result) => {
        setData(result.data);
        setValues(toForm(result.data));
        setLoadError(null);
      })
      .catch((caught: unknown) => {
        if (!controller.signal.aborted)
          setLoadError(errorMessage(caught, 'Could not load site access.'));
      });
    siteAccessService
      .myIp(controller.signal)
      .then(setMyIp)
      .catch(() => {
        if (!controller.signal.aborted) setMyIp(null);
      });
    return () => controller.abort();
  }, [reload]);

  if (loadError) return <ErrorState message={loadError} onRetry={() => setReload((n) => n + 1)} />;
  if (!data || !values) return <Skeleton className="h-96 w-full" />;

  const set = <K extends keyof FormValues>(key: K, value: FormValues[K]) =>
    setValues((current) => (current ? { ...current, [key]: value } : current));

  async function save(event: FormEvent) {
    event.preventDefault();
    if (!values) return;
    setSaving(true);
    setSaveError(null);
    try {
      const result = await siteAccessService.update({
        mode: values.mode,
        launchAt: fromLocalInput(values.launchAt),
        maintenanceUntil: fromLocalInput(values.maintenanceUntil),
        message: values.message.trim() ? values.message.trim() : null,
      });
      setData(result.data);
      setValues(toForm(result.data));
      toast.show(
        result.data.settings.mode === 'LIVE'
          ? 'Saved. The site is live for everyone.'
          : 'Saved. Visitors who are not on the list see the closed page within a few seconds.',
      );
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

  const saved = data.settings;
  const launched = saved.mode === 'LAUNCHING' && saved.launchAt && hasPassed(saved.launchAt);
  const state =
    saved.mode === 'LIVE' || launched
      ? { tone: 'bg-success-50 text-success-700', text: 'Live: everyone sees the platform.' }
      : saved.mode === 'LAUNCHING' && saved.launchAt
        ? {
            tone: 'bg-primary-50 text-primary-800',
            text: `Launching soon: opens ${IST.format(new Date(saved.launchAt))} IST (${timeLeft(saved.launchAt)}).`,
          }
        : {
            tone: 'bg-amber-50 text-amber-800',
            text: 'Maintenance: visitors see "Back soon".',
          };

  return (
    <div>
      <AdminHeader
        title="Site access"
        description="Open the site to everyone, or show a launching or maintenance page to everyone but the addresses you allow. This admin panel always stays reachable."
      />

      <div className="flex max-w-3xl flex-col gap-6">
        <div
          className={`flex flex-wrap items-center justify-between gap-3 rounded-xl px-4 py-3 text-sm font-medium ${state.tone}`}
        >
          <span>{state.text}</span>
          <span className="flex flex-wrap gap-2">
            <a
              href="/site-closed?preview=launching"
              target="_blank"
              rel="noopener"
              className="inline-flex items-center gap-1.5 rounded-lg bg-white/70 px-3 py-1.5 text-xs font-semibold text-ink hover:bg-white"
            >
              <Icon name="eye" className="size-3.5" /> Preview launching page
            </a>
            <a
              href="/site-closed?preview=maintenance"
              target="_blank"
              rel="noopener"
              className="inline-flex items-center gap-1.5 rounded-lg bg-white/70 px-3 py-1.5 text-xs font-semibold text-ink hover:bg-white"
            >
              <Icon name="eye" className="size-3.5" /> Preview maintenance page
            </a>
          </span>
        </div>

        <form onSubmit={(event) => void save(event)} className="flex flex-col gap-5">
          {saveError && <FormAlert message={saveError.message} />}
          <Card className="flex flex-col gap-4 p-5">
            <fieldset className="grid gap-3 sm:grid-cols-3">
              <legend className="mb-3 font-semibold text-ink">Mode</legend>
              {SITE_MODES.map((mode) => {
                const active = values.mode === mode;
                return (
                  <label
                    key={mode}
                    className={`flex cursor-pointer flex-col gap-2 rounded-xl border p-4 transition-colors ${
                      active
                        ? 'border-primary-500 bg-primary-50/60 ring-1 ring-primary-500'
                        : 'border-line hover:bg-subtle'
                    }`}
                  >
                    <span className="flex items-center gap-2">
                      <input
                        type="radio"
                        name="mode"
                        className="size-4"
                        checked={active}
                        onChange={() => set('mode', mode)}
                      />
                      <Icon name={MODE_INFO[mode].icon} className="size-4 text-primary-700" />
                      <span className="font-semibold text-ink">{SITE_MODE_LABELS[mode]}</span>
                    </span>
                    <span className="text-xs leading-relaxed text-body">
                      {MODE_INFO[mode].body}
                    </span>
                  </label>
                );
              })}
            </fieldset>

            {values.mode === 'LAUNCHING' && (
              <Input
                label="Opens at (your time zone)"
                type="datetime-local"
                value={values.launchAt}
                onChange={(event) => set('launchAt', event.target.value)}
                error={saveError?.fields.launchAt}
                hint={
                  fromLocalInput(values.launchAt)
                    ? `${IST.format(new Date(fromLocalInput(values.launchAt) ?? ''))} IST`
                    : 'Required: the countdown runs to this moment.'
                }
              />
            )}
            {values.mode === 'MAINTENANCE' && (
              <Input
                label="Expected back (optional)"
                type="datetime-local"
                value={values.maintenanceUntil}
                onChange={(event) => set('maintenanceUntil', event.target.value)}
                error={saveError?.fields.maintenanceUntil}
                hint="Shows a countdown. The site does not reopen by itself: switch to Live when done."
              />
            )}
            {values.mode !== 'LIVE' && (
              <div className="flex flex-col gap-1.5">
                <label htmlFor="site-message" className="text-sm font-medium text-ink">
                  Message (optional)
                </label>
                <textarea
                  id="site-message"
                  rows={2}
                  maxLength={300}
                  value={values.message}
                  onChange={(event) => set('message', event.target.value)}
                  placeholder="A line under the title. Leave empty for the default text."
                  className="rounded-md border border-control bg-surface px-3 py-2 text-sm text-ink placeholder:text-muted"
                />
                {saveError?.fields.message && (
                  <p className="text-sm text-danger-700">{saveError.fields.message}</p>
                )}
              </div>
            )}
            {values.mode !== 'LIVE' && data.ips.length === 0 && (
              <p className="rounded-md bg-amber-50 px-3 py-2 text-sm text-amber-800">
                No addresses are allowed yet: nobody but this admin panel will see the platform.
              </p>
            )}
            <div>
              <Button type="submit" loading={saving}>
                Save
              </Button>
            </div>
          </Card>
        </form>

        <AccessRequestsPanel
          onAllowed={() => {
            // Only the list changes: the mode form above may hold unsaved edits.
            siteAccessService
              .view()
              .then((result) =>
                setData((current) => (current ? { ...current, ips: result.data.ips } : current)),
              )
              .catch(() => {
                /* the list catches up on the next visit */
              });
          }}
        />

        <AllowedIps
          ips={data.ips}
          myIp={myIp}
          onChange={(ips) => setData((current) => (current ? { ...current, ips } : current))}
        />

        <WaitlistPanel />
      </div>
    </div>
  );
}

function AllowedIps({
  ips,
  myIp,
  onChange,
}: {
  ips: SiteAccessIp[];
  myIp: string | null | undefined;
  onChange: (ips: SiteAccessIp[]) => void;
}) {
  const toast = useToast();
  const [address, setAddress] = useState('');
  const [label, setLabel] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const [removing, setRemoving] = useState<string | null>(null);

  const mine = myIp
    ? ips.find((entry) => {
        const rule = parseIpRule(entry.address);
        return rule ? ipMatchesRule(myIp, rule) : false;
      })
    : undefined;

  async function add(entry: { address: string; label?: string }) {
    setBusy(true);
    setError(null);
    try {
      const result = await siteAccessService.addIp({
        address: entry.address,
        ...(entry.label?.trim() ? { label: entry.label.trim() } : {}),
      });
      onChange([...ips, result.data]);
      setAddress('');
      setLabel('');
      toast.show(`${result.data.address} can see the platform now.`);
    } catch (caught) {
      const fields = caught instanceof ApiClientError ? caught.fieldErrors : undefined;
      setError(fields?.address?.[0] ?? errorMessage(caught, 'Could not add the address.'));
    } finally {
      setBusy(false);
    }
  }

  async function remove(entry: SiteAccessIp) {
    setRemoving(entry.id);
    try {
      await siteAccessService.removeIp(entry.id);
      onChange(ips.filter((other) => other.id !== entry.id));
      toast.show(`${entry.address} removed.`);
    } catch (caught) {
      toast.show(errorMessage(caught, 'Could not remove it.'), 'error');
    } finally {
      setRemoving(null);
    }
  }

  return (
    <Card className="flex flex-col gap-5 p-5">
      <div className="flex flex-col gap-1">
        <h2 className="font-semibold text-ink">Allowed addresses</h2>
        <p className="text-sm text-body">
          Visitors from these IP addresses see the real platform while the site is closed. Add the
          public address of your Wi-Fi (everyone on that Wi-Fi gets in), or a range such as
          49.36.12.0/24.
        </p>
      </div>

      <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl bg-subtle px-4 py-3">
        <span className="text-sm text-body">
          Your address now:{' '}
          <span className="font-mono font-semibold text-ink">
            {myIp === undefined ? '…' : (myIp ?? 'unknown')}
          </span>
          {mine && <span className="ml-2 text-success-700">on the list ({mine.address})</span>}
        </span>
        {myIp && !mine && (
          <Button
            type="button"
            size="sm"
            loading={busy}
            onClick={() => void add({ address: myIp, label: 'Added from the admin panel' })}
          >
            <Icon name="plus" className="size-4" /> Allow my address
          </Button>
        )}
      </div>

      <form
        onSubmit={(event) => {
          event.preventDefault();
          void add({ address, label });
        }}
        className="flex flex-col gap-3 sm:flex-row sm:items-end"
      >
        <div className="flex-1">
          <Input
            label="IP address or range"
            value={address}
            onChange={(event) => setAddress(event.target.value)}
            placeholder="49.36.12.7"
            error={error ?? undefined}
          />
        </div>
        <div className="flex-1">
          <Input
            label="Label (optional)"
            value={label}
            maxLength={80}
            onChange={(event) => setLabel(event.target.value)}
            placeholder="Office Wi-Fi"
          />
        </div>
        <Button type="submit" variant="secondary" loading={busy} className="sm:mb-[1px]">
          Add
        </Button>
      </form>

      {ips.length === 0 ? (
        <p className="rounded-xl border border-dashed border-line px-4 py-6 text-center text-sm text-muted">
          No addresses yet.
        </p>
      ) : (
        <ul className="divide-y divide-line rounded-xl border border-line">
          {ips.map((entry) => (
            <li key={entry.id} className="flex flex-wrap items-center gap-3 px-4 py-3">
              <span className="flex min-w-0 flex-1 flex-col">
                <span className="truncate font-mono text-sm font-semibold text-ink">
                  {entry.address}
                </span>
                <span className="truncate text-xs text-muted">
                  {entry.label ? `${entry.label} · ` : ''}
                  {entry.createdBy ? `${entry.createdBy.name}, ` : ''}
                  {dateFormat.format(new Date(entry.createdAt))}
                </span>
              </span>
              <Button
                type="button"
                size="sm"
                variant="ghost"
                loading={removing === entry.id}
                onClick={() => void remove(entry)}
                aria-label={`Remove ${entry.address}`}
                className="text-danger-700"
              >
                Remove
              </Button>
            </li>
          ))}
        </ul>
      )}
    </Card>
  );
}
