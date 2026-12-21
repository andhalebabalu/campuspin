import type { AdminCommunityCollege } from '@platform/contracts';
import { useInfiniteQuery } from '@tanstack/react-query';
import { router } from 'expo-router';
import { useState } from 'react';
import { FlatList, Pressable, StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import {
  AppText,
  Badge,
  Button,
  EmptyState,
  ErrorState,
  Icon,
  IconButton,
  ListSkeleton,
  Segmented,
  TabHeader,
  TextField,
} from '@/components/ui';
import { plural, timeAgo } from '@/lib/format';
import { useSession } from '@/lib/session';
import { adminService } from '@/services/admin.service';
import { colors, radius, shadows, space } from '@/theme/tokens';

type Filter = 'active' | 'reported' | 'all';

const FILTERS = [
  { value: 'active', label: 'Active' },
  { value: 'reported', label: 'Reported' },
  { value: 'all', label: 'All colleges' },
] as const;

/**
 * Staff home. Moderators see every college's community (one per college) and open one to see its
 * sections. Other staff work only in the web admin panel.
 */
export default function Staff() {
  const { user } = useSession();
  if (!user?.permissions.includes('community.moderate')) return <WebOnly />;
  return <Communities />;
}

function Communities() {
  const { logout } = useSession();
  const [filter, setFilter] = useState<Filter>('active');
  const [input, setInput] = useState('');
  const [q, setQ] = useState('');
  const query = useInfiniteQuery({
    queryKey: ['admin', 'communities', filter, q],
    initialPageParam: 1,
    queryFn: ({ pageParam, signal }) =>
      adminService.communities(
        {
          page: pageParam,
          limit: 30,
          ...(q ? { q } : {}),
          ...(filter === 'reported' ? { reported: 'true' as const } : {}),
          ...(filter === 'all' ? { all: 'true' as const } : {}),
        },
        signal,
      ),
    getNextPageParam: (last) =>
      last.meta && last.meta.page < last.meta.totalPages ? last.meta.page + 1 : undefined,
  });
  const rows = query.data?.pages.flatMap((page) => page.data) ?? [];
  const total = query.data?.pages[0]?.meta?.total;

  return (
    <View style={styles.root}>
      <TabHeader
        title="Communities"
        subtitle={total === undefined ? 'One community per college' : `${total} colleges`}
        right={<IconButton icon="log-out-outline" label="Sign out" onPress={() => void logout()} />}
      />
      <View style={styles.filters}>
        <TextField
          icon="search"
          placeholder="College name or city"
          value={input}
          onChangeText={setInput}
          returnKeyType="search"
          onSubmitEditing={() => setQ(input.trim())}
          onBlur={() => setQ(input.trim())}
        />
        <Segmented options={FILTERS} value={filter} onChange={setFilter} />
      </View>
      {query.isPending ? (
        <ListSkeleton count={6} height={88} />
      ) : query.isError ? (
        <ErrorState error={query.error} onRetry={() => void query.refetch()} />
      ) : (
        <FlatList
          data={rows}
          keyExtractor={(row) => row.college.id}
          contentContainerStyle={styles.list}
          refreshing={query.isRefetching && !query.isFetchingNextPage}
          onRefresh={() => void query.refetch()}
          onEndReached={() => {
            if (query.hasNextPage && !query.isFetchingNextPage) void query.fetchNextPage();
          }}
          onEndReachedThreshold={0.4}
          ListEmptyComponent={
            <EmptyState
              icon="people-outline"
              title="No communities"
              message={
                filter === 'reported'
                  ? 'No college has open reports.'
                  : 'No college has members or messages yet. Pick “All colleges” to see them all.'
              }
            />
          }
          renderItem={({ item }) => <CommunityRow row={item} />}
        />
      )}
    </View>
  );
}

function CommunityRow({ row }: { row: AdminCommunityCollege }) {
  return (
    <Pressable
      accessibilityRole="button"
      onPress={() =>
        router.push({ pathname: '/staff/[collegeId]', params: { collegeId: row.college.id } })
      }
      style={({ pressed }) => [styles.card, pressed && styles.pressed]}
    >
      <View style={styles.cardIcon}>
        <Icon name="people" size={20} color={colors.surface} />
      </View>
      <View style={styles.flex}>
        <AppText variant="bodyStrong" color={colors.brand} numberOfLines={1}>
          {row.college.name}
        </AppText>
        <AppText variant="caption" numberOfLines={1}>
          {row.college.city} · {row.lastMessageAt ? timeAgo(row.lastMessageAt) : 'No messages yet'}
        </AppText>
        <AppText variant="small">
          {plural(row.members, 'member')} · {plural(row.messages, 'message')}
          {row.hidden > 0 ? ` · ${row.hidden} hidden` : ''}
        </AppText>
      </View>
      {row.openReports > 0 ? <Badge label={`${row.openReports} reports`} tint="rose" /> : null}
      <Icon name="chevron-forward" size={18} color={colors.muted} />
    </Pressable>
  );
}

/** Staff without community moderation: the rest of the admin panel is web-only. */
function WebOnly() {
  const { user, logout } = useSession();
  const insets = useSafeAreaInsets();
  return (
    <View
      style={[
        styles.webOnly,
        { paddingTop: insets.top + space.xxxl, paddingBottom: insets.bottom + space.xl },
      ]}
    >
      <View style={styles.webOnlyBody}>
        <View style={styles.webOnlyIcon}>
          <Icon name="desktop-outline" size={34} color={colors.action} />
        </View>
        <AppText variant="title" align="center">
          Use the web admin panel
        </AppText>
        <AppText align="center">
          {user?.name ? `${user.name}, your` : 'Your'} account is a staff account. The admin panel
          (verifications, reports and moderation) is on the CampusPin website.
        </AppText>
        <AppText variant="small" align="center" color={colors.muted}>
          The mobile app is for students, businesses and community moderators.
        </AppText>
      </View>
      <Button
        title="Sign out"
        variant="outline"
        icon="log-out-outline"
        onPress={() => void logout()}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: colors.canvas },
  flex: { flex: 1, gap: 2 },
  filters: { gap: space.sm, paddingHorizontal: space.lg, paddingBottom: space.md },
  list: { gap: space.sm, paddingHorizontal: space.lg, paddingBottom: space.xxxl },
  card: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: space.md,
    padding: space.md,
    borderRadius: radius.lg,
    backgroundColor: colors.surface,
    ...shadows.sm,
  },
  pressed: { opacity: 0.85 },
  cardIcon: {
    width: 42,
    height: 42,
    borderRadius: 21,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.brand,
  },
  webOnly: { flex: 1, paddingHorizontal: space.xxl, backgroundColor: colors.canvas },
  webOnlyBody: { flex: 1, alignItems: 'center', justifyContent: 'center', gap: space.md },
  webOnlyIcon: {
    width: 76,
    height: 76,
    borderRadius: radius.xl,
    backgroundColor: colors.actionSoft,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: space.sm,
  },
});
