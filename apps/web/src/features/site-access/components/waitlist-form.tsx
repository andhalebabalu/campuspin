'use client';

import { waitlistContactError, type WaitlistRole, type WaitlistSource } from '@platform/contracts';
import { ApiClientError } from '@platform/api-client';
import { useId, useState, useSyncExternalStore, type FormEvent } from 'react';
import { Icon } from '@/components/ui/icon';
import { useToast } from '@/components/ui/toast';
import { waitlistService } from '@/services/waitlist.service';

/** Remembers, in this browser, that the visitor is already on the list. */
const JOINED_KEY = 'cp-waitlist-joined';

type Done = 'joined' | 'already';

const noSubscribe = () => () => {};
function readJoined(): boolean {
  try {
    return window.localStorage.getItem(JOINED_KEY) === '1';
  } catch {
    return false; // storage blocked: nothing to remember
  }
}

/**
 * "Get notified at launch": one field for an email or a mobile number. Checked when the field is
 * left and on submit (the message sits under the field); what was typed is never cleared by an
 * error; a second signup with the same contact is welcomed, not refused.
 */
export function WaitlistForm({
  source,
  role: initialRole = 'STUDENT',
  showRole = false,
  dark = false,
  autoFocus = false,
  submitLabel = 'Notify me',
  center = false,
  className = '',
}: {
  source: WaitlistSource;
  role?: WaitlistRole;
  /** A Student / Business switch above the field. */
  showRole?: boolean;
  /** On a navy band: light text, the field stays white. */
  dark?: boolean;
  autoFocus?: boolean;
  submitLabel?: string;
  /** Centre the role switch and the line under the field. */
  center?: boolean;
  className?: string;
}) {
  const toast = useToast();
  const inputId = useId();
  const errorId = useId();
  const [contact, setContact] = useState('');
  const [role, setRole] = useState<WaitlistRole>(initialRole);
  const [touched, setTouched] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [done, setDone] = useState<Done | null>(null);
  // Read after hydration only (the server never knows), so the first render matches its HTML.
  const joinedBefore = useSyncExternalStore(noSubscribe, readJoined, () => false);

  function validate(value: string): string | null {
    const message = waitlistContactError(value);
    setError(message);
    return message;
  }

  async function handleSubmit(event: FormEvent) {
    event.preventDefault();
    setTouched(true);
    if (validate(contact)) return;
    setSubmitting(true);
    try {
      const result = await waitlistService.join({ contact: contact.trim(), role, source });
      setDone(result.data.status);
      try {
        window.localStorage.setItem(JOINED_KEY, '1');
      } catch {
        /* ignore */
      }
      toast.show(
        result.data.status === 'joined' ? 'You’re on the list.' : 'You were already on the list.',
      );
    } catch (caught) {
      const fieldMessage =
        caught instanceof ApiClientError ? caught.fieldErrors?.contact?.[0] : undefined;
      if (fieldMessage) setError(fieldMessage);
      else
        setError(
          caught instanceof ApiClientError && caught.status === 429
            ? 'Too many tries from this network. Please wait a few minutes.'
            : 'Could not reach CampusPin. Check your connection and try again.',
        );
    } finally {
      setSubmitting(false);
    }
  }

  const tone = dark ? 'text-white' : 'text-ink';
  const sub = dark ? 'text-primary-100' : 'text-muted';

  if (done) {
    return (
      <div
        role="status"
        className={`flex items-start gap-3 rounded-xl p-4 text-left ${
          dark ? 'bg-white/10' : 'border border-border bg-brand-tint'
        } ${className}`}
      >
        <span className="flex size-9 shrink-0 items-center justify-center rounded-full bg-brand text-white">
          <Icon name="check" className="size-5" />
        </span>
        <span className="flex flex-col gap-0.5">
          <span className={`font-semibold ${tone}`}>
            {done === 'joined' ? 'You’re on the list.' : 'You’re already on the list.'}
          </span>
          <span className={`text-sm ${sub}`}>
            We’ll send one message when CampusPin opens. No spam, ever.
          </span>
        </span>
      </div>
    );
  }

  const showError = touched && error;

  return (
    <form onSubmit={handleSubmit} noValidate className={`flex w-full flex-col gap-2 ${className}`}>
      {showRole && (
        <div
          role="radiogroup"
          aria-label="I am a"
          className={`flex w-fit gap-1 rounded-full p-1 text-sm ${center ? 'mx-auto' : ''} ${dark ? 'bg-white/10' : 'bg-surface-2'}`}
        >
          {(['STUDENT', 'BUSINESS'] as const).map((value) => (
            <button
              key={value}
              type="button"
              role="radio"
              aria-checked={role === value}
              onClick={() => setRole(value)}
              className={`rounded-full px-3.5 py-1.5 font-medium transition-colors duration-150 ${
                role === value
                  ? 'bg-surface text-ink shadow-sm'
                  : dark
                    ? 'text-primary-100 hover:text-white'
                    : 'text-muted hover:text-ink'
              }`}
            >
              {value === 'STUDENT' ? 'Student' : 'Business'}
            </button>
          ))}
        </div>
      )}

      <label htmlFor={inputId} className="sr-only">
        Email or mobile number
      </label>
      <div
        className={`flex w-full flex-col gap-2 rounded-2xl bg-surface p-1.5 shadow-sm ring-1 sm:flex-row sm:items-center sm:rounded-full ${
          showError ? 'ring-danger-600' : dark ? 'ring-white/10' : 'ring-border'
        } focus-within:ring-2 focus-within:ring-brand`}
      >
        <input
          id={inputId}
          type="text"
          inputMode="email"
          autoComplete="email"
          autoFocus={autoFocus}
          value={contact}
          onChange={(event) => {
            setContact(event.target.value);
            if (touched) validate(event.target.value);
          }}
          onBlur={() => {
            if (contact.trim()) {
              setTouched(true);
              validate(contact);
            }
          }}
          placeholder="Email or mobile number"
          aria-invalid={showError ? true : undefined}
          aria-describedby={showError ? errorId : undefined}
          className="h-11 min-w-0 flex-1 rounded-full bg-transparent px-4 text-base text-ink placeholder:text-muted focus-visible:outline-none"
        />
        <button
          type="submit"
          disabled={submitting}
          aria-busy={submitting || undefined}
          className="btn-primary h-11 shrink-0 px-6"
        >
          {submitting ? (
            <>
              <span
                className="size-4 animate-spin rounded-full border-2 border-white/40 border-t-white"
                aria-hidden="true"
              />
              Joining…
            </>
          ) : (
            submitLabel
          )}
        </button>
      </div>
      <p
        id={errorId}
        aria-live="polite"
        className={`min-h-5 px-4 text-sm ${center ? 'text-center' : 'text-left'} ${showError ? (dark ? 'text-[#ffb4ab]' : 'text-danger-700') : sub}`}
      >
        {showError
          ? error
          : joinedBefore
            ? 'You joined from this browser before. Add another email if you like.'
            : 'One message at launch. No spam, ever.'}
      </p>
    </form>
  );
}
