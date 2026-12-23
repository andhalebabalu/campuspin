'use client';

import { ApiClientError } from '@platform/api-client';
import {
  QUICK_PRINT_FILE_TTL_MINUTES,
  fileSizeLabel,
  quickPrintCountdown,
  type BusinessListing,
  type BusinessQuickPrintSession,
  type OwnerQrCode,
  type QuickPrintFile,
} from '@platform/contracts';
import { useCallback, useEffect, useRef, useState } from 'react';
import { EmptyState } from '@/components/shared/empty-state';
import { ErrorState } from '@/components/shared/error-state';
import { Skeleton } from '@/components/shared/skeleton';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { Icon } from '@/components/ui/icon';
import { useToast } from '@/components/ui/toast';
import { openPrivateFile } from '@/features/files/private-file';
import { ordersService } from '@/services/orders.service';
import { quickPrintService } from '@/services/quick-print.service';
import { downloadDataUrl, printCards, renderQrCard } from '../lib/qr-card';
import { NotLiveNote, PlacePicker } from './place-picker';

/** The inbox refreshes this often while the page is visible: new files show up within seconds. */
const POLL_MS = 5_000;
/** Below this, the countdown turns red. */
const SOON_MS = 5 * 60_000;

const errorText = (caught: unknown, fallback: string) =>
  caught instanceof ApiClientError ? caught.message : fallback;

const timeFormat = new Intl.DateTimeFormat('en-IN', { hour: 'numeric', minute: '2-digit' });

/**
 * Prints a file in a hidden frame, so the shop never has to save it. PDFs print through the
 * browser's own PDF viewer; photos are fitted to one page.
 */
function printBlob(blob: Blob, contentType: string): void {
  const url = URL.createObjectURL(blob);
  const frame = document.createElement('iframe');
  frame.setAttribute('aria-hidden', 'true');
  frame.style.cssText = 'position:fixed;right:0;bottom:0;width:0;height:0;border:0;';
  const cleanUp = () => {
    frame.remove();
    URL.revokeObjectURL(url);
  };
  frame.onload = () => {
    const win = frame.contentWindow;
    if (!win) return cleanUp();
    win.focus();
    // The PDF viewer needs a moment after load before it can print.
    setTimeout(
      () => {
        win.print();
        setTimeout(cleanUp, 60_000);
      },
      contentType === 'application/pdf' ? 400 : 50,
    );
  };
  if (contentType === 'application/pdf') {
    frame.src = url;
  } else {
    frame.srcdoc = `<!doctype html><html><head><style>@page{margin:8mm}html,body{margin:0;height:100%}img{display:block;max-width:100%;max-height:100vh;margin:0 auto;object-fit:contain}</style></head><body><img src="${url}" alt=""></body></html>`;
  }
  document.body.appendChild(frame);
}

function FileMeta({ file }: { file: QuickPrintFile }) {
  const kind =
    file.contentType === 'application/pdf'
      ? `PDF${file.pageCount ? ` · ${file.pageCount} page${file.pageCount === 1 ? '' : 's'}` : ''}`
      : file.contentType === 'image/png'
        ? 'PNG'
        : 'JPG';
  return (
    <span>
      {kind} · {fileSizeLabel(file.sizeBytes)}
    </span>
  );
}

function Countdown({ file, now }: { file: QuickPrintFile; now: number }) {
  if (file.status === 'DELETED') {
    const by =
      file.deletedBy === 'STUDENT'
        ? 'by the student'
        : file.deletedBy === 'SHOP'
          ? 'by you'
          : 'after an hour';
    return <span className="text-muted">Deleted {by}</span>;
  }
  const left = new Date(file.expiresAt).getTime() - now;
  return (
    <span
      className={`inline-flex items-center gap-1 tabular-nums ${left < SOON_MS ? 'font-semibold text-danger-600' : 'text-body'}`}
    >
      <Icon name="clock" className="size-3.5" />
      Deletes in {quickPrintCountdown(file.expiresAt, new Date(now))}
    </span>
  );
}

interface Preview {
  file: QuickPrintFile;
  url: string;
  blob: Blob;
}

