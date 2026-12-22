import { COMMUNITY_CATEGORY_LABELS, type CommunityPost } from '@platform/contracts';
import { Image } from 'expo-image';
import { router } from 'expo-router';
import { useState } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import { PhotoViewer } from '@/components/photo-viewer';
import { AppText, Avatar, Badge, Icon } from '@/components/ui';
import { eventTime, timeAgo } from '@/lib/format';
import { mediaUrl } from '@/lib/media';
import { colors, radius, shadows, space } from '@/theme/tokens';
import { CATEGORY_META } from './meta';

/** A community post as a card (feed, member profile). Opens the post with its comments. */
export function PostCard({ post }: { post: CommunityPost }) {
  const meta = CATEGORY_META[post.category];
  return (
    <Pressable
      accessibilityRole="button"
      onPress={() => router.push({ pathname: '/post/[id]', params: { id: post.id } })}
      style={({ pressed }) => [styles.card, pressed && styles.pressed]}
    >
      <View style={styles.head}>
        <Avatar name={post.author.displayName} imageUrl={post.author.avatarUrl} size={36} verified={post.author.verifiedStudent} />
        <View style={styles.flex}>
          <AppText variant="smallStrong" color={colors.ink} numberOfLines={1}>
            {post.author.displayName}
          </AppText>
          <AppText variant="caption">{timeAgo(post.createdAt)}</AppText>
        </View>
        <Badge label={COMMUNITY_CATEGORY_LABELS[post.category]} tint={meta.tint} icon={meta.icon} />
      </View>
      {post.title ? <AppText variant="subheading">{post.title}</AppText> : null}
      {post.body ? <AppText numberOfLines={4}>{post.body}</AppText> : null}
      {post.imageUrl ? <PostPhoto url={post.imageUrl} height={180} /> : null}
      {post.event ? <EventBox event={post.event} /> : null}
      <View style={styles.foot}>
        <View style={styles.stat}>
          <Icon name={post.myReaction ? 'heart' : 'heart-outline'} size={16} color={post.myReaction ? colors.danger : colors.muted} />
          <AppText variant="small">{post.reactionCount}</AppText>
        </View>
        <View style={styles.stat}>
          <Icon name="chatbubble-outline" size={15} color={colors.muted} />
          <AppText variant="small">{post.commentCount}</AppText>
        </View>
        {post.visibility === 'PUBLIC' ? (
          <View style={styles.stat}>
            <Icon name="globe-outline" size={15} color={colors.muted} />
            <AppText variant="small">Public</AppText>
          </View>
        ) : null}
      </View>
    </Pressable>
  );
}

/**
 * The photo of a post or chat message. With `zoomable` a tap opens it full screen; without, the tap
 * goes to whatever the photo sits in (a card that opens the post).
 */
export function PostPhoto({
  url,
  height = 220,
  width,
  zoomable = false,
}: {
  url: string;
  height?: number;
  /** Needed inside a bubble that sizes to its content; elsewhere the photo is full width. */
  width?: number;
  zoomable?: boolean;
}) {
  const [open, setOpen] = useState(false);
  const image = (
    <Image source={{ uri: mediaUrl(url) }} style={[styles.photo, { height }, width ? { width } : null]} contentFit="cover" transition={150} accessibilityLabel="Photo" />
  );
  if (!zoomable) return image;
  return (
    <>
      <Pressable accessibilityRole="imagebutton" accessibilityLabel="Open photo" onPress={() => setOpen(true)}>
        {image}
      </Pressable>
      <PhotoViewer url={open ? url : null} onClose={() => setOpen(false)} />
    </>
  );
}

export function EventBox({ event }: { event: NonNullable<CommunityPost['event']> }) {
  return (
    <View style={styles.event}>
      <View style={styles.eventIcon}>
        <Icon name="calendar" size={18} color={colors.warning} />
      </View>
      <View style={styles.flex}>
        <AppText variant="smallStrong" color={colors.ink}>
          {eventTime(event.startsAt)}
        </AppText>
        {event.location ? <AppText variant="small">{event.location}</AppText> : null}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    gap: space.sm,
    padding: space.lg,
    borderRadius: radius.lg,
    backgroundColor: colors.surface,
    borderWidth: StyleSheet.hairlineWidth,
    borderColor: colors.line,
    ...shadows.sm,
  },
  pressed: { opacity: 0.92 },
  photo: { width: '100%', borderRadius: radius.md, backgroundColor: colors.subtle },
  head: { flexDirection: 'row', alignItems: 'center', gap: space.sm },
  flex: { flex: 1 },
  foot: { flexDirection: 'row', gap: space.lg, marginTop: space.xs },
  stat: { flexDirection: 'row', alignItems: 'center', gap: 4 },
  event: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: space.sm,
    padding: space.sm,
    borderRadius: radius.md,
    backgroundColor: colors.warningSoft,
  },
  eventIcon: {
    width: 34,
    height: 34,
    borderRadius: radius.sm,
    backgroundColor: colors.surface,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
