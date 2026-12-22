import {
  COMMUNITY_CATEGORIES,
  COMMUNITY_CATEGORY_LABELS,
  type AdminCommunityPost,
  type CommunityCategory,
  type CommunityContentStatus,
} from '@platform/contracts';
import * as Clipboard from 'expo-clipboard';
import { useQuery } from '@tanstack/react-query';
import { useLocalSearchParams } from 'expo-router';
import { useCallback, useEffect, useState } from 'react';
import { AppState, FlatList, Pressable, StyleSheet, View } from 'react-native';
import { ChatHeader, DaySeparator } from '@/components/chat';
import {
  AppText,
  Badge,
  Button,
  ErrorState,
  Icon,
  LoadingView,
  Segmented,
  Sheet,
  SheetOption,
  TextField,
  useToast,
} from '@/components/ui';
import { CATEGORY_META } from '@/features/community/meta';
import { PostPhoto } from '@/features/community/post-card';
import { errorMessage } from '@/lib/errors';
import { clockTime, dayLabel, plural } from '@/lib/format';
import { adminService } from '@/services/admin.service';
import { colors, radius, space, tints } from '@/theme/tokens';

const POLL_MS = 10_000;
const PAGE = 40;

type Filter = 'all' | 'reported' | 'HIDDEN';
type Action = 'hide' | 'restore' | 'remove';

const FILTERS = [
  { value: 'all', label: 'All' },
  { value: 'reported', label: 'Reported' },
  { value: 'HIDDEN', label: 'Hidden' },
] as const;

const STATUS_LABEL: Record<CommunityContentStatus, string> = {
  ACTIVE: 'Live',
  HIDDEN: 'Hidden',
  REMOVED: 'Removed',
};

/** Newest first (the list is inverted), one entry per id. */
function merge(current: AdminCommunityPost[], incoming: AdminCommunityPost[]) {
  const byId = new Map(current.map((post) => [post.id, post]));
  for (const post of incoming) byId.set(post.id, post);
  return [...byId.values()].sort((a, b) => (a.id < b.id ? 1 : -1));
}

const isCategory = (value: string | undefined): value is CommunityCategory =>
  value !== undefined && (COMMUNITY_CATEGORIES as readonly string[]).includes(value);

export default function StaffSection() {
  const { collegeId, category } = useLocalSearchParams<{ collegeId: string; category: string }>();
  if (!isCategory(category)) return <ErrorState error={new Error('Unknown section')} />;
  return <SectionChat collegeId={collegeId} category={category} />;
}