function FileRow({
  file,
  now,
  busy,
  onPreview,
  onPrint,
  onDownload,
  onPrinted,
  onDelete,
}: {
  file: QuickPrintFile;
  now: number;
  busy: string | null;
  onPreview: () => void;
  onPrint: () => void;
  onDownload: () => void;
  onPrinted: () => void;
  onDelete: () => void;
}) {
  const live = file.status !== 'DELETED';
  return (
    <li
      className={`flex flex-col gap-3 py-3 sm:flex-row sm:items-center sm:justify-between ${live ? '' : 'opacity-60'}`}
    >
      <div className="flex min-w-0 items-start gap-3">
        <span className="flex size-10 shrink-0 items-center justify-center rounded-lg bg-primary-50 text-primary-700">
          <Icon
            name={file.contentType === 'application/pdf' ? 'file' : 'image'}
            className="size-5"
          />
        </span>
        <div className="min-w-0">
          <p className="truncate font-medium text-ink" title={file.fileName}>
            {file.fileName}
          </p>
          <p className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-muted">
            <FileMeta file={file} />
            <Countdown file={file} now={now} />
          </p>
          {live && (
            <div className="mt-1.5 flex flex-wrap gap-1.5">
              {file.allowDownload ? (
                <Badge tone="accent">Download allowed</Badge>
              ) : (
                <Badge>Print only</Badge>
              )}
              {file.status === 'PRINTED' && <Badge tone="success">Printed</Badge>}
            </div>
          )}
        </div>
      </div>
      {live && (
        <div className="flex flex-wrap gap-1.5 sm:justify-end">
          <Button
            size="sm"
            variant="secondary"
            loading={busy === `preview-${file.id}`}
            onClick={onPreview}
          >
            <Icon name="eye" className="size-4" /> Preview
          </Button>
          <Button size="sm" loading={busy === `print-${file.id}`} onClick={onPrint}>
            <Icon name="printer" className="size-4" /> Print
          </Button>
          {file.allowDownload && (
            <Button
              size="sm"
              variant="ghost"
              loading={busy === `download-${file.id}`}
              onClick={onDownload}
            >
              <Icon name="download" className="size-4" /> Download
            </Button>
          )}
          {file.status !== 'PRINTED' && (
            <Button
              size="sm"
              variant="ghost"
              loading={busy === `printed-${file.id}`}
              onClick={onPrinted}
            >
              <Icon name="check" className="size-4" /> Mark printed
            </Button>
          )}
          <Button
            size="sm"
            variant="ghost"
            loading={busy === `delete-${file.id}`}
            onClick={onDelete}
          >
            <Icon name="trash" className="size-4" label={`Delete ${file.fileName}`} />
          </Button>
        </div>
      )}
    </li>
  );
}

