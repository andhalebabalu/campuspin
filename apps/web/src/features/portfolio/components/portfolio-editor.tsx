'use client';

import { ApiClientError } from '@platform/api-client';
import {
  PORTFOLIO_LIMITS,
  portfolioSlugSchema,
  savePortfolioSchema,
  type MyPortfolio,
  type SavePortfolioInput,
} from '@platform/contracts';
import Link from 'next/link';
import { useEffect, useId, useState, type FormEvent, type ReactNode } from 'react';
import { ErrorState } from '@/components/shared/error-state';
import { Skeleton } from '@/components/shared/skeleton';
import { Button } from '@/components/ui/button';
import { FormAlert } from '@/components/ui/form-alert';
import { Icon, type IconName } from '@/components/ui/icon';
import { Input } from '@/components/ui/input';
import { useToast } from '@/components/ui/toast';
import { ROUTES } from '@/constants/routes';
import { useSession } from '@/lib/auth/session-context';
import { env } from '@/lib/env';
import { firstFieldErrors, flattenZodErrors } from '@/lib/forms/errors';
import { portfolioService } from '@/services/portfolio.service';

// ── Form state: every field a string while editing; turned into the contract shape on save ─────

interface Project {
  title: string;
  summary: string;
  url: string;
  tools: string;
}
interface Experience {
  role: string;
  organisation: string;
  period: string;
  summary: string;
}
interface Education {
  institution: string;
  qualification: string;
  period: string;
  score: string;
}
interface Achievement {
  title: string;
  detail: string;
}
interface Link_ {
  label: string;
  url: string;
}
interface FormState {
  slug: string;
  published: boolean;
  headline: string;
  about: string;
  location: string;
  contactEmail: string;
  contactPhone: string;
  skills: string[];
  links: Link_[];
  projects: Project[];
  experience: Experience[];
  education: Education[];
  achievements: Achievement[];
}

const s = (value: string | null) => value ?? '';

function toForm(p: MyPortfolio): FormState {
  return {
    slug: p.slug,
    published: p.published,
    headline: s(p.headline),
    about: s(p.about),
    location: s(p.location),
    contactEmail: s(p.contactEmail),
    contactPhone: s(p.contactPhone),
    skills: p.skills,
    links: p.links,
    projects: p.projects.map((x) => ({
      title: x.title,
      summary: s(x.summary),
      url: s(x.url),
      tools: x.tools.join(', '),
    })),
    experience: p.experience.map((x) => ({
      role: x.role,
      organisation: x.organisation,
      period: s(x.period),
      summary: s(x.summary),
    })),
    education: p.education.map((x) => ({
      institution: x.institution,
      qualification: s(x.qualification),
      period: s(x.period),
      score: s(x.score),
    })),
    achievements: p.achievements.map((x) => ({ title: x.title, detail: s(x.detail) })),
  };
}

function toRequest(form: FormState): SavePortfolioInput {
  return {
    ...form,
    projects: form.projects.map((x) => ({
      ...x,
      tools: x.tools
        .split(',')
        .map((tool) => tool.trim())
        .filter(Boolean),
    })),
  };
}

const EMPTY = {
  links: { label: '', url: '' },
  projects: { title: '', summary: '', url: '', tools: '' },
  experience: { role: '', organisation: '', period: '', summary: '' },
  education: { institution: '', qualification: '', period: '', score: '' },
  achievements: { title: '', detail: '' },
} as const;

type ListKey = keyof typeof EMPTY;

