'use client';

import { ApiClientError } from '@platform/api-client';
import { waitlistContactError, type SiteAccessRequestReceipt } from '@platform/contracts';
import { useEffect, useId, useState, type FormEvent } from 'react';
import { Icon } from '@/components/ui/icon';
import { siteAccessService } from '@/services/site-access.service';

/** The id of the request this browser sent: only that id can read the request back. */
const REQUEST_KEY = 'cp-early-access-request';
/** Set once the page reloaded itself after an approval, so it never reloads in a loop. */
const RELOADED_KEY = 'cp-early-access-reloaded';
/** How often a waiting page asks whether staff decided. */
const POLL_MS = 10_000;
/**
 * The website's gate keeps a visitor's answer for 15 seconds (src/proxy.ts): reload a little
 * after that, or the page would still be the closed one.
 */
const OPEN_DELAY_MS = 16_000;

function storage(action: (store: Storage) => string | null | void): string | null {
  try {
    return action(window.localStorage) ?? null;
  } catch {
    return null; // storage blocked: nothing remembered, the form still works
  }
}

type Phase =
  | { kind: 'loading' }
  | { kind: 'closed' }
  | { kind: 'form' }
  | { kind: 'sent'; receipt: SiteAccessRequestReceipt };

/**
 * "Request early access" on the launching page. The visitor leaves a name and an email or mobile
 * number; the request reaches Admin → Site access with the visitor's IP address, as the website's
 * gate sees it. Nothing opens until staff approve it; this page then opens the platform by itself.
 */
export function EarlyAccessRequest() {
  const [phase, setPhase] = useState<Phase>({ kind: 'loading' });
  const [ip, setIp] = useState<string | null | undefined>(undefined);
  const [opening, setOpening] = useState(false);

  // Where this browser left off: its request (if any) and its address now.
  useEffect(() => {
    const controller = new AbortController();
    siteAccessService
      .myIp(controller.signal)
      .then(setIp)
      .catch(() => {
        if (!controller.signal.aborted) setIp(null);
      });
    const storedId = storage((store) => store.getItem(REQUEST_KEY));
    const restore = storedId
      ? siteAccessService
          .accessRequest(storedId, controller.signal)
          .then((result) => setPhase({ kind: 'sent', receipt: result.data }))
      : Promise.reject(new Error('none'));
    restore.catch(() => {
      if (controller.signal.aborted) return;
      if (storedId) storage((store) => store.removeItem(REQUEST_KEY));
      setPhase({ kind: 'closed' });
    });
    return () => controller.abort();
  }, []);

  const receipt = phase.kind === 'sent' ? phase.receipt : null;
  const waiting = receipt?.status === 'PENDING';

  // While waiting: ask again every few seconds, but only while the page is on screen.
  useEffect(() => {
    if (!waiting || !receipt) return;
    const controller = new AbortController();
    const check = () => {
      if (document.visibilityState !== 'visible') return;
      siteAccessService
        .accessRequest(receipt.id, controller.signal)
        .then((result) => {
          if (result.data.status !== 'PENDING') setPhase({ kind: 'sent', receipt: result.data });
        })
        .catch(() => {
          /* offline for a moment: the next tick tries again */
        });
    };
    const timer = window.setInterval(check, POLL_MS);
    document.addEventListener('visibilitychange', check);
    return () => {
      controller.abort();
      window.clearInterval(timer);
      document.removeEventListener('visibilitychange', check);
    };
  }, [waiting, receipt]);

  // Approved for the address this browser has now: open the platform, once.
  const approvedHere = receipt?.status === 'APPROVED' && (!ip || ip === receipt.ip);
  useEffect(() => {
    if (!approvedHere || !receipt) return;
    const key = `${RELOADED_KEY}:${receipt.id}`;
    if (storage((store) => store.getItem(key))) return;
    const timer = window.setTimeout(() => {
      storage((store) => store.setItem(key, '1'));
      setOpening(true);
      window.location.reload();
    }, OPEN_DELAY_MS);
    return () => window.clearTimeout(timer);
  }, [approvedHere, receipt]);

  function startOver() {
    storage((store) => store.removeItem(REQUEST_KEY));
    setPhase({ kind: 'form' });
  }

  if (phase.kind === 'loading') return <div className="min-h-11" aria-hidden="true" />;

  if (phase.kind === 'closed')
    return (
      <button
        type="button"
        onClick={() => setPhase({ kind: 'form' })}
        className="inline-flex items-center gap-1.5 text-sm font-semibold text-brand-hover underline-offset-4 hover:underline"
      >
        <Icon name="shield" className="size-4" />
        Need in before launch? Request early access
      </button>
    );

  if (phase.kind === 'form')
    return (
      <RequestForm
        ip={ip}
        onCancel={() => setPhase({ kind: 'closed' })}
        onSent={(sent) => {
          storage((store) => store.setItem(REQUEST_KEY, sent.id));
          setPhase({ kind: 'sent', receipt: sent });
        }}
      />
    );

  const sent = phase.receipt;
  if (sent.status === 'APPROVED') {
    if (!approvedHere)
      return (
        <StatusCard tone="warn" icon="alert" title="Your address has changed">
          Access was approved for <Mono>{sent.ip}</Mono>, but you are on <Mono>{ip}</Mono> now (a
          new Wi-Fi or mobile data). Switch back to that network, or{' '}
          <TextButton onClick={startOver}>ask again for this address</TextButton>.
        </StatusCard>
      );
    return (
      <StatusCard tone="good" icon="check" title="You’re in.">
        {opening
          ? 'Opening CampusPin…'
          : 'Access approved for this address. CampusPin opens here in a few seconds.'}{' '}
        <TextButton onClick={() => window.location.reload()}>Open now</TextButton>
      </StatusCard>
    );
  }

  if (sent.status === 'REJECTED')
    return (
      <StatusCard tone="muted" icon="info" title="Not approved this time">
        {sent.note ? <>“{sent.note}” </> : null}
        You can still use the form above to hear from us the moment CampusPin opens for everyone.{' '}
        <TextButton onClick={startOver}>Send a new request</TextButton>
      </StatusCard>
    );

  return (
    <StatusCard tone="wait" icon="clock" title="Request sent. Waiting for approval.">
      For the address <Mono>{sent.ip}</Mono>. Keep this page open: it opens CampusPin by itself as
      soon as your request is approved. You can also come back later on the same Wi-Fi or network.
    </StatusCard>
  );
}

