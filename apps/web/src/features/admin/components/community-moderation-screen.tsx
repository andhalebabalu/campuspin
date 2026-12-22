'use client';

import { ApiClientError } from '@platform/api-client';
import {
  COMMUNITY_CATEGORY_LABELS,
  COMMUNITY_CONTENT_STATUSES,
  type AdminCommunityChannels,
  type AdminCommunityPost,
  type CommunityCategory,
  type CommunityContentStatus,
  type PageMeta,
} from '@platform/contracts';
import Link from 'next/link';
import { useCallback, useEffect, useLayoutEffect, useRef, useState, type FormEvent } from 'react';
import { EmptyState } from '@/components/shared/empty-state';
import { ErrorState } from '@/components/shared/error-state';
import { Skeleton } from '@/components/shared/skeleton';
import { Badge, type BadgeTone } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { Icon } from '@/components/ui/icon';
import { ROUTES } from '@/constants/routes';
import { CATEGORY_ICONS } from '@/features/community/components/post-card';
import { SECTION_HINTS } from '@/features/community/sections';
import { adminService } from '@/services/admin.service';
import {
  AdminHeader,
  Pagination,
  ReasonDialog,
  SEARCH_CLASSES,
  SELECT_CLASSES,
  dateFormat,
  errorMessage,
  useAdminList,
  type ReasonRequest,
} from './admin-ui';

const STATUS: Record<CommunityContentStatus, { label: string; tone: BadgeTone }> = {
  ACTIVE: { label: 'Live', tone: 'success' },
  HIDDEN: { label: 'Hidden', tone: 'accent' },
  REMOVED: { label: 'Removed', tone: 'danger' },
};

/** A section's messages refresh this often while it is open, so new ones show up like a chat. */
const POLL_MS = 10_000;
const PAGE = 50;

const plural = (count: number, one: string, many = `${one}s`) =>
  `${count.toLocaleString('en-IN')} ${count === 1 ? one : many}`;

const timeFormat = new Intl.DateTimeFormat('en-IN', { hour: 'numeric', minute: '2-digit' });

const collegeHref = (collegeId: string) =>
  `${ROUTES.adminCommunity}?college=${encodeURIComponent(collegeId)}`;
const sectionHref = (collegeId: string, category: CommunityCategory) =>
  `${collegeHref(collegeId)}&c=${category}`;

function ago(iso: string | null): string {
  if (!iso) return 'No messages yet';
  const minutes = Math.round((Date.now() - new Date(iso).getTime()) / 60_000);
  if (minutes < 1) return 'Just now';
  if (minutes < 60) return `${minutes} min ago`;
  const hours = Math.round(minutes / 60);
  if (hours < 24) return `${hours} h ago`;
  return dateFormat.format(new Date(iso));
}

function dayLabel(iso: string): string {
  const day = new Date(iso);
  const today = new Date();
  const yesterday = new Date();
  yesterday.setDate(today.getDate() - 1);
  if (day.toDateString() === today.toDateString()) return 'Today';
  if (day.toDateString() === yesterday.toDateString()) return 'Yesterday';
  return dateFormat.format(day);
}

/**
 * Admin → Community. Every college has its own community: the list shows one row per college,
 * opening a college shows its chat sections (Lost & found, Questions…), and opening a section
 * shows its messages as a chat, each with hide (reversible), restore and remove.
 */
export function CommunityModerationScreen({
  collegeId,
  category,
  initialReported,
}: {
  collegeId: string | null;
  category: CommunityCategory | null;
  initialReported: boolean;
}) {
  if (collegeId && category) {
    return (
      <SectionMessages
        key={`${collegeId}:${category}`}
        collegeId={collegeId}
        category={category}
        initialReported={initialReported}
      />
    );
  }
  if (collegeId) return <CollegeSections key={collegeId} collegeId={collegeId} />;
  return <CommunityList initialReported={initialReported} />;
}

