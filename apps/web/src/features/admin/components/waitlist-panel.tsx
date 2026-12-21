'use client';

import type { AdminWaitlist } from '@platform/contracts';
import { useEffect, useState } from 'react';
import { Skeleton } from '@/components/shared/skeleton';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { useToast } from '@/components/ui/toast';
import { waitlistService } from '@/services/waitlist.service';
import { dateFormat, errorMessage } from './admin-ui';

/** One value per line, quoted for a spreadsheet. */
function toCsv(data: AdminWaitlist): string {
  const quote = (value: string | null) => `"${(value ?? '').replace(/"/g, '""')}"`;
  const rows = data.entries.map((entry) =>
    [entry.email, entry.phone, entry.role, entry.city, entry.source, entry.createdAt]
      .map(quote)
      .join(','),
  );
  return ['email,phone,role,city,source,joined_at', ...rows].join('\n');
}

/**
 * Admin → Site access: who asked to be told at launch. Contacts are personal data: they are shown
 * here only, to super admins, and exported on request as a CSV file.
 */
export function WaitlistPanel() {
  const toast = useToast();
  const [data, setData] = useState<AdminWaitlist | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const controller = new AbortController();
    waitlistService
      .adminView(controller.signal)
      .then((result) => setData(result.data))
      .catch((caught: unknown) => {
        if (!controller.signal.aborted)
          setError(errorMessage(caught, 'Could not load the waitlist.'));
      });
    return () => controller.abort();
  }, []);

  function download() {
    if (!data) return;
    const url = URL.createObjectURL(new Blob([toCsv(data)], { type: 'text/csv' }));
    const link = document.createElement('a');
    link.href = url;
    link.download = `campuspin-waitlist-${new Date().toISOString().slice(0, 10)}.csv`;
    link.click();
    URL.revokeObjectURL(url);
    toast.show('Waitlist downloaded.');
  }

  return (
    <Card className="flex flex-col gap-4 p-5">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="flex flex-col gap-1">
          <h2 className="text-base font-bold text-ink">Launch waitlist</h2>
          <p className="text-sm text-muted">
            People who asked to be told when the site opens, from the home page, the launching page
            and the “Get notified” dialog.
          </p>
        </div>
        <Button size="sm" variant="secondary" onClick={download} disabled={!data?.total}>
          Download CSV
        </Button>
      </div>

      {error && <p className="text-sm text-danger-700">{error}</p>}
      {!data && !error && <Skeleton className="h-24 w-full" />}
      {data && (
        <>
          <dl className="grid grid-cols-3 gap-3">
            {(
              [
                ['Total', data.total],
                ['Students', data.students],
                ['Businesses', data.businesses],
              ] as const
            ).map(([label, value]) => (
              <div key={label} className="rounded-lg bg-subtle px-3 py-2">
                <dt className="text-xs text-muted">{label}</dt>
                <dd className="text-xl font-bold text-ink tabular-nums">{value}</dd>
              </div>
            ))}
          </dl>
          {data.entries.length > 0 && (
            <ul className="max-h-72 divide-y divide-line overflow-y-auto rounded-lg border border-line">
              {data.entries.slice(0, 50).map((entry) => (
                <li
                  key={entry.id}
                  className="flex flex-wrap items-center gap-x-3 px-4 py-2 text-sm"
                >
                  <span className="min-w-0 flex-1 truncate font-medium text-ink">
                    {entry.email ?? entry.phone}
                  </span>
                  <span className="text-xs text-muted">
                    {entry.role === 'BUSINESS' ? 'Business' : 'Student'} · {entry.source} ·{' '}
                    {dateFormat.format(new Date(entry.createdAt))}
                  </span>
                </li>
              ))}
            </ul>
          )}
        </>
      )}
    </Card>
  );
}