function RequestForm({
  ip,
  onSent,
  onCancel,
}: {
  ip: string | null | undefined;
  onSent: (receipt: SiteAccessRequestReceipt) => void;
  onCancel: () => void;
}) {
  const formId = useId();
  const [name, setName] = useState('');
  const [contact, setContact] = useState('');
  const [reason, setReason] = useState('');
  const [errors, setErrors] = useState<{ name?: string; contact?: string; form?: string }>({});
  const [submitting, setSubmitting] = useState(false);

  function check(): typeof errors {
    const found: typeof errors = {};
    if (name.trim().length < 2) found.name = 'Enter your name.';
    const contactError = waitlistContactError(contact);
    if (contactError) found.contact = contactError;
    if (!ip) found.form = 'We could not read your network address. Reload the page and try again.';
    return found;
  }

  async function submit(event: FormEvent) {
    event.preventDefault();
    const found = check();
    setErrors(found);
    if (Object.keys(found).length > 0 || !ip) return;
    setSubmitting(true);
    try {
      const result = await siteAccessService.requestAccess({
        ip,
        name: name.trim(),
        contact: contact.trim(),
        ...(reason.trim() ? { reason: reason.trim() } : {}),
      });
      onSent(result.data);
    } catch (caught) {
      const fields = caught instanceof ApiClientError ? caught.fieldErrors : undefined;
      setErrors({
        name: fields?.name?.[0],
        contact: fields?.contact?.[0],
        form:
          caught instanceof ApiClientError && caught.status === 429
            ? 'Too many requests from this network. Please wait a few minutes.'
            : fields?.name || fields?.contact
              ? undefined
              : (fields?.ip?.[0] ??
                'Could not reach CampusPin. Check your connection and try again.'),
      });
    } finally {
      setSubmitting(false);
    }
  }

  const field =
    'h-11 w-full rounded-xl border bg-surface px-3.5 text-base text-ink placeholder:text-muted focus-visible:border-brand focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand/30';

  return (
    <form
      onSubmit={(event) => void submit(event)}
      noValidate
      aria-labelledby={`${formId}-title`}
      className="flex w-full flex-col gap-3 rounded-2xl border border-border bg-surface p-4 text-left shadow-sm sm:p-5"
    >
      <div className="flex flex-col gap-1">
        <h3 id={`${formId}-title`} className="font-bold text-ink">
          Request early access
        </h3>
        <p className="text-sm text-muted">
          The team sees your request with your network address
          {ip ? (
            <>
              {' '}
              (<Mono>{ip}</Mono>)
            </>
          ) : null}
          . Once they approve it, CampusPin opens for you on this network.
        </p>
      </div>

      <div className="flex flex-col gap-1">
        <label htmlFor={`${formId}-name`} className="text-sm font-medium text-ink">
          Your name
        </label>
        <input
          id={`${formId}-name`}
          value={name}
          maxLength={80}
          autoComplete="name"
          onChange={(event) => {
            setName(event.target.value);
            if (errors.name) setErrors((current) => ({ ...current, name: undefined }));
          }}
          aria-invalid={errors.name ? true : undefined}
          aria-describedby={errors.name ? `${formId}-name-error` : undefined}
          className={`${field} ${errors.name ? 'border-danger-600' : 'border-control'}`}
        />
        {errors.name && (
          <p id={`${formId}-name-error`} className="text-sm text-danger-700">
            {errors.name}
          </p>
        )}
      </div>

      <div className="flex flex-col gap-1">
        <label htmlFor={`${formId}-contact`} className="text-sm font-medium text-ink">
          Your email or mobile number
        </label>
        <input
          id={`${formId}-contact`}
          value={contact}
          maxLength={254}
          inputMode="email"
          autoComplete="email"
          onChange={(event) => {
            setContact(event.target.value);
            if (errors.contact) setErrors((current) => ({ ...current, contact: undefined }));
          }}
          aria-invalid={errors.contact ? true : undefined}
          aria-describedby={errors.contact ? `${formId}-contact-error` : undefined}
          className={`${field} ${errors.contact ? 'border-danger-600' : 'border-control'}`}
        />
        {errors.contact && (
          <p id={`${formId}-contact-error`} className="text-sm text-danger-700">
            {errors.contact}
          </p>
        )}
      </div>

      <div className="flex flex-col gap-1">
        <label htmlFor={`${formId}-reason`} className="text-sm font-medium text-ink">
          Why early? <span className="font-normal text-muted">(optional)</span>
        </label>
        <input
          id={`${formId}-reason`}
          value={reason}
          maxLength={300}
          onChange={(event) => setReason(event.target.value)}
          placeholder="e.g. I run a mess near the college"
          className={`${field} border-control`}
        />
      </div>

      {errors.form && (
        <p role="alert" className="text-sm text-danger-700">
          {errors.form}
        </p>
      )}

      <div className="flex flex-wrap items-center gap-3 pt-1">
        <button
          type="submit"
          disabled={submitting || ip === undefined}
          aria-busy={submitting || undefined}
          className="btn-primary h-11 px-6"
        >
          {submitting ? 'Sending…' : 'Send request'}
        </button>
        <button
          type="button"
          onClick={onCancel}
          className="h-11 px-3 text-sm font-medium text-muted hover:text-ink"
        >
          Cancel
        </button>
      </div>
    </form>
  );
}