function Crumbs({ items }: { items: { label: string; href?: string }[] }) {
  return (
    <nav aria-label="Breadcrumb" className="mb-3 text-sm text-muted">
      <ol className="flex flex-wrap items-center gap-1.5">
        {items.map((item, index) => (
          <li key={item.label} className="flex items-center gap-1.5">
            {index > 0 && <span aria-hidden="true">/</span>}
            {item.href ? (
              <Link href={item.href} className="hover:text-action">
                {item.label}
              </Link>
            ) : (
              <span aria-current="page" className="font-medium text-ink">
                {item.label}
              </span>
            )}
          </li>
        ))}
      </ol>
    </nav>
  );
}

function Stat({ label, value, tone }: { label: string; value: number; tone?: 'danger' }) {
  return (
    <div className="flex flex-col">
      <span
        className={`text-lg font-semibold ${tone && value > 0 ? 'text-danger-700' : 'text-ink'}`}
      >
        {value.toLocaleString('en-IN')}
      </span>
      <span className="text-xs text-muted">{label}</span>
    </div>
  );
}

// ── Level 1: one community per college ──────────────────────────────────────────────────────────

function CommunityList({ initialReported }: { initialReported: boolean }) {
  const [reported, setReported] = useState(initialReported);
  const [all, setAll] = useState(false);
  const [qInput, setQInput] = useState('');
  const [q, setQ] = useState('');
  const [page, setPage] = useState(1);
  const list = useAdminList(
    (signal) =>
      adminService.communities(
        {
          page,
          ...(q ? { q } : {}),
          ...(all ? { all: 'true' as const } : {}),
          ...(reported ? { reported: 'true' as const } : {}),
        },
        signal,
      ),
    [q, all, reported, page],
  );

  function search(event: FormEvent) {
    event.preventDefault();
    setQ(qInput.trim());
    setPage(1);
  }

  return (
    <div>
      <AdminHeader
        title="Community"
        description="Each college has its own community, open only to its verified students. Open a college to see its sections and messages."
      />
      <form onSubmit={search} className="mb-4 flex flex-wrap items-center gap-3">
        <input
          type="search"
          aria-label="Search colleges"
          placeholder="College name or city"
          value={qInput}
          onChange={(event) => setQInput(event.target.value)}
          className={`${SEARCH_CLASSES} w-64`}
        />
        <Button type="submit" size="sm" variant="secondary">
          Search
        </Button>
        <label className="flex items-center gap-2 text-sm text-ink">
          <input
            type="checkbox"
            checked={reported}
            onChange={(event) => {
              setReported(event.target.checked);
              setPage(1);
            }}
          />
          With open reports
        </label>
        <label className="flex items-center gap-2 text-sm text-ink">
          <input
            type="checkbox"
            checked={all}
            onChange={(event) => {
              setAll(event.target.checked);
              setPage(1);
            }}
          />
          Include colleges with no activity
        </label>
      </form>

      {list.error ? (
        <ErrorState
          message={list.error.message}
          requestId={list.error.requestId}
          onRetry={list.reload}
        />
      ) : !list.items ? (
        <Skeleton className="h-64 w-full" />
      ) : list.items.length === 0 ? (
        <EmptyState
          title="No communities"
          description={
            reported
              ? 'No college has open reports.'
              : 'No college has members or messages yet. Tick “Include colleges with no activity” to see them all.'
          }
        />
      ) : (
        <ul className="grid gap-3 md:grid-cols-2">
          {list.items.map((row) => (
            <li key={row.college.id}>
              <Link href={collegeHref(row.college.id)} className="block h-full">
                <Card className="flex h-full flex-col gap-3 p-5 transition-colors hover:border-action">
                  <div className="flex items-start justify-between gap-3">
                    <div className="min-w-0">
                      <p className="truncate font-semibold text-ink">{row.college.name}</p>
                      <p className="text-xs text-muted">
                        {row.college.city} · {ago(row.lastMessageAt)}
                      </p>
                    </div>
                    {row.openReports > 0 && <Badge tone="danger">{row.openReports} reports</Badge>}
                  </div>
                  <div className="flex gap-6">
                    <Stat label="Members" value={row.members} />
                    <Stat label="Messages" value={row.messages} />
                    <Stat label="Hidden" value={row.hidden} />
                  </div>
                </Card>
              </Link>
            </li>
          ))}
        </ul>
      )}
      <Pagination meta={list.meta} page={page} onPage={setPage} />
    </div>
  );
}

// ── Level 2: a college's sections ───────────────────────────────────────────────────────────────