/** Staff: a section's messages as a chat, read-only, with hide / restore / remove on each. */
function SectionChat({ collegeId, category }: { collegeId: string; category: CommunityCategory }) {
  const toast = useToast();
  const meta = CATEGORY_META[category];
  const [background, foreground] = tints[meta.tint];
  const college = useQuery({
    queryKey: ['admin', 'community', collegeId],
    queryFn: ({ signal }) => adminService.communityChannels(collegeId, signal).then((r) => r.data),
  });
  const collegeName = college.data?.community.college.name;

  const [filter, setFilter] = useState<Filter>('all');
  const [posts, setPosts] = useState<AdminCommunityPost[] | null>(null);
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [loadingOlder, setLoadingOlder] = useState(false);
  const [error, setError] = useState<unknown>(null);
  const [reload, setReload] = useState(0);
  const [menuFor, setMenuFor] = useState<AdminCommunityPost | null>(null);
  const [acting, setActing] = useState<{ post: AdminCommunityPost; action: Action } | null>(null);

  const fetchPage = useCallback(
    (pageNumber: number, signal?: AbortSignal) =>
      adminService.communityPosts(
        {
          collegeId,
          category,
          page: pageNumber,
          limit: PAGE,
          ...(filter === 'reported' ? { reported: 'true' as const } : {}),
          ...(filter === 'HIDDEN' ? { status: 'HIDDEN' as const } : {}),
        },
        signal,
      ),
    [collegeId, category, filter],
  );

  useEffect(() => {
    const controller = new AbortController();
    fetchPage(1, controller.signal)
      .then((result) => {
        setPosts(result.data);
        setPage(1);
        setTotalPages(result.meta?.totalPages ?? 1);
        setError(null);
      })
      .catch((caught: unknown) => {
        if (!controller.signal.aborted) setError(caught);
      });
    const timer = setInterval(() => {
      if (AppState.currentState !== 'active') return;
      fetchPage(1)
        .then((result) => setPosts((current) => merge(current ?? [], result.data)))
        .catch(() => undefined);
    }, POLL_MS);
    return () => {
      controller.abort();
      clearInterval(timer);
    };
  }, [fetchPage, reload]);

  async function loadOlder() {
    if (loadingOlder || page >= totalPages) return;
    setLoadingOlder(true);
    try {
      const result = await fetchPage(page + 1);
      setPosts((current) => merge(current ?? [], result.data));
      setPage(page + 1);
      setTotalPages(result.meta?.totalPages ?? totalPages);
    } catch {
      // Scrolling up again retries.
    } finally {
      setLoadingOlder(false);
    }
  }

  const replace = (next: AdminCommunityPost) =>
    setPosts((current) => (current ?? []).map((post) => (post.id === next.id ? next : post)));

  return (
    <View style={styles.root}>
      <ChatHeader
        leading={
          <View style={[styles.headerIcon, { backgroundColor: background }]}>
            <Icon name={meta.icon} size={20} color={foreground} />
          </View>
        }
        title={COMMUNITY_CATEGORY_LABELS[category]}
        subtitle={collegeName ? `${collegeName} · moderation` : meta.hint}
      />
      <View style={styles.filters}>
        <Segmented
          options={FILTERS}
          value={filter}
          onChange={(next) => {
            setPosts(null);
            setFilter(next);
          }}
        />
      </View>
      {error ? (
        <ErrorState
          error={error}
          onRetry={() => {
            setError(null);
            setPosts(null);
            setReload((n) => n + 1);
          }}
        />
      ) : !posts ? (
        <LoadingView />
      ) : posts.length === 0 ? (
        <View style={styles.empty}>
          <View style={[styles.emptyIcon, { backgroundColor: background }]}>
            <Icon name={meta.icon} size={28} color={foreground} />
          </View>
          <AppText variant="heading" align="center">
            No messages
          </AppText>
          <AppText align="center">
            {filter === 'all' ? 'No one has written here yet.' : 'Nothing matches this filter.'}
          </AppText>
        </View>
      ) : (
        <FlatList
          inverted
          data={posts}
          keyExtractor={(item) => item.id}
          contentContainerStyle={styles.listContent}
          onEndReached={() => void loadOlder()}
          onEndReachedThreshold={0.3}
          ListFooterComponent={
            <View style={styles.notice}>
              <Icon name="shield-checkmark" size={13} color={colors.accent} />
              <AppText variant="caption" color={colors.body} style={styles.flex}>
                {loadingOlder
                  ? 'Loading earlier messages…'
                  : 'Long-press a message to hide, restore or remove it. Hiding tells the author why and can be undone.'}
              </AppText>
            </View>
          }
          renderItem={({ item, index }) => {
            const older = posts[index + 1];
            const newDay = !older || dayLabel(older.createdAt) !== dayLabel(item.createdAt);
            return (
              <View>
                {newDay ? <DaySeparator label={dayLabel(item.createdAt)} /> : null}
                <Message post={item} onLongPress={() => setMenuFor(item)} />
              </View>
            );
          }}
        />
      )}

      <Sheet visible={menuFor !== null} onClose={() => setMenuFor(null)}>
        {menuFor ? (
          <>
            <SheetOption
              icon="copy-outline"
              label="Copy text"
              onPress={() => {
                void Clipboard.setStringAsync(menuFor.body);
                setMenuFor(null);
                toast('Copied');
              }}
            />
            {menuFor.status === 'ACTIVE' ? (
              <SheetOption
                icon="eye-off-outline"
                label="Hide"
                onPress={() => {
                  setActing({ post: menuFor, action: 'hide' });
                  setMenuFor(null);
                }}
              />
            ) : null}
            {menuFor.status === 'HIDDEN' ? (
              <SheetOption
                icon="eye-outline"
                label="Restore"
                onPress={() => {
                  setActing({ post: menuFor, action: 'restore' });
                  setMenuFor(null);
                }}
              />
            ) : null}
            {menuFor.status !== 'REMOVED' ? (
              <SheetOption
                icon="trash-outline"
                label="Remove for good"
                danger
                onPress={() => {
                  setActing({ post: menuFor, action: 'remove' });
                  setMenuFor(null);
                }}
              />
            ) : null}
          </>
        ) : null}
      </Sheet>

      <ReasonSheet
        request={acting}
        onClose={() => setActing(null)}
        onDone={(next) => {
          replace(next);
          setActing(null);
          toast(
            next.status === 'ACTIVE'
              ? 'Message restored'
              : next.status === 'HIDDEN'
                ? 'Message hidden'
                : 'Message removed',
          );
        }}
      />
    </View>
  );
}

