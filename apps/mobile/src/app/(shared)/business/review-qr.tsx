import { useQuery } from '@tanstack/react-query';
import { Redirect, router, Stack } from 'expo-router';
import { Pressable, StyleSheet, View } from 'react-native';
import { AppText, Card, EmptyState, ErrorState, Icon, ListSkeleton, Screen } from '@/components/ui';
import { businessService } from '@/services/business.service';
import { colors, space } from '@/theme/tokens';

/**
 * "Review QR" from the dashboard: every live listing has its own code. With one live listing this
 * opens its code straight away; with several, the owner picks the place.
 */
export default function ReviewQrPicker() {
  const listings = useQuery({
    queryKey: ['business', 'listings'],
    queryFn: ({ signal }) => businessService.listings(signal).then((r) => r.data),
  });
  const live = (listings.data ?? []).filter((listing) => listing.status === 'ACTIVE');
  const only = live.length === 1 ? live[0] : undefined;

  if (only) {
    return <Redirect href={{ pathname: '/business/qr/[id]', params: { id: only.id, name: only.name } }} />;
  }

  return (
    <>
      <Stack.Screen options={{ title: 'Review QR code' }} />
      <Screen>
        {listings.isPending ? (
          <ListSkeleton />
        ) : listings.isError ? (
          <ErrorState error={listings.error} onRetry={() => void listings.refetch()} />
        ) : live.length === 0 ? (
          <EmptyState
            icon="qr-code-outline"
            title="No live listing yet"
            message="A review QR code is ready as soon as our team approves one of your listings."
            actionLabel="Go to my listings"
            onAction={() => router.navigate('/dashboard')}
          />
        ) : (
          <View style={styles.stack}>
            <AppText variant="small">Choose the place to make a review QR code for.</AppText>
            {live.map((listing) => (
              <Pressable
                key={listing.id}
                accessibilityRole="button"
                onPress={() =>
                  router.push({ pathname: '/business/qr/[id]', params: { id: listing.id, name: listing.name } })
                }
              >
                <Card style={styles.row}>
                  <Icon name="qr-code-outline" size={22} color={colors.action} />
                  <View style={styles.flex}>
                    <AppText variant="bodyStrong" numberOfLines={1}>
                      {listing.name}
                    </AppText>
                    <AppText variant="small" numberOfLines={1}>
                      {[listing.primaryCategory?.name, listing.city].filter(Boolean).join(' · ')}
                    </AppText>
                  </View>
                  <Icon name="chevron-forward" size={18} color={colors.muted} />
                </Card>
              </Pressable>
            ))}
          </View>
        )}
      </Screen>
    </>
  );
}

const styles = StyleSheet.create({
  stack: { gap: space.md },
  flex: { flex: 1 },
  row: { flexDirection: 'row', alignItems: 'center', gap: space.md },
});