function useChannels(collegeId: string) {
  const [data, setData] = useState<AdminCommunityChannels | null>(null);
  const [error, setError] = useState<{ message: string; requestId?: string } | null>(null);
  const [tick, setTick] = useState(0);
  useEffect(() => {
    const controller = new AbortController();
    adminService
      .communityChannels(collegeId, controller.signal)
      .then((result) => {
        setData(result.data);
        setError(null);
      })
      .catch((caught: unknown) => {
        if (controller.signal.aborted) return;
        setError({
          message: errorMessage(caught, 'Could not load this community.'),
          requestId: caught instanceof ApiClientError ? caught.requestId : undefined,
        });
      });
    return () => controller.abort();
  }, [collegeId, tick]);
  return { data, error, reload: () => setTick((value) => value + 1) };
}

function CollegeSections({ collegeId }: { collegeId: string }) {
  const { data, error, reload } = useChannels(collegeId);
  const community = data?.community;

  return (
    <div>
      <Crumbs
        items={[
          { label: 'Community', href: ROUTES.adminCommunity },
          { label: community?.college.name ?? 'College' },
        ]}
      />
      {error ? (
        <ErrorState message={error.message} requestId={error.requestId} onRetry={reload} />
      ) : !data || !community ? (
        <Skeleton className="h-64 w-full" />
      ) : (
        <>
          <AdminHeader
            title={community.college.name}
            description={`${community.college.city} · its own community, for its verified students only.`}
            action={
              <Link
                href={ROUTES.adminCollege(community.college.id)}
                className="text-sm font-medium text-action hover:underline"
              >
                College details
              </Link>
            }
          />
          <Card className="mb-6 flex flex-wrap gap-8 p-5">
            <Stat label="Members" value={community.members} />
            <Stat label="Messages" value={community.messages} />
            <Stat label="Hidden" value={community.hidden} />
            <Stat label="Open reports" value={community.openReports} tone="danger" />
          </Card>
          <h2 className="mb-3 text-lg font-semibold text-ink">Sections</h2>
          <ul className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
            {data.channels.map((channel) => (
              <li key={channel.category}>
                <Link href={sectionHref(collegeId, channel.category)} className="block h-full">
                  <Card className="flex h-full flex-col gap-3 p-5 transition-colors hover:border-action">
                    <div className="flex items-start gap-3">
                      <span className="grid size-10 shrink-0 place-items-center rounded-full bg-brand-tint text-ink">
                        <Icon name={CATEGORY_ICONS[channel.category]} className="size-5" />
                      </span>
                      <div className="min-w-0 flex-1">
                        <div className="flex items-center justify-between gap-2">
                          <p className="truncate font-semibold text-ink">
                            {COMMUNITY_CATEGORY_LABELS[channel.category]}
                          </p>
                          {channel.openReports > 0 && (
                            <Badge tone="danger">{channel.openReports}</Badge>
                          )}
                        </div>
                        <p className="text-xs text-muted">{SECTION_HINTS[channel.category]}</p>
                      </div>
                    </div>
                    <p className="line-clamp-2 min-h-10 text-sm text-body">
                      {channel.lastMessage ? (
                        <>
                          <span className="font-medium text-ink">
                            {channel.lastMessage.authorName}:
                          </span>{' '}
                          {channel.lastMessage.text}
                        </>
                      ) : (
                        <span className="text-muted">No messages yet</span>
                      )}
                    </p>
                    <p className="mt-auto text-xs text-muted">
                      {plural(channel.messages, 'message')}
                      {channel.hidden > 0 && ` · ${channel.hidden} hidden`}
                      {channel.removed > 0 && ` · ${channel.removed} removed`}
                      {channel.lastMessage && ` · ${ago(channel.lastMessage.createdAt)}`}
                    </p>
                  </Card>
                </Link>
              </li>
            ))}
          </ul>
        </>
      )}
    </div>
  );
}

// ── Level 3: a section's messages, as a chat ────────────────────────────────────────────────────