function Message({ post, onLongPress }: { post: AdminCommunityPost; onLongPress: () => void }) {
  const held = post.status !== 'ACTIVE';
  return (
    <View style={styles.row}>
      <Pressable
        onLongPress={onLongPress}
        delayLongPress={300}
        accessibilityRole="button"
        accessibilityHint="Long-press for moderation actions"
        style={[
          styles.bubble,
          post.openReports > 0 && styles.bubbleReported,
          held && styles.bubbleHeld,
        ]}
      >
        <View style={styles.nameRow}>
          <AppText
            variant="smallStrong"
            color={colors.action}
            numberOfLines={1}
            style={styles.flex}
          >
            {post.author.name}
          </AppText>
          {held ? (
            <Badge
              label={STATUS_LABEL[post.status]}
              tint={post.status === 'HIDDEN' ? 'amber' : 'rose'}
            />
          ) : null}
          {post.openReports > 0 ? (
            <Badge label={`${post.openReports}`} tint="rose" icon="flag" />
          ) : null}
        </View>
        {post.title ? <AppText variant="bodyStrong">{post.title}</AppText> : null}
        {post.imageUrl ? <PostPhoto url={post.imageUrl} height={190} width={230} zoomable /> : null}
        {post.body ? <AppText color={colors.ink}>{post.body}</AppText> : null}
        {post.moderationNote ? (
          <AppText variant="caption" color={colors.body}>
            Note: {post.moderationNote}
          </AppText>
        ) : null}
        <View style={styles.meta}>
          {post.commentCount > 0 ? (
            <AppText variant="caption">{plural(post.commentCount, 'reply', 'replies')}</AppText>
          ) : null}
          <AppText variant="caption">{clockTime(post.createdAt)}</AppText>
        </View>
      </Pressable>
    </View>
  );
}

const ACTION_COPY: Record<Action, { title: string; confirm: string; required: boolean }> = {
  hide: { title: 'Hide this message?', confirm: 'Hide', required: true },
  restore: { title: 'Restore this message?', confirm: 'Restore', required: false },
  remove: { title: 'Remove for good?', confirm: 'Remove', required: true },
};

function ReasonSheet({
  request,
  onClose,
  onDone,
}: {
  request: { post: AdminCommunityPost; action: Action } | null;
  onClose: () => void;
  onDone: (post: AdminCommunityPost) => void;
}) {
  const [reason, setReason] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const copy = request ? ACTION_COPY[request.action] : null;

  async function confirm() {
    if (!request || !copy) return;
    const text = reason.trim();
    if (copy.required && !text) {
      setError('Give a reason. The author sees it.');
      return;
    }
    setBusy(true);
    try {
      const result = await adminService.communityPostAction(
        request.post.id,
        request.action,
        text || undefined,
      );
      setReason('');
      setError(null);
      onDone(result.data);
    } catch (caught) {
      setError(errorMessage(caught));
    } finally {
      setBusy(false);
    }
  }

  return (
    <Sheet
      visible={request !== null}
      onClose={() => {
        setReason('');
        setError(null);
        onClose();
      }}
      title={copy?.title}
    >
      <View style={styles.reason}>
        <AppText variant="small">
          {request?.action === 'remove'
            ? 'This cannot be undone. The author is told why.'
            : request?.action === 'hide'
              ? 'Only the author will see it, with your reason.'
              : 'It shows in the chat again.'}
        </AppText>
        <TextField
          placeholder={copy?.required ? 'Reason (required)' : 'Note (optional)'}
          value={reason}
          onChangeText={(text) => {
            setReason(text);
            setError(null);
          }}
          maxLength={500}
          error={error ?? undefined}
        />
        <Button
          title={copy?.confirm ?? 'Confirm'}
          variant={request?.action === 'remove' ? 'danger' : 'primary'}
          loading={busy}
          onPress={() => void confirm()}
        />
      </View>
    </Sheet>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: '#eef2f7' },
  flex: { flex: 1 },
  headerIcon: {
    width: 38,
    height: 38,
    borderRadius: 19,
    alignItems: 'center',
    justifyContent: 'center',
  },
  filters: {
    paddingHorizontal: space.md,
    paddingVertical: space.sm,
    backgroundColor: colors.surface,
  },
  listContent: { paddingHorizontal: space.md, paddingVertical: space.md },
  empty: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    gap: space.sm,
    padding: space.xxl,
  },
  emptyIcon: {
    width: 64,
    height: 64,
    borderRadius: 32,
    alignItems: 'center',
    justifyContent: 'center',
  },
  notice: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    alignSelf: 'center',
    maxWidth: 320,
    marginVertical: space.md,
    padding: space.sm,
    borderRadius: radius.sm,
    backgroundColor: colors.surface,
  },
  row: { flexDirection: 'row', marginTop: space.sm },
  bubble: {
    maxWidth: '88%',
    paddingHorizontal: space.md,
    paddingTop: space.sm,
    paddingBottom: 6,
    borderRadius: radius.lg,
    borderBottomLeftRadius: 4,
    gap: 3,
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: 'transparent',
  },
  bubbleReported: { borderColor: colors.danger },
  bubbleHeld: { opacity: 0.7 },
  nameRow: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  meta: { flexDirection: 'row', alignItems: 'center', justifyContent: 'flex-end', gap: 6 },
  reason: { gap: space.md, paddingHorizontal: space.lg },
});
