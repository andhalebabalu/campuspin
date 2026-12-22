import type { AppRelease } from '@platform/contracts';
import * as SecureStore from 'expo-secure-store';
import { Image } from 'expo-image';
import { useEffect, useState } from 'react';
import { Linking, ScrollView, StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { AppText, Button, Icon, Sheet, useToast } from '@/components/ui';
import { SITE_URL } from '@/lib/env';
import { colors, radius, space } from '@/theme/tokens';

/** The update the user last chose "Later" for: they are not asked again for that version. */
const DISMISSED_KEY = 'campuspin.updateDismissed';

const downloadUrl = (release: AppRelease) => release.downloadUrl ?? `${SITE_URL}/download`;

function useOpenDownload(release: AppRelease) {
  const toast = useToast();
  return () =>
    void Linking.openURL(downloadUrl(release)).catch(() =>
      toast(`Open ${downloadUrl(release)} in your browser.`, 'error'),
    );
}

/** This version no longer works with CampusPin: the only way on is the new APK. */
export function UpdateRequiredScreen({
  installed,
  release,
}: {
  installed: string;
  release: AppRelease;
}) {
  const insets = useSafeAreaInsets();
  const openDownload = useOpenDownload(release);
  return (
    <ScrollView
      style={styles.root}
      contentContainerStyle={[
        styles.content,
        { paddingTop: insets.top + space.xxxl, paddingBottom: insets.bottom + space.xl },
      ]}
    >
      <Image
        source={require('@/assets/images/logo-full.png')}
        style={styles.logo}
        contentFit="contain"
        accessibilityLabel="CampusPin"
      />
      <View style={styles.main}>
        <View style={styles.badge}>
          <Icon name="cloud-download-outline" size={34} color={colors.action} />
        </View>
        <AppText variant="title" align="center" accessibilityRole="header">
          Update required
        </AppText>
        <AppText variant="body" align="center">
          This version of the app ({installed}) no longer works with CampusPin. Download version{' '}
          {release.latestVersion ?? release.minimumVersion} to carry on. Your account and saved
          places stay as they are.
        </AppText>
        {release.notes && <Notes text={release.notes} />}
      </View>
      <View style={styles.actions}>
        <Button
          title="Download the update"
          size="lg"
          icon="download-outline"
          onPress={openDownload}
        />
        <AppText variant="small" color={colors.muted} align="center">
          Android asks once to allow installs from your browser. Install over this app: nothing is
          lost.
        </AppText>
      </View>
    </ScrollView>
  );
}

/** A newer version exists: asked once per version, on top of the app. */
export function UpdateAvailableSheet({ release }: { release: AppRelease }) {
  const openDownload = useOpenDownload(release);
  const version = release.latestVersion;
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    if (!version) return;
    let cancelled = false;
    SecureStore.getItemAsync(DISMISSED_KEY)
      .then((dismissed) => {
        if (!cancelled && dismissed !== version) setVisible(true);
      })
      .catch(() => {
        if (!cancelled) setVisible(true);
      });
    return () => {
      cancelled = true;
    };
  }, [version]);

  const later = () => {
    setVisible(false);
    if (version) void SecureStore.setItemAsync(DISMISSED_KEY, version).catch(() => undefined);
  };

  if (!version) return null;
  return (
    <Sheet visible={visible} onClose={later} title={`Version ${version} is out`}>
      <View style={styles.sheet}>
        <AppText variant="body">
          A new version of CampusPin is ready. Install it over this one: nothing is lost.
        </AppText>
        {release.notes && <Notes text={release.notes} />}
        <Button
          title="Download"
          icon="download-outline"
          onPress={() => {
            later();
            openDownload();
          }}
        />
        <Button title="Later" variant="ghost" onPress={later} />
      </View>
    </Sheet>
  );
}

function Notes({ text }: { text: string }) {
  return (
    <View style={styles.notes}>
      <AppText variant="smallStrong" color={colors.ink}>
        What’s new
      </AppText>
      <AppText variant="small">{text}</AppText>
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: colors.surface },
  content: { flexGrow: 1, paddingHorizontal: space.xxl, alignItems: 'center' },
  logo: { width: '70%', aspectRatio: 1410 / 388 },
  main: {
    flex: 1,
    alignSelf: 'stretch',
    alignItems: 'center',
    justifyContent: 'center',
    gap: space.md,
  },
  badge: {
    width: 72,
    height: 72,
    borderRadius: 36,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.actionSoft,
    marginBottom: space.sm,
  },
  notes: {
    alignSelf: 'stretch',
    gap: space.xs,
    padding: space.lg,
    borderRadius: radius.lg,
    backgroundColor: colors.subtle,
  },
  actions: { alignSelf: 'stretch', gap: space.md },
  sheet: { gap: space.md },
});