/** Newest first, no duplicates (ids sort by time). */
function merge(current: AdminCommunityPost[], incoming: AdminCommunityPost[]) {
  const byId = new Map(current.map((post) => [post.id, post]));
  for (const post of incoming) byId.set(post.id, post);
  return [...byId.values()].sort((a, b) => (a.id < b.id ? 1 : a.id > b.id ? -1 : 0));
}

function SectionMessages({
  collegeId,
  category,
  initialReported,
}: {
  collegeId: string;
  category: CommunityCategory;
  initialReported: boolean;
}) {
  const channels = useChannels(collegeId);
  const college = channels.data?.community.college;
  const [status, setStatus] = useState<CommunityContentStatus | ''>('');
  const [reported, setReported] = useState(initialReported);
  const [posts, setPosts] = useState<AdminCommunityPost[] | null>(null);
  const [meta, setMeta] = useState<PageMeta | null>(null);
  const [page, setPage] = useState(1);
  const [loadingOlder, setLoadingOlder] = useState(false);
  const [error, setError] = useState<{ message: string; requestId?: string } | null>(null);
  const [dialog, setDialog] = useState<ReasonRequest | null>(null);
  const [retry, setRetry] = useState(0);
  const scroller = useRef<HTMLDivElement>(null);
  /** Where to put the reader after the list changes: the bottom, or the same place (older added). */
  const anchor = useRef<'bottom' | { height: number; top: number } | null>('bottom');

  const fetchPage = useCallback(
    (pageNumber: number, signal?: AbortSignal) =>
      adminService.communityPosts(
        {
          collegeId,
          category,
          page: pageNumber,
          limit: PAGE,
          ...(status ? { status } : {}),
          ...(reported ? { reported: 'true' as const } : {}),
        },
        signal,
      ),
    [collegeId, category, status, reported],
  );

  // First page, again whenever the filters change.
  useEffect(() => {
    const controller = new AbortController();
    anchor.current = 'bottom';
    fetchPage(1, controller.signal)
      .then((result) => {
        setPosts(result.data);
        setMeta(result.meta ?? null);
        setPage(1);
        setError(null);
      })
      .catch((caught: unknown) => {
        if (controller.signal.aborted) return;
        setError({
          message: errorMessage(caught, 'Could not load these messages.'),
          requestId: caught instanceof ApiClientError ? caught.requestId : undefined,
        });
      });
    return () => controller.abort();
  }, [fetchPage, retry]);

  // New messages while the section is open (only when the tab is visible).
  useEffect(() => {
    const timer = window.setInterval(() => {
      if (document.visibilityState !== 'visible') return;
      fetchPage(1)
        .then((result) => {
          const box = scroller.current;
          const atBottom = !box || box.scrollHeight - box.scrollTop - box.clientHeight < 80;
          anchor.current = atBottom ? 'bottom' : null;
          setPosts((current) => (current ? merge(current, result.data) : result.data));
          setMeta((current) =>
            result.meta && current ? { ...current, total: result.meta.total } : current,
          );
        })
        .catch(() => undefined);
    }, POLL_MS);
    return () => window.clearInterval(timer);
  }, [fetchPage]);

  useLayoutEffect(() => {
    const box = scroller.current;
    const at = anchor.current;
    if (!box || !at) return;
    if (at === 'bottom') box.scrollTop = box.scrollHeight;
    else box.scrollTop = box.scrollHeight - at.height + at.top;
    anchor.current = null;
  }, [posts]);

  async function loadOlder() {
    const box = scroller.current;
    setLoadingOlder(true);
    try {
      const result = await fetchPage(page + 1);
      anchor.current = box ? { height: box.scrollHeight, top: box.scrollTop } : null;
      setPosts((current) => merge(current ?? [], result.data));
      setPage(page + 1);
      if (result.meta) setMeta(result.meta);
    } catch (caught) {
      setError({ message: errorMessage(caught, 'Could not load older messages.') });
    } finally {
      setLoadingOlder(false);
    }
  }

  const update = (next: AdminCommunityPost) => {
    anchor.current = null;
    setPosts((current) => current?.map((post) => (post.id === next.id ? next : post)) ?? null);
  };

  const ordered = posts ? [...posts].reverse() : [];
  const hasOlder = !!meta && page < meta.totalPages;

  return (
    <div>
      <Crumbs
        items={[
          { label: 'Community', href: ROUTES.adminCommunity },
          { label: college?.name ?? 'College', href: collegeHref(collegeId) },
          { label: COMMUNITY_CATEGORY_LABELS[category] },
        ]}
      />
      <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <span className="grid size-10 shrink-0 place-items-center rounded-full bg-brand-tint text-ink">
            <Icon name={CATEGORY_ICONS[category]} className="size-5" />
          </span>
          <div>
            <h1 className="text-xl font-bold text-ink">{COMMUNITY_CATEGORY_LABELS[category]}</h1>
            <p className="text-sm text-muted">
              {college ? `${college.name} · ` : ''}
              {SECTION_HINTS[category]}
            </p>
          </div>
        </div>
        <div className="flex flex-wrap items-center gap-3">
          <select
            aria-label="Status"
            value={status}
            onChange={(event) => setStatus(event.target.value as CommunityContentStatus | '')}
            className={SELECT_CLASSES}
          >
            <option value="">All messages</option>
            {COMMUNITY_CONTENT_STATUSES.map((value) => (
              <option key={value} value={value}>
                {STATUS[value].label}
              </option>
            ))}
          </select>
          <label className="flex items-center gap-2 text-sm text-ink">
            <input
              type="checkbox"
              checked={reported}
              onChange={(event) => setReported(event.target.checked)}
            />
            Reported only
          </label>
        </div>
      </div>

      {/* Other sections of the same college, one tap away. */}
      {channels.data && (
        <nav aria-label="Sections" className="-mx-1 mb-4 flex gap-2 overflow-x-auto px-1 pb-1">
          {channels.data.channels.map((channel) => (
            <Link
              key={channel.category}
              href={sectionHref(collegeId, channel.category)}
              aria-current={channel.category === category ? 'page' : undefined}
              className={`inline-flex shrink-0 items-center gap-1.5 rounded-full border px-3 py-1.5 text-sm ${
                channel.category === category
                  ? 'border-ink bg-ink text-white'
                  : 'border-border bg-surface text-ink hover:border-action'
              }`}
            >
              {COMMUNITY_CATEGORY_LABELS[channel.category]}
              <span className={channel.category === category ? 'text-white/70' : 'text-muted'}>
                {channel.messages}
              </span>
              {channel.openReports > 0 && (
                <span className="size-2 rounded-full bg-danger-600" aria-label="Open reports" />
              )}
            </Link>
          ))}
        </nav>
      )}

      {error ? (
        <ErrorState
          message={error.message}
          requestId={error.requestId}
          onRetry={() => {
            setError(null);
            setPosts(null);
            setRetry((value) => value + 1);
          }}
        />
      ) : !posts ? (
        <Skeleton className="h-[60dvh] w-full" />
      ) : posts.length === 0 ? (
        <EmptyState
          title="No messages"
          description={
            status || reported ? 'Nothing matches this filter.' : 'No one has written here yet.'
          }
        />
      ) : (
        <Card className="overflow-hidden p-0">
          <div
            ref={scroller}
            className="flex max-h-[68dvh] flex-col gap-3 overflow-y-auto bg-surface-2 p-4"
            aria-live="polite"
          >
            {hasOlder && (
              <Button
                variant="secondary"
                size="sm"
                className="self-center"
                disabled={loadingOlder}
                onClick={loadOlder}
              >
                {loadingOlder ? 'Loading…' : 'Load older messages'}
              </Button>
            )}
            {ordered.map((post, index) => {
              const day = dayLabel(post.createdAt);
              const previous = ordered[index - 1];
              const newDay = !previous || dayLabel(previous.createdAt) !== day;
              return (
                <div key={post.id} className="flex flex-col gap-3">
                  {newDay && (
                    <p className="self-center rounded-full bg-surface px-3 py-1 text-xs font-medium text-muted shadow-sm">
                      {day}
                    </p>
                  )}
                  <Message post={post} onAction={setDialog} onUpdate={update} />
                </div>
              );
            })}
          </div>
          <p className="border-t border-border px-4 py-2 text-xs text-muted">
            {meta ? plural(meta.total, 'message') : ''} · new messages appear here on their own.
            Only students of this college can write here.
          </p>
        </Card>
      )}
      <ReasonDialog request={dialog} onClose={() => setDialog(null)} />
    </div>
  );
}

