'use client';

import {
  networkOf,
  type AdminSiteAccessRequest,
  type SiteAccessRequestStatus,
} from '@platform/contracts';
import { useEffect, useState } from 'react';
import { Skeleton } from '@/components/shared/skeleton';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { useToast } from '@/components/ui/toast';
import { siteAccessService } from '@/services/site-access.service';
import { ReasonDialog, errorMessage, type ReasonRequest } from './admin-ui';

/** New requests show up without a reload. */
const POLL_MS = 20_000;

const WHEN = new Intl.DateTimeFormat('en-IN', {
  timeZone: 'Asia/Kolkata',
  day: 'numeric',
  month: 'short',
  hour: 'numeric',
  minute: '2-digit',
});

type View = 'PENDING' | 'DECIDED';

const STATUS_BADGE: Record<SiteAccessRequestStatus, { text: string; tone: string }> = {
  PENDING: { text: 'Waiting', tone: 'bg-amber-50 text-amber-800' },
  APPROVED: { text: 'Approved', tone: 'bg-success-50 text-success-700' },
  REJECTED: { text: 'Declined', tone: 'bg-subtle text-body' },
};

/** "Chrome on Android", "Safari on iPhone": enough to tell two requests from one address apart. */
function deviceOf(userAgent: string | null): string | null {
  if (!userAgent) return null;
  const browser = /Edg\//.test(userAgent)
    ? 'Edge'
    : /OPR\//.test(userAgent)
      ? 'Opera'
      : /Firefox\//.test(userAgent)
        ? 'Firefox'
        : /Chrome\//.test(userAgent)
          ? 'Chrome'
          : /Safari\//.test(userAgent)
            ? 'Safari'
            : null;
  const system = /Android/.test(userAgent)
    ? 'Android'
    : /iPhone|iPad/.test(userAgent)
      ? 'iPhone'
      : /Windows/.test(userAgent)
        ? 'Windows'
        : /Mac OS X/.test(userAgent)
          ? 'Mac'
          : /Linux/.test(userAgent)
            ? 'Linux'
            : null;
  if (browser && system) return `${browser} on ${system}`;
  return browser ?? system ?? userAgent.slice(0, 40);
}

/**
 * Admin → Site access: "Request early access" from the launching page. Approving puts the
 * visitor's address (or their whole network) on the allowed list, which opens the platform for
 * them; their page notices by itself. Declining tells them, with the note if one is given.
 */
