import { COMMUNITY_CATEGORY_LABELS, type CommunityCategory } from '@platform/contracts';
import { useQuery } from '@tanstack/react-query';
import { router, useLocalSearchParams } from 'expo-router';
import { Pressable, StyleSheet, View } from 'react-native';
import { ChatHeader } from '@/components/chat';
import { AppText, Badge, ErrorState, Icon, ListSkeleton, Screen } from '@/components/ui';
import { CATEGORY_META } from '@/features/community/meta';
import { plural, timeAgo } from '@/lib/format';
import { adminService } from '@/services/admin.service';
import { colors, radius, shadows, space, tints } from '@/theme/tokens';

const POLL_MS = 20_000;

/** Staff: one college's community, its sections with counts and each section's latest message. */
export default function CollegeCommunity() {
  const { collegeId } = useLocalSearchParams<{ collegeId: string }>();
  const query = useQuery({
    queryKey: ['admin', 'community', collegeId],
    queryFn: ({ signal }) => adminService.communityChannels(collegeId, signal).then((r) => r.data),
    refetchInterval: POLL_MS,
  });
  const community = query.data?.community;
  const open = (category: CommunityCategory) =>
    router.push({ pathname: '/staff/[collegeId]/[category]', params: { collegeId, category } });

  return (
    <View style={styles.root}>
      <ChatHeader
        leading={
          <View style={styles.headerIcon}>
            <Icon name="people" size={20} color={colors.surface} />
          </View>
        }
        title={community?.college.name ?? 'Community'}
        subtitle={
          community
            ? `${community.college.city} · ${plural(community.members, 'member')} · ${plural(community.messages, 'message')}`
            : undefined
        }
      />
      {query.isPending ? (
        <ListSkeleton count={8} height={84} />
      ) : query.isError ? (
        <ErrorState error={query.error} onRetry={() => void query.refetch()} />
      ) : (
        <Screen refreshing={query.isRefetching} onRefresh={() => void query.refetch()}>
          <View style={styles.stats}>
            <Stat label="Members" value={query.data.community.members} />
            <Stat label="Messages" value={query.data.community.messages} />
            <Stat label="Hidden" value={query.data.community.hidden} />
            <Stat label="Reports" value={query.data.community.openReports} danger />
          </View>
          <AppText variant="heading" color={colors.brand} style={styles.heading}>
            Sections
          </AppText>
          <View style={styles.list}>
            {query.data.channels.map((channel) => {
              const meta = CATEGORY_META[channel.category];
              const [background, foreground] = tints[meta.tint];
              const last = channel.lastMessage;
              return (
                <Pressable
                  key={channel.category}
                  accessibilityRole="button"
                  accessibilityLabel={COMMUNITY_CATEGORY_LABELS[channel.category]}
                  onPress={() => open(channel.category)}
                  style={({ pressed }) => [styles.row, pressed && styles.pressed]}
                >
                  <View style={[styles.rowIcon, { backgroundColor: background }]}>
                    <Icon name={meta.icon} size={20} color={foreground} />
                  </View>
                  <View style={styles.flex}>
                    <View style={styles.rowTop}>
                      <AppText
                        variant="bodyStrong"
                        color={colors.ink}
                        numberOfLines={1}
                        style={styles.flex}
                      >
                        {COMMUNITY_CATEGORY_LABELS[channel.category]}
                      </AppText>
                      {last ? <AppText variant="caption">{timeAgo(last.createdAt)}</AppText> : null}
                    </View>
                    <AppText variant="small" numberOfLines={1}>
                      {last ? `${last.authorName}: ${last.text}` : meta.hint}
                    </AppText>
                    <AppText variant="caption">
                      {plural(channel.messages, 'message')}
                      {channel.hidden > 0 ? ` · ${channel.hidden} hidden` : ''}
                      {channel.removed > 0 ? ` · ${channel.removed} removed` : ''}
                    </AppText>
                  </View>
                  {channel.openReports > 0 ? (
                    <Badge label={`${channel.openReports}`} tint="rose" icon="flag" />
                  ) : null}
                </Pressable>
              );
            })}
          </View>
        </Screen>
      )}
    </View>
  );
}

function Stat({
  label,
  value,
  danger = false,
}: {
  label: string;
  value: number;
  danger?: boolean;
}) {
  return (
    <View style={styles.stat}>
      <AppText variant="heading" color={danger && value > 0 ? colors.danger : colors.ink}>
        {value}
      </AppText>
      <AppText variant="caption">{label}</AppText>
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: colors.canvas },
  flex: { flex: 1 },
  headerIcon: {
    width: 38,
    height: 38,
    borderRadius: 19,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.brand,
  },
  stats: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    padding: space.md,
    borderRadius: radius.lg,
    backgroundColor: colors.surface,
    ...shadows.sm,
  },
  stat: { alignItems: 'center', flex: 1 },
  heading: { marginTop: space.xl, marginBottom: space.sm },
  list: { gap: space.sm },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: space.md,
    padding: space.md,
    borderRadius: radius.lg,
    backgroundColor: colors.surface,
    ...shadows.sm,
  },
  pressed: { opacity: 0.85 },
  rowIcon: {
    width: 42,
    height: 42,
    borderRadius: 21,
    alignItems: 'center',
    justifyContent: 'center',
  },
  rowTop: { flexDirection: 'row', alignItems: 'center', gap: space.sm },
});