function Message({
  post,
  onAction,
  onUpdate,
}: {
  post: AdminCommunityPost;
  onAction: (request: ReasonRequest) => void;
  onUpdate: (post: AdminCommunityPost) => void;
}) {
  const muted = post.status !== 'ACTIVE';
  return (
    <article
      className={`max-w-3xl rounded-2xl rounded-tl-sm border bg-surface p-3 shadow-sm ${
        post.openReports > 0 ? 'border-danger-600' : 'border-border'
      } ${muted ? 'opacity-75' : ''}`}
    >
      <header className="mb-1 flex flex-wrap items-center gap-2 text-sm">
        <span className="font-semibold text-ink">{post.author.name}</span>
        <time dateTime={post.createdAt} className="text-xs text-muted">
          {timeFormat.format(new Date(post.createdAt))}
        </time>
        {post.status !== 'ACTIVE' && (
          <Badge tone={STATUS[post.status].tone}>{STATUS[post.status].label}</Badge>
        )}
        {post.visibility === 'PUBLIC' && <Badge tone="neutral">Public</Badge>}
        {post.openReports > 0 && (
          <span className="text-xs font-medium text-danger-700">
            {post.openReports} open {post.openReports === 1 ? 'report' : 'reports'}
          </span>
        )}
      </header>
      {post.title && <p className="font-semibold text-ink">{post.title}</p>}
      <p
        className={`whitespace-pre-line text-sm text-body ${muted ? 'line-through decoration-muted/40' : ''}`}
      >
        {post.body}
      </p>
      {post.imageUrl && (
        <a
          href={post.imageUrl}
          target="_blank"
          rel="noreferrer"
          className="mt-1 block w-fit"
          aria-label="Open the photo in full size"
        >
          {/* eslint-disable-next-line @next/next/no-img-element -- an uploaded photo on the API host */}
          <img
            src={post.imageUrl}
            alt="Photo sent with the message"
            loading="lazy"
            className={`max-h-56 max-w-64 rounded-lg bg-subtle object-cover ${muted ? 'opacity-50' : ''}`}
          />
        </a>
      )}
      {post.moderationNote && (
        <p className="mt-1 text-xs text-muted">Moderation note: {post.moderationNote}</p>
      )}
      <footer className="mt-2 flex flex-wrap items-center gap-2">
        {post.commentCount > 0 && (
          <span className="text-xs text-muted">
            {plural(post.commentCount, 'reply', 'replies')}
          </span>
        )}
        <Link
          href={ROUTES.communityPost(post.id)}
          target="_blank"
          className="text-xs font-medium text-action hover:underline"
        >
          Open
        </Link>
        <span className="flex-1" />
        {post.status === 'ACTIVE' && (
          <Button
            size="sm"
            variant="secondary"
            onClick={() =>
              onAction({
                title: 'Hide this message?',
                description: 'Only the author sees it, with your reason.',
                confirmLabel: 'Hide',
                required: true,
                onConfirm: async (reason) =>
                  onUpdate((await adminService.communityPostAction(post.id, 'hide', reason)).data),
              })
            }
          >
            Hide
          </Button>
        )}
        {post.status === 'HIDDEN' && (
          <Button
            size="sm"
            variant="secondary"
            onClick={() =>
              onAction({
                title: 'Restore this message?',
                confirmLabel: 'Restore',
                required: false,
                onConfirm: async (reason) =>
                  onUpdate(
                    (
                      await adminService.communityPostAction(
                        post.id,
                        'restore',
                        reason || undefined,
                      )
                    ).data,
                  ),
              })
            }
          >
            Restore
          </Button>
        )}
        {post.status !== 'REMOVED' && (
          <Button
            size="sm"
            variant="danger"
            onClick={() =>
              onAction({
                title: 'Remove this message for good?',
                description: 'This cannot be undone.',
                confirmLabel: 'Remove',
                required: true,
                danger: true,
                onConfirm: async (reason) =>
                  onUpdate(
                    (await adminService.communityPostAction(post.id, 'remove', reason)).data,
                  ),
              })
            }
          >
            Remove
          </Button>
        )}
      </footer>
    </article>
  );
}