const TONES = {
  good: { box: 'border-success-600/30 bg-success-50', badge: 'bg-success-600 text-white' },
  wait: { box: 'border-border bg-brand-tint', badge: 'bg-brand text-white' },
  warn: { box: 'border-amber-200 bg-amber-50', badge: 'bg-amber-500 text-white' },
  muted: { box: 'border-border bg-surface', badge: 'bg-surface-2 text-ink' },
} as const;

function StatusCard({
  tone,
  icon,
  title,
  children,
}: {
  tone: keyof typeof TONES;
  icon: 'check' | 'clock' | 'alert' | 'info';
  title: string;
  children: React.ReactNode;
}) {
  return (
    <div
      role="status"
      aria-live="polite"
      className={`flex w-full items-start gap-3 rounded-2xl border p-4 text-left ${TONES[tone].box}`}
    >
      <span
        className={`flex size-9 shrink-0 items-center justify-center rounded-full ${TONES[tone].badge}`}
      >
        <Icon name={icon} className="size-5" />
      </span>
      <span className="flex min-w-0 flex-col gap-0.5">
        <span className="font-semibold text-ink">{title}</span>
        <span className="text-sm leading-relaxed text-body">{children}</span>
      </span>
    </div>
  );
}

function Mono({ children }: { children: React.ReactNode }) {
  return <span className="font-mono font-semibold break-all text-ink">{children}</span>;
}

function TextButton({ onClick, children }: { onClick: () => void; children: React.ReactNode }) {
  return (
    <button
      type="button"
      onClick={onClick}
      className="font-semibold text-brand-hover underline underline-offset-4"
    >
      {children}
    </button>
  );
}