/** The shop's Quick Print code for one listing: make it, print it, replace or switch it off. */
function QuickPrintCode({ placeId, placeName }: { placeId: string; placeName: string }) {
  const toast = useToast();
  const [code, setCode] = useState<OwnerQrCode | null | undefined>(undefined);
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState<string | null>(null);
  const [preview, setPreview] = useState<string | null>(null);
  const [reload, setReload] = useState(0);

  useEffect(() => {
    const controller = new AbortController();
    ordersService
      .qrCodes(placeId, controller.signal)
      .then((result) => {
        setCode(result.data.find((item) => item.kind === 'QUICK_PRINT') ?? null);
        setError(null);
      })
      .catch((caught: unknown) => {
        if (!controller.signal.aborted) setError(errorText(caught, 'Could not load the code.'));
      });
    return () => controller.abort();
  }, [placeId, reload]);

  async function run(key: string, action: () => Promise<unknown>, success?: string) {
    setBusy(key);
    try {
      await action();
      if (success) toast.show(success);
      setReload((count) => count + 1);
    } catch (caught) {
      toast.show(errorText(caught, 'Something went wrong.'), 'error');
    } finally {
      setBusy(null);
    }
  }

  const card = (token: string) =>
    renderQrCard({
      token,
      placeName,
      table: 'Quick Print',
      headline: 'Scan & Print',
      subline: 'Scan with the CampusPin app to send PDFs and photos',
    });

  async function show(token: string) {
    setBusy('view');
    try {
      setPreview(await card(token));
    } catch (caught) {
      toast.show(caught instanceof Error ? caught.message : 'Could not draw the code.', 'error');
    } finally {
      setBusy(null);
    }
  }

  return (
    <Card className="flex flex-wrap items-center justify-between gap-4 p-5">
      <div className="flex items-center gap-3">
        <span className="flex size-11 items-center justify-center rounded-xl bg-primary-50 text-primary-700">
          <Icon name="qr" className="size-5" />
        </span>
        <div>
          <p className="font-semibold text-ink">Your Quick Print code</p>
          <p className="max-w-md text-sm text-body">
            Put it on the counter. Students scan it in the CampusPin app and their files appear
            below.
            {code ? ` Scanned ${code.scanCount} times.` : ''}
          </p>
        </div>
      </div>
      {error ? (
        <Button size="sm" variant="secondary" onClick={() => setReload((count) => count + 1)}>
          <Icon name="refresh" className="size-4" /> Try again
        </Button>
      ) : code === undefined ? (
        <Skeleton className="h-9 w-40" />
      ) : code === null ? (
        <Button
          loading={busy === 'create'}
          onClick={() =>
            void run(
              'create',
              () => ordersService.createQr(placeId, { kind: 'QUICK_PRINT' }),
              'Quick Print code ready: print it for your counter',
            )
          }
        >
          <Icon name="qr" className="size-4" /> Generate Quick Print QR
        </Button>
      ) : (
        <div className="flex flex-col items-end gap-2">
          {code.status !== 'ACTIVE' && <Badge tone="danger">Switched off</Badge>}
          <div className="flex flex-wrap gap-1.5">
            <Button
              size="sm"
              variant="secondary"
              loading={busy === 'view'}
              onClick={() => void show(code.token)}
            >
              View & print
            </Button>
            <Button
              size="sm"
              variant="ghost"
              loading={busy === 'regen'}
              onClick={() => {
                if (!window.confirm('Make a new code? The old print stops working at once.'))
                  return;
                void run(
                  'regen',
                  () => ordersService.regenerateQr(code.id),
                  'New code made: print it',
                );
              }}
            >
              Replace
            </Button>
            <Button
              size="sm"
              variant="ghost"
              loading={busy === 'toggle'}
              onClick={() =>
                void run(
                  'toggle',
                  () => ordersService.setQrEnabled(code.id, code.status !== 'ACTIVE'),
                  code.status === 'ACTIVE'
                    ? 'Quick Print switched off: students cannot send files'
                    : 'Quick Print switched on',
                )
              }
            >
              {code.status === 'ACTIVE' ? 'Switch off' : 'Switch on'}
            </Button>
          </div>
        </div>
      )}

      {preview && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Quick Print QR code"
          className="fixed inset-0 z-50 flex items-center justify-center bg-ink/50 p-4"
          onClick={() => setPreview(null)}
        >
          <div
            className="flex max-h-full flex-col gap-3 overflow-auto rounded-lg bg-surface p-4"
            onClick={(event) => event.stopPropagation()}
          >
            {/* eslint-disable-next-line @next/next/no-img-element -- generated data URL. */}
            <img
              src={preview}
              alt={`Quick Print QR card for ${placeName}`}
              className="w-72 max-w-full"
            />
            <div className="flex flex-wrap gap-2">
              <Button
                size="sm"
                onClick={() => {
                  try {
                    printCards([preview], `${placeName} Quick Print`);
                  } catch (caught) {
                    toast.show(
                      caught instanceof Error ? caught.message : 'Could not print.',
                      'error',
                    );
                  }
                }}
              >
                <Icon name="printer" className="size-4" /> Print
              </Button>
              <Button
                size="sm"
                variant="secondary"
                onClick={() => downloadDataUrl(preview, 'campuspin-quick-print.png')}
              >
                <Icon name="download" className="size-4" /> Download
              </Button>
              <Button size="sm" variant="ghost" onClick={() => setPreview(null)}>
                Close
              </Button>
            </div>
          </div>
        </div>
      )}
    </Card>
  );
}

/**
 * Quick Print for the shop: its code, and the files students sent with it, live. The shop previews
 * and prints them here; it can download one only if the student allowed it. Every file is deleted
 * an hour after it was sent.
 */