export function AccessRequestsPanel({ onAllowed }: { onAllowed: () => void }) {
  const toast = useToast();
  const [view, setView] = useState<View>('PENDING');
  const [items, setItems] = useState<AdminSiteAccessRequest[] | null>(null);
  const [pendingCount, setPendingCount] = useState<number | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [tick, setTick] = useState(0);
  const [busy, setBusy] = useState<string | null>(null);
  const [wholeNetwork, setWholeNetwork] = useState<Record<string, boolean>>({});
  const [declining, setDeclining] = useState<ReasonRequest | null>(null);

  useEffect(() => {
    const controller = new AbortController();
    const load = () =>
      siteAccessService
        .requests(undefined, controller.signal)
        .then((result) => {
          const all = result.data;
          setPendingCount(all.filter((entry) => entry.status === 'PENDING').length);
          setItems(
            all.filter((entry) =>
              view === 'PENDING' ? entry.status === 'PENDING' : entry.status !== 'PENDING',
            ),
          );
          setError(null);
        })
        .catch((caught: unknown) => {
          if (!controller.signal.aborted)
            setError(errorMessage(caught, 'Could not load the requests.'));
        });
    void load();
    const timer = window.setInterval(() => {
      if (document.visibilityState === 'visible') void load();
    }, POLL_MS);
    return () => {
      controller.abort();
      window.clearInterval(timer);
    };
  }, [view, tick]);

  async function approve(entry: AdminSiteAccessRequest) {
    setBusy(entry.id);
    const network = wholeNetwork[entry.id] === true;
    try {
      await siteAccessService.approveRequest(entry.id, network ? { network } : {});
      toast.show(
        network
          ? `${entry.name}'s network (${networkOf(entry.ip)}) can see the platform now.`
          : `${entry.name} (${entry.ip}) can see the platform now.`,
      );
      onAllowed();
      setTick((value) => value + 1);
    } catch (caught) {
      toast.show(errorMessage(caught, 'Could not approve it.'), 'error');
      setTick((value) => value + 1);
    } finally {
      setBusy(null);
    }
  }

  function decline(entry: AdminSiteAccessRequest) {
    setDeclining({
      title: `Decline ${entry.name}?`,
      description: 'They see that the request was not approved, with your note if you write one.',
      confirmLabel: 'Decline',
      required: false,
      danger: true,
      onConfirm: async (note) => {
        await siteAccessService.rejectRequest(entry.id, note ? { note } : {});
        toast.show(`Declined ${entry.name}.`);
        setTick((value) => value + 1);
      },
    });
  }

  return (
    <Card className="flex flex-col gap-4 p-5">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="flex flex-col gap-1">
          <h2 className="font-semibold text-ink">
            Early access requests
            {pendingCount ? (
              <span className="ml-2 rounded-full bg-amber-100 px-2 py-0.5 text-xs font-bold text-amber-800">
                {pendingCount} waiting
              </span>
            ) : null}
          </h2>
          <p className="text-sm text-body">
            Visitors who asked to get in before launch, from the launching page. Approve to add
            their address to the allowed list below; their page opens by itself.
          </p>
        </div>
        <div
          role="tablist"
          aria-label="Requests"
          className="flex gap-1 rounded-lg bg-subtle p-1 text-sm"
        >
          {(['PENDING', 'DECIDED'] as const).map((value) => (
            <button
              key={value}
              type="button"
              role="tab"
              aria-selected={view === value}
              onClick={() => {
                setItems(null);
                setView(value);
              }}
              className={`rounded-md px-3 py-1.5 font-medium ${
                view === value ? 'bg-surface text-ink shadow-sm' : 'text-muted hover:text-ink'
              }`}
            >
              {value === 'PENDING' ? 'Waiting' : 'Decided'}
            </button>
          ))}
        </div>
      </div>

      {error ? (
        <p className="rounded-md bg-danger-50 px-3 py-2 text-sm text-danger-700">
          {error}{' '}
          <button
            type="button"
            className="font-semibold underline"
            onClick={() => setTick((value) => value + 1)}
          >
            Try again
          </button>
        </p>
      ) : items === null ? (
        <Skeleton className="h-24 w-full" />
      ) : items.length === 0 ? (
        <p className="rounded-xl border border-dashed border-line px-4 py-6 text-center text-sm text-muted">
          {view === 'PENDING'
            ? 'No one is waiting. New requests appear here by themselves.'
            : 'Nothing decided yet.'}
        </p>
      ) : (
        <ul className="divide-y divide-line rounded-xl border border-line">
          {items.map((entry) => {
            const badge = STATUS_BADGE[entry.status];
            const device = deviceOf(entry.userAgent);
            const network = networkOf(entry.ip);
            return (
              <li key={entry.id} className="flex flex-col gap-3 px-4 py-4">
                <div className="flex flex-wrap items-start justify-between gap-2">
                  <div className="flex min-w-0 flex-col gap-0.5">
                    <span className="font-semibold text-ink">{entry.name}</span>
                    <span className="text-sm break-all text-body">{entry.contact}</span>
                  </div>
                  <span
                    className={`shrink-0 rounded-full px-2.5 py-0.5 text-xs font-semibold ${badge.tone}`}
                  >
                    {badge.text}
                  </span>
                </div>

                {entry.reason && (
                  <p className="rounded-lg bg-subtle px-3 py-2 text-sm text-body">
                    “{entry.reason}”
                  </p>
                )}

                <p className="flex flex-wrap gap-x-3 gap-y-1 text-xs text-muted">
                  <span>
                    IP <span className="font-mono font-semibold text-ink">{entry.ip}</span>
                  </span>
                  {device && <span>{device}</span>}
                  <span>Asked {WHEN.format(new Date(entry.createdAt))}</span>
                  {entry.allowedNow && entry.status !== 'APPROVED' && (
                    <span className="text-success-700">Already on the allowed list</span>
                  )}
                </p>

                {entry.status !== 'PENDING' && (
                  <p className="text-xs text-muted">
                    {badge.text}
                    {entry.decidedBy ? ` by ${entry.decidedBy.name}` : ''}
                    {entry.decidedAt ? `, ${WHEN.format(new Date(entry.decidedAt))}` : ''}
                    {entry.note ? ` · “${entry.note}”` : ''}
                    {entry.status === 'APPROVED' && !entry.allowedNow
                      ? ' · no longer on the allowed list'
                      : ''}
                  </p>
                )}

                {entry.status !== 'APPROVED' && (
                  <div className="flex flex-wrap items-center gap-x-4 gap-y-2">
                    {network && network !== entry.ip && (
                      <label className="flex items-center gap-2 text-sm text-body">
                        <input
                          type="checkbox"
                          className="size-4"
                          checked={wholeNetwork[entry.id] === true}
                          onChange={(event) =>
                            setWholeNetwork((current) => ({
                              ...current,
                              [entry.id]: event.target.checked,
                            }))
                          }
                        />
                        Whole network <span className="font-mono text-xs">{network}</span>
                      </label>
                    )}
                    <span className="ml-auto flex gap-2">
                      {entry.status === 'PENDING' && (
                        <Button
                          type="button"
                          size="sm"
                          variant="ghost"
                          className="text-danger-700"
                          disabled={busy === entry.id}
                          onClick={() => decline(entry)}
                        >
                          Decline
                        </Button>
                      )}
                      <Button
                        type="button"
                        size="sm"
                        loading={busy === entry.id}
                        onClick={() => void approve(entry)}
                      >
                        {entry.status === 'REJECTED' ? 'Approve after all' : 'Approve'}
                      </Button>
                    </span>
                  </div>
                )}
              </li>
            );
          })}
        </ul>
      )}

      <ReasonDialog request={declining} onClose={() => setDeclining(null)} />
    </Card>
  );
}