const siteHost = env.NEXT_PUBLIC_SITE_URL.replace(/^https?:\/\//, '').replace(/\/+$/, '');

// ── Small pieces ─────────────────────────────────────────────────────────────────────────────────

function Card({
  icon,
  title,
  hint,
  children,
}: {
  icon: IconName;
  title: string;
  hint?: string;
  children: ReactNode;
}) {
  return (
    <section className="rounded-2xl border border-line bg-surface p-5 shadow-xs sm:p-6">
      <div className="mb-4 flex items-start gap-3">
        <span className="inline-flex size-9 shrink-0 items-center justify-center rounded-xl bg-primary-50 text-primary-700">
          <Icon name={icon} className="size-5" />
        </span>
        <div>
          <h2 className="font-display text-base font-bold text-ink">{title}</h2>
          {hint && <p className="text-sm text-muted">{hint}</p>}
        </div>
      </div>
      <div className="flex flex-col gap-4">{children}</div>
    </section>
  );
}

function TextArea({
  label,
  value,
  onChange,
  error,
  hint,
  rows = 4,
  maxLength,
  placeholder,
}: {
  label: string;
  value: string;
  onChange: (value: string) => void;
  error?: string;
  hint?: string;
  rows?: number;
  maxLength: number;
  placeholder?: string;
}) {
  const id = useId();
  return (
    <div className="flex flex-col gap-1.5">
      <label htmlFor={id} className="text-sm font-medium text-ink">
        {label}
      </label>
      <textarea
        id={id}
        rows={rows}
        value={value}
        maxLength={maxLength}
        placeholder={placeholder}
        aria-invalid={error ? true : undefined}
        onChange={(event) => onChange(event.target.value)}
        className={`rounded-md border bg-surface px-3.5 py-2.5 text-base text-ink placeholder:text-muted ${
          error ? 'border-danger-600' : 'border-control'
        }`}
      />
      <div className="flex justify-between gap-3 text-sm">
        {error ? <p className="text-danger-700">{error}</p> : <p className="text-muted">{hint}</p>}
        <p className="shrink-0 text-xs text-muted">
          {value.length}/{maxLength}
        </p>
      </div>
    </div>
  );
}

function Entry({
  index,
  count,
  onMove,
  onRemove,
  children,
}: {
  index: number;
  count: number;
  onMove: (to: number) => void;
  onRemove: () => void;
  children: ReactNode;
}) {
  const button =
    'inline-flex size-8 items-center justify-center rounded-full text-muted hover:bg-subtle hover:text-ink disabled:opacity-30';
  return (
    <div className="rounded-xl border border-line bg-subtle/50 p-4">
      <div className="mb-3 flex items-center justify-between">
        <p className="text-xs font-semibold tracking-wide text-muted uppercase">#{index + 1}</p>
        <div className="flex items-center gap-1">
          <button
            type="button"
            className={button}
            disabled={index === 0}
            onClick={() => onMove(index - 1)}
            aria-label="Move up"
          >
            <span aria-hidden>↑</span>
          </button>
          <button
            type="button"
            className={button}
            disabled={index === count - 1}
            onClick={() => onMove(index + 1)}
            aria-label="Move down"
          >
            <span aria-hidden>↓</span>
          </button>
          <button type="button" className={button} onClick={onRemove} aria-label="Remove">
            <Icon name="close" className="size-4" />
          </button>
        </div>
      </div>
      <div className="grid gap-3 sm:grid-cols-2">{children}</div>
    </div>
  );
}

function AddButton({
  label,
  onClick,
  disabled,
}: {
  label: string;
  onClick: () => void;
  disabled: boolean;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      disabled={disabled}
      className="inline-flex h-10 w-fit items-center gap-2 rounded-full border border-dashed border-primary-300 px-4 text-sm font-semibold text-primary-700 hover:bg-primary-50 disabled:opacity-50"
    >
      <span aria-hidden className="text-lg leading-none">
        +
      </span>
      {label}
    </button>
  );
}

function SkillsField({
  skills,
  onChange,
  error,
}: {
  skills: string[];
  onChange: (skills: string[]) => void;
  error?: string;
}) {
  const [draft, setDraft] = useState('');
  const id = useId();
  function add() {
    const parts = draft
      .split(',')
      .map((part) => part.trim().slice(0, 40))
      .filter(Boolean);
    const next = [...skills];
    for (const part of parts) {
      if (!next.some((skill) => skill.toLowerCase() === part.toLowerCase())) next.push(part);
    }
    onChange(next.slice(0, PORTFOLIO_LIMITS.skills));
    setDraft('');
  }
  return (
    <div className="flex flex-col gap-2">
      <label htmlFor={id} className="text-sm font-medium text-ink">
        Add a skill
      </label>
      <div className="flex gap-2">
        <input
          id={id}
          value={draft}
          maxLength={200}
          placeholder="e.g. React, Excel, Public speaking"
          onChange={(event) => setDraft(event.target.value)}
          onKeyDown={(event) => {
            if (event.key === 'Enter' || event.key === ',') {
              event.preventDefault();
              add();
            }
          }}
          className="h-11 min-w-0 flex-1 rounded-md border border-control bg-surface px-3.5 text-base text-ink placeholder:text-muted"
        />
        <Button type="button" variant="secondary" onClick={add} disabled={!draft.trim()}>
          Add
        </Button>
      </div>
      <p className="text-sm text-muted">
        Press Enter after each one. {skills.length}/{PORTFOLIO_LIMITS.skills}
      </p>
      {skills.length > 0 && (
        <ul className="flex flex-wrap gap-2">
          {skills.map((skill) => (
            <li
              key={skill}
              className="inline-flex items-center gap-1 rounded-full border border-primary-200 bg-primary-50 py-1 pr-1 pl-3 text-sm font-medium text-primary-800"
            >
              {skill}
              <button
                type="button"
                onClick={() => onChange(skills.filter((item) => item !== skill))}
                aria-label={`Remove ${skill}`}
                className="inline-flex size-6 items-center justify-center rounded-full hover:bg-primary-100"
              >
                <Icon name="close" className="size-3.5" />
              </button>
            </li>
          ))}
        </ul>
      )}
      {error && <p className="text-sm text-danger-700">{error}</p>}
    </div>
  );
}

// ── The editor ───────────────────────────────────────────────────────────────────────────────────

/** Students build their portfolio here; nothing is public until they publish it. */
export function PortfolioEditor() {
  const { user } = useSession();
  const toast = useToast();
  const [loaded, setLoaded] = useState<MyPortfolio | null>(null);
  const [form, setForm] = useState<FormState | null>(null);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [reload, setReload] = useState(0);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [problem, setProblem] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);
  // The server's answer for one link; what the field shows is worked out from it below.
  const [slugCheck, setSlugCheck] = useState<{ slug: string; available: boolean | null } | null>(
    null,
  );

  const isStudent = user?.roles.includes('STUDENT') ?? false;

  useEffect(() => {
    if (!isStudent) return;
    const controller = new AbortController();
    portfolioService
      .mine(controller.signal)
      .then((result) => {
        setLoaded(result.data);
        setForm(toForm(result.data));
      })
      .catch((caught: unknown) => {
        if (!controller.signal.aborted) {
          setLoadError(
            caught instanceof ApiClientError ? caught.message : 'Could not load your portfolio.',
          );
        }
      });
    return () => controller.abort();
  }, [isStudent, reload]);

  // Is the link free? Asked a moment after the student stops typing (not for the saved one).
  const parsedSlug = portfolioSlugSchema.safeParse(form?.slug ?? '');
  const wantedSlug =
    parsedSlug.success && loaded && parsedSlug.data !== loaded.slug ? parsedSlug.data : null;
  useEffect(() => {
    if (!wantedSlug) return;
    const controller = new AbortController();
    const timer = setTimeout(() => {
      portfolioService
        .checkSlug(wantedSlug, controller.signal)
        .then((result) => setSlugCheck({ slug: wantedSlug, available: result.data.available }))
        .catch(() => {
          if (!controller.signal.aborted) setSlugCheck({ slug: wantedSlug, available: null });
        });
    }, 400);
    return () => {
      clearTimeout(timer);
      controller.abort();
    };
  }, [wantedSlug]);
  const slugState: 'idle' | 'checking' | 'free' | 'taken' = !wantedSlug
    ? 'idle'
    : slugCheck?.slug !== wantedSlug
      ? 'checking'
      : slugCheck.available === null
        ? 'idle'
        : slugCheck.available
          ? 'free'
          : 'taken';

  if (user && !isStudent) {
    return (
      <ErrorState message="Portfolios are for student accounts. Sign in with your student account to make one." />
    );
  }
  if (loadError) return <ErrorState message={loadError} onRetry={() => setReload((n) => n + 1)} />;
  if (!form || !loaded) return <Skeleton className="h-[32rem] w-full" />;

  const update = (patch: Partial<FormState>) =>
    setForm((current) => current && { ...current, ...patch });

  function setItem<K extends ListKey>(key: K, index: number, patch: Partial<FormState[K][number]>) {
    setForm((current) => {
      if (!current) return current;
      const list = [...current[key]] as FormState[K][number][];
      list[index] = { ...list[index]!, ...patch };
      return { ...current, [key]: list };
    });
  }
  function addItem(key: ListKey) {
    setForm((current) => current && { ...current, [key]: [...current[key], { ...EMPTY[key] }] });
  }
  function removeItem(key: ListKey, index: number) {
    setForm(
      (current) =>
        current && { ...current, [key]: current[key].filter((_, i: number) => i !== index) },
    );
  }
  function moveItem(key: ListKey, from: number, to: number) {
    setForm((current) => {
      if (!current) return current;
      const list = [...current[key]];
      const [item] = list.splice(from, 1);
      list.splice(to, 0, item!);
      return { ...current, [key]: list };
    });
  }

  const err = (path: string) => errors[path];

  async function save(event?: FormEvent, publish?: boolean) {
    event?.preventDefault();
    if (!form) return;
    const next = publish === undefined ? form : { ...form, published: publish };
    setProblem(null);
    const parsed = savePortfolioSchema.safeParse(toRequest(next));
    if (!parsed.success) {
      setErrors(flattenZodErrors(parsed.error));
      setProblem('Some fields need a look. They are marked in red.');
      return;
    }
    setErrors({});
    setSaving(true);
    try {
      const result = await portfolioService.save(toRequest(next));
      setLoaded(result.data);
      setForm(toForm(result.data));
      toast.show(
        result.data.published
          ? 'Saved. Your portfolio is live.'
          : 'Saved. Only you can see it until you publish it.',
      );
    } catch (caught) {
      if (caught instanceof ApiClientError) {
        const fields = firstFieldErrors(
          (caught.details as { fields?: Record<string, string[]> } | undefined)?.fields,
        );
        setErrors(fields);
        setProblem(caught.message);
      } else {
        setProblem('Could not save. Check your connection and try again.');
      }
    } finally {
      setSaving(false);
    }
  }

  const publicUrl = `${siteHost}/p/${loaded.slug}`;
  const live = loaded.saved && loaded.published;

  async function copyLink() {
    try {
      await navigator.clipboard.writeText(`https://${publicUrl}`);
      toast.show('Link copied.');
    } catch {
      toast.show(`https://${publicUrl}`, 'info');
    }
  }

  return (
    <form onSubmit={(event) => void save(event)} className="flex flex-col gap-5" noValidate>
      {/* Status and link */}
      <section className="relative overflow-hidden rounded-2xl bg-gradient-to-br from-primary-900 via-primary-800 to-[#17573f] p-5 text-white shadow-md sm:p-6">
        <div
          aria-hidden
          className="absolute -top-20 -right-16 size-64 rounded-full bg-white/10 blur-2xl"
        />
        <div className="relative flex flex-col gap-4">
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div>
              <p className="text-xs font-semibold tracking-[0.18em] text-white/70 uppercase">
                Your portfolio
              </p>
              <h1 className="font-display text-2xl font-extrabold text-white">
                A CV you can share as a link
              </h1>
              <p className="mt-1 max-w-xl text-sm text-white/80">
                Add your projects, skills and education. Publish it, then put the link in a job
                application or send it on WhatsApp. Anyone can also save it as a PDF.
              </p>
            </div>
            <span
              className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-semibold ${
                live ? 'bg-accent-400/90 text-white' : 'bg-white/15 text-white'
              }`}
            >
              <span
                aria-hidden
                className={`size-2 rounded-full ${live ? 'bg-white' : 'bg-white/60'}`}
              />
              {live ? 'Live' : 'Private'}
            </span>
          </div>

          <div className="rounded-xl bg-white p-3 text-ink">
            <label htmlFor="portfolio-slug" className="text-sm font-medium">
              Your link
            </label>
            <div
              className={`mt-1.5 flex items-center overflow-hidden rounded-md border bg-surface ${
                err('slug') || slugState === 'taken' ? 'border-danger-600' : 'border-control'
              }`}
            >
              <span className="shrink-0 border-r border-line bg-subtle px-3 py-2.5 text-sm text-muted">
                {siteHost}/p/
              </span>
              <input
                id="portfolio-slug"
                value={form.slug}
                maxLength={40}
                autoCapitalize="none"
                spellCheck={false}
                onChange={(event) =>
                  update({ slug: event.target.value.toLowerCase().replace(/\s+/g, '-') })
                }
                className="h-11 min-w-0 flex-1 px-3 text-base outline-none"
              />
            </div>
            <p
              className={`mt-1.5 text-sm ${
                err('slug') || slugState === 'taken'
                  ? 'text-danger-700'
                  : slugState === 'free'
                    ? 'text-success-700'
                    : 'text-muted'
              }`}
              aria-live="polite"
            >
              {err('slug') ??
                (slugState === 'taken'
                  ? 'Someone already uses this link. Try another.'
                  : slugState === 'checking'
                    ? 'Checking…'
                    : slugState === 'free'
                      ? 'This link is free.'
                      : 'Lowercase letters, numbers and hyphens. You can change it later.')}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {live ? (
              <>
                <Link
                  href={ROUTES.portfolio(loaded.slug)}
                  target="_blank"
                  className="inline-flex h-10 items-center gap-2 rounded-full bg-white px-4 text-sm font-semibold text-primary-800 hover:bg-primary-50"
                >
                  <Icon name="external" className="size-4" />
                  View page
                </Link>
                <button
                  type="button"
                  onClick={() => void copyLink()}
                  className="inline-flex h-10 items-center gap-2 rounded-full bg-white/15 px-4 text-sm font-semibold text-white hover:bg-white/25"
                >
                  <Icon name="copy" className="size-4" />
                  Copy link
                </button>
                <button
                  type="button"
                  disabled={saving}
                  onClick={() => void save(undefined, false)}
                  className="inline-flex h-10 items-center rounded-full px-4 text-sm font-semibold text-white/85 hover:bg-white/10"
                >
                  Make private
                </button>
              </>
            ) : (
              <button
                type="button"
                disabled={saving}
                onClick={() => void save(undefined, true)}
                className="inline-flex h-10 items-center gap-2 rounded-full bg-accent-400 px-5 text-sm font-semibold text-white hover:bg-accent-600 disabled:opacity-60"
              >
                <Icon name="globe" className="size-4" />
                Save and publish
              </button>
            )}
          </div>
        </div>
      </section>

      {problem && <FormAlert message={problem} />}

      <Card icon="user" title="About you" hint="Your name and photo come from your profile.">
        <Input
          label="Headline"
          value={form.headline}
          maxLength={120}
          placeholder="e.g. Final-year B.Com student · Accounts and Excel"
          error={err('headline')}
          onChange={(event) => update({ headline: event.target.value })}
        />
        <TextArea
          label="About"
          value={form.about}
          maxLength={2000}
          rows={5}
          placeholder="A few lines: what you study, what you like to work on, what you are looking for."
          error={err('about')}
          onChange={(about) => update({ about })}
        />
        <Input
          label="Location (optional)"
          value={form.location}
          maxLength={80}
          placeholder="e.g. Pune, Maharashtra"
          error={err('location')}
          onChange={(event) => update({ location: event.target.value })}
        />
      </Card>

      <Card
        icon="mail"
        title="Contact"
        hint="Optional. Shown on your public page, so add only what you are happy to share."
      >
        <div className="grid gap-4 sm:grid-cols-2">
          <Input
            label="Email"
            type="email"
            value={form.contactEmail}
            maxLength={254}
            error={err('contactEmail')}
            onChange={(event) => update({ contactEmail: event.target.value })}
          />
          <Input
            label="Phone"
            type="tel"
            value={form.contactPhone}
            maxLength={20}
            error={err('contactPhone')}
            onChange={(event) => update({ contactPhone: event.target.value })}
          />
        </div>
      </Card>

      <Card icon="sparkles" title="Skills">
        <SkillsField
          skills={form.skills}
          error={err('skills')}
          onChange={(skills) => update({ skills })}
        />
      </Card>

      <Card
        icon="layers"
        title="Projects"
        hint="College projects, apps, designs, research, anything you made."
      >
        {form.projects.map((item, index) => (
          <Entry
            key={index}
            index={index}
            count={form.projects.length}
            onMove={(to) => moveItem('projects', index, to)}
            onRemove={() => removeItem('projects', index)}
          >
            <Input
              label="Project name"
              value={item.title}
              maxLength={120}
              error={err(`projects.${index}.title`)}
              onChange={(event) => setItem('projects', index, { title: event.target.value })}
            />
            <Input
              label="Link (optional)"
              type="url"
              placeholder="https://"
              value={item.url}
              maxLength={300}
              error={err(`projects.${index}.url`)}
              onChange={(event) => setItem('projects', index, { url: event.target.value })}
            />
            <div className="sm:col-span-2">
              <TextArea
                label="What it does and your part"
                value={item.summary}
                maxLength={800}
                rows={3}
                error={err(`projects.${index}.summary`)}
                onChange={(summary) => setItem('projects', index, { summary })}
              />
            </div>
            <div className="sm:col-span-2">
              <Input
                label="Tools used (comma separated)"
                value={item.tools}
                maxLength={400}
                placeholder="e.g. Python, Figma"
                error={err(`projects.${index}.tools`)}
                onChange={(event) => setItem('projects', index, { tools: event.target.value })}
              />
            </div>
          </Entry>
        ))}
        <AddButton
          label="Add a project"
          disabled={form.projects.length >= PORTFOLIO_LIMITS.projects}
          onClick={() => addItem('projects')}
        />
      </Card>

      <Card
        icon="laptop"
        title="Experience"
        hint="Internships, part-time work, volunteering, college clubs."
      >
        {form.experience.map((item, index) => (
          <Entry
            key={index}
            index={index}
            count={form.experience.length}
            onMove={(to) => moveItem('experience', index, to)}
            onRemove={() => removeItem('experience', index)}
          >
            <Input
              label="Role"
              value={item.role}
              maxLength={100}
              error={err(`experience.${index}.role`)}
              onChange={(event) => setItem('experience', index, { role: event.target.value })}
            />
            <Input
              label="Organisation"
              value={item.organisation}
              maxLength={120}
              error={err(`experience.${index}.organisation`)}
              onChange={(event) =>
                setItem('experience', index, { organisation: event.target.value })
              }
            />
            <Input
              label="When (optional)"
              value={item.period}
              maxLength={60}
              placeholder="e.g. May – Jul 2026"
              error={err(`experience.${index}.period`)}
              onChange={(event) => setItem('experience', index, { period: event.target.value })}
            />
            <div className="sm:col-span-2">
              <TextArea
                label="What you did (optional)"
                value={item.summary}
                maxLength={800}
                rows={3}
                error={err(`experience.${index}.summary`)}
                onChange={(summary) => setItem('experience', index, { summary })}
              />
            </div>
          </Entry>
        ))}
        <AddButton
          label="Add experience"
          disabled={form.experience.length >= PORTFOLIO_LIMITS.experience}
          onClick={() => addItem('experience')}
        />
      </Card>

      <Card icon="graduation" title="Education">
        {form.education.map((item, index) => (
          <Entry
            key={index}
            index={index}
            count={form.education.length}
            onMove={(to) => moveItem('education', index, to)}
            onRemove={() => removeItem('education', index)}
          >
            <Input
              label="College or school"
              value={item.institution}
              maxLength={150}
              error={err(`education.${index}.institution`)}
              onChange={(event) => setItem('education', index, { institution: event.target.value })}
            />
            <Input
              label="Course (optional)"
              value={item.qualification}
              maxLength={120}
              placeholder="e.g. B.Sc. Computer Science, HSC"
              error={err(`education.${index}.qualification`)}
              onChange={(event) =>
                setItem('education', index, { qualification: event.target.value })
              }
            />
            <Input
              label="Years (optional)"
              value={item.period}
              maxLength={60}
              placeholder="e.g. 2023 – 2026"
              error={err(`education.${index}.period`)}
              onChange={(event) => setItem('education', index, { period: event.target.value })}
            />
            <Input
              label="Score (optional)"
              value={item.score}
              maxLength={40}
              placeholder="e.g. 8.4 CGPA or 86%"
              error={err(`education.${index}.score`)}
              onChange={(event) => setItem('education', index, { score: event.target.value })}
            />
          </Entry>
        ))}
        <AddButton
          label="Add education"
          disabled={form.education.length >= PORTFOLIO_LIMITS.education}
          onClick={() => addItem('education')}
        />
      </Card>

      <Card icon="target" title="Achievements & certificates">
        {form.achievements.map((item, index) => (
          <Entry
            key={index}
            index={index}
            count={form.achievements.length}
            onMove={(to) => moveItem('achievements', index, to)}
            onRemove={() => removeItem('achievements', index)}
          >
            <Input
              label="Title"
              value={item.title}
              maxLength={150}
              placeholder="e.g. Google Data Analytics certificate"
              error={err(`achievements.${index}.title`)}
              onChange={(event) => setItem('achievements', index, { title: event.target.value })}
            />
            <Input
              label="Detail (optional)"
              value={item.detail}
              maxLength={200}
              placeholder="e.g. 2026 · Coursera"
              error={err(`achievements.${index}.detail`)}
              onChange={(event) => setItem('achievements', index, { detail: event.target.value })}
            />
          </Entry>
        ))}
        <AddButton
          label="Add an achievement"
          disabled={form.achievements.length >= PORTFOLIO_LIMITS.achievements}
          onClick={() => addItem('achievements')}
        />
      </Card>

      <Card
        icon="link"
        title="Links"
        hint="GitHub, LinkedIn, Behance, a personal site, a resume PDF."
      >
        {form.links.map((item, index) => (
          <Entry
            key={index}
            index={index}
            count={form.links.length}
            onMove={(to) => moveItem('links', index, to)}
            onRemove={() => removeItem('links', index)}
          >
            <Input
              label="Name"
              value={item.label}
              maxLength={40}
              placeholder="e.g. LinkedIn"
              error={err(`links.${index}.label`)}
              onChange={(event) => setItem('links', index, { label: event.target.value })}
            />
            <Input
              label="Link"
              type="url"
              value={item.url}
              maxLength={300}
              placeholder="https://"
              error={err(`links.${index}.url`)}
              onChange={(event) => setItem('links', index, { url: event.target.value })}
            />
          </Entry>
        ))}
        <AddButton
          label="Add a link"
          disabled={form.links.length >= PORTFOLIO_LIMITS.links}
          onClick={() => addItem('links')}
        />
      </Card>

      <div className="sticky bottom-3 z-10 flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-line bg-surface/95 p-3 shadow-lg backdrop-blur">
        <p className="px-1 text-sm text-muted">
          {live ? 'Saving updates your live page.' : 'Saving keeps it private until you publish.'}
        </p>
        <Button type="submit" loading={saving} disabled={slugState === 'taken'}>
          Save
        </Button>
      </div>
    </form>
  );
}