export function QuickPrintPanel({ listings }: { listings: BusinessListing[] }) {
  const toast = useToast();
  const [placeId, setPlaceId] = useState('');
  const [loaded, setLoaded] = useState<{
    placeId: string;
    sessions: BusinessQuickPrintSession[];
  } | null>(null);
  const [error, setError] = useState<{ message: string; requestId?: string } | null>(null);
  const [busy, setBusy] = useState<string | null>(null);
  const [preview, setPreview] = useState<Preview | null>(null);
  const [now, setNow] = useState(() => Date.now());
  /** Server clock minus this browser's, so countdowns are right on a wrong local clock. */
  const offset = useRef(0);
  const seen = useRef<Set<string> | null>(null);
  const previewRef = useRef<Preview | null>(null);
  const listing = listings.find((item) => item.id === placeId);
  // Another listing's inbox is never shown while this one loads.
  const sessions = loaded?.placeId === placeId ? loaded.sessions : null;

  const load = useCallback(
    async (signal?: AbortSignal) => {
      if (!placeId) return;
      try {
        const result = await quickPrintService.inbox(placeId, signal);
        offset.current = new Date(result.data.serverTime).getTime() - Date.now();
        const files = result.data.sessions.flatMap((session) =>
          session.files.map((file) => ({ file, session })),
        );
        // Tell the shop about files that arrived since the last refresh (not on the first load).
        if (seen.current) {
          const fresh = files.filter(
            ({ file }) => file.status !== 'DELETED' && !seen.current?.has(file.id),
          );
          if (fresh.length > 0) {
            const first = fresh[0]!;
            toast.show(
              fresh.length === 1
                ? `New file from ${first.session.studentName} (${first.session.code})`
                : `${fresh.length} new files from students`,
            );
          }
        }
        seen.current = new Set(files.map(({ file }) => file.id));
        setLoaded({ placeId, sessions: result.data.sessions });
        setError(null);
      } catch (caught) {
        if (signal?.aborted) return;
        setError(
          caught instanceof ApiClientError
            ? { message: caught.message, requestId: caught.requestId }
            : { message: 'Could not load the files.' },
        );
      }
    },
    [placeId, toast],
  );

  // Poll while the page is visible; refresh at once when it comes back.
  useEffect(() => {
    if (!placeId) return;
    seen.current = null;
    const controller = new AbortController();
    void Promise.resolve().then(() => load(controller.signal));
    const timer = setInterval(() => {
      if (document.visibilityState === 'visible') void load(controller.signal);
    }, POLL_MS);
    const onVisible = () => {
      if (document.visibilityState === 'visible') void load(controller.signal);
    };
    document.addEventListener('visibilitychange', onVisible);
    return () => {
      controller.abort();
      clearInterval(timer);
      document.removeEventListener('visibilitychange', onVisible);
    };
  }, [placeId, load]);

  useEffect(() => {
    previewRef.current = preview;
  }, [preview]);

  // The countdowns tick every second; a file that expires while it is open in the preview closes it.
  useEffect(() => {
    const timer = setInterval(() => {
      const current = Date.now() + offset.current;
      setNow(current);
      const open = previewRef.current;
      if (open && new Date(open.file.expiresAt).getTime() <= current) {
        URL.revokeObjectURL(open.url);
        previewRef.current = null;
        setPreview(null);
        toast.show('That file was deleted: its hour is up.', 'error');
      }
    }, 1000);
    return () => clearInterval(timer);
  }, [toast]);

  const replaceFile = (updated: QuickPrintFile) =>
    setLoaded(
      (current) =>
        current && {
          ...current,
          sessions: current.sessions.map((session) => ({
            ...session,
            files: session.files.map((file) => (file.id === updated.id ? updated : file)),
          })),
        },
    );

  async function act(key: string, action: () => Promise<void>) {
    setBusy(key);
    try {
      await action();
    } catch (caught) {
      toast.show(errorText(caught, 'That did not work. The file may have been deleted.'), 'error');
      void load();
    } finally {
      setBusy(null);
    }
  }

  const openPreview = (file: QuickPrintFile) =>
    act(`preview-${file.id}`, async () => {
      const blob = await quickPrintService.preview(file.id);
      setPreview({ file, blob, url: URL.createObjectURL(blob) });
    });

  const print = (file: QuickPrintFile, blob?: Blob) =>
    act(`print-${file.id}`, async () => {
      printBlob(blob ?? (await quickPrintService.preview(file.id)), file.contentType);
    });

  const download = (file: QuickPrintFile) =>
    act(`download-${file.id}`, () =>
      openPrivateFile(() => quickPrintService.download(file.id), file.fileName),
    );

  const markPrinted = (file: QuickPrintFile) =>
    act(`printed-${file.id}`, async () => {
      replaceFile((await quickPrintService.markPrinted(file.id)).data);
      toast.show(`${file.fileName}: marked printed`);
    });

  const remove = (file: QuickPrintFile) => {
    if (!window.confirm(`Delete ${file.fileName} now? The student sees that it was deleted.`))
      return;
    void act(`delete-${file.id}`, async () => {
      await quickPrintService.remove(file.id);
      if (preview?.file.id === file.id) closePreview();
      toast.show('File deleted');
      await load();
    });
  };

  function closePreview() {
    if (preview) URL.revokeObjectURL(preview.url);
    setPreview(null);
  }

  if (listings.length === 0)
    return (
      <EmptyState
        title="Add a listing first"
        description="Quick Print belongs to one of your listings."
      />
    );

  return (
    <div className="flex flex-col gap-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <ol className="flex flex-wrap gap-x-5 gap-y-1 text-sm text-body">
          <li>
            <span className="font-semibold text-ink">1.</span> Student scans your code
          </li>
          <li>
            <span className="font-semibold text-ink">2.</span> Their files appear here
          </li>
          <li>
            <span className="font-semibold text-ink">3.</span> Preview, print, done
          </li>
        </ol>
        <PlacePicker listings={listings} value={placeId} onChange={setPlaceId} />
      </div>
      <NotLiveNote listing={listing} />

      {placeId && <QuickPrintCode placeId={placeId} placeName={listing?.name ?? ''} />}

      {error ? (
        <ErrorState
          message={error.message}
          requestId={error.requestId}
          onRetry={() => void load()}
        />
      ) : !sessions ? (
        <Skeleton className="h-48 w-full" />
      ) : sessions.length === 0 ? (
        <EmptyState
          title="No files yet"
          description={`When a student scans your Quick Print code and sends files, they appear here within a few seconds. Each file is deleted ${QUICK_PRINT_FILE_TTL_MINUTES} minutes after it was sent.`}
        />
      ) : (
        <div className="flex flex-col gap-4" aria-live="polite">
          {sessions.map((session) => (
            <Card key={session.id} className="flex flex-col gap-1 p-5">
              <div className="flex flex-wrap items-center justify-between gap-2 border-b border-line pb-3">
                <div className="flex items-center gap-3">
                  <span className="rounded-md bg-ink px-2.5 py-1 font-mono text-sm font-bold tracking-wider text-white">
                    {session.code}
                  </span>
                  <span className="font-semibold text-ink">{session.studentName}</span>
                </div>
                <span className="text-xs text-muted">
                  Scanned at {timeFormat.format(new Date(session.createdAt))}
                </span>
              </div>
              <ul className="divide-y divide-line">
                {session.files.map((file) => (
                  <FileRow
                    key={file.id}
                    file={file}
                    now={now}
                    busy={busy}
                    onPreview={() => void openPreview(file)}
                    onPrint={() => void print(file)}
                    onDownload={() => void download(file)}
                    onPrinted={() => void markPrinted(file)}
                    onDelete={() => remove(file)}
                  />
                ))}
              </ul>
            </Card>
          ))}
          <p className="text-xs text-muted">
            Files are kept privately and deleted {QUICK_PRINT_FILE_TTL_MINUTES} minutes after
            upload. “Print only” files cannot be downloaded here; please do not keep copies.
          </p>
        </div>
      )}

      {preview && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={`Preview of ${preview.file.fileName}`}
          className="fixed inset-0 z-50 flex items-center justify-center bg-ink/60 p-4"
          onClick={closePreview}
        >
          <div
            className="flex h-full max-h-[92vh] w-full max-w-4xl flex-col gap-3 rounded-lg bg-surface p-4"
            onClick={(event) => event.stopPropagation()}
          >
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="min-w-0">
                <p className="truncate font-semibold text-ink">{preview.file.fileName}</p>
                <p className="text-xs text-muted">
                  <FileMeta file={preview.file} /> ·{' '}
                  {preview.file.allowDownload ? 'Download allowed' : 'Print only'}
                </p>
              </div>
              <div className="flex flex-wrap gap-2">
                <Button size="sm" onClick={() => void print(preview.file, preview.blob)}>
                  <Icon name="printer" className="size-4" /> Print
                </Button>
                {preview.file.allowDownload && (
                  <Button size="sm" variant="secondary" onClick={() => void download(preview.file)}>
                    <Icon name="download" className="size-4" /> Download
                  </Button>
                )}
                <Button size="sm" variant="ghost" onClick={closePreview}>
                  Close
                </Button>
              </div>
            </div>
            <div className="min-h-0 flex-1 overflow-auto rounded-md border border-line bg-surface-2">
              {preview.file.contentType === 'application/pdf' ? (
                <iframe
                  title={preview.file.fileName}
                  // Hide the viewer's own toolbar (and its save button) for print-only files.
                  src={
                    preview.file.allowDownload ? preview.url : `${preview.url}#toolbar=0&navpanes=0`
                  }
                  className="size-full min-h-[60vh]"
                />
              ) : (
                // eslint-disable-next-line @next/next/no-img-element -- a private blob URL.
                <img
                  src={preview.url}
                  alt={preview.file.fileName}
                  className="mx-auto max-h-full max-w-full object-contain"
                  onContextMenu={(event) => {
                    if (!preview.file.allowDownload) event.preventDefault();
                  }}
                />
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
