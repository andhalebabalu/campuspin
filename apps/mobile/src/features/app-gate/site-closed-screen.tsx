import type { SiteStatus } from '@platform/contracts';
import { Image } from 'expo-image';
import { useCallback, useState } from 'react';
import {
  KeyboardAvoidingView,
  Linking,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  View,
} from 'react-native';
import Animated, { FadeInDown, ReduceMotion } from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { AppText, Button } from '@/components/ui';
import { SITE_URL } from '@/lib/env';
import { colors, radius, space, type as typeScale } from '@/theme/tokens';
import { Countdown } from './countdown';
import { StaffSignIn } from './staff-sign-in';
import { WaitlistForm } from './waitlist-form';

const COVERAGE = 'Pune, Nashik & Ahilyanagar';

const IST_DAY = new Intl.DateTimeFormat('en-IN', {
  timeZone: 'Asia/Kolkata',
  day: 'numeric',
  month: 'long',
  year: 'numeric',
});
const IST_TIME = new Intl.DateTimeFormat('en-IN', {
  timeZone: 'Asia/Kolkata',
  hour: 'numeric',
  minute: '2-digit',
});

/** Each block rises in a little after the one above it; skipped when the phone reduces motion. */
const rise = (order: number) =>
  FadeInDown.delay(120 + order * 90)
    .duration(520)
    .reduceMotion(ReduceMotion.System);

/**
 * What the app shows while CampusPin is closed (unless this phone's network is on the admin's
 * allowed list): "Launching soon" with a countdown and the waitlist, or "Back soon" during
 * maintenance. `unreachable`: the status could not be read, so the app stays shut and offers a
 * retry, as the website does.
 */
export function SiteClosedScreen({
  status,
  unreachable = false,
  checking = false,
  onRetry,
}: {
  status: SiteStatus | null;
  unreachable?: boolean;
  checking?: boolean;
  onRetry: () => void;
}) {
  const insets = useSafeAreaInsets();
  const [arrived, setArrived] = useState(false);
  const [staffOpen, setStaffOpen] = useState(false);

  const launching = !unreachable && status?.mode === 'LAUNCHING';
  const wanted = launching ? status?.launchAt : status?.maintenanceUntil;
  // A time already passed gets no countdown (it would only ask again and again).
  const target =
    !unreachable && status && wanted && new Date(wanted).getTime() > new Date(status.now).getTime()
      ? wanted
      : null;

  // At zero the site opens (launch) or should be back: ask again, which lets the app in.
  const onDone = useCallback(() => {
    setArrived(true);
    setTimeout(onRetry, 2500);
  }, [onRetry]);

  const day = target ? IST_DAY.format(new Date(target)) : null;
  const title = arrived
    ? 'We’re live.'
    : unreachable
      ? 'Can’t reach CampusPin.'
      : launching
        ? day
          ? `Opening ${day}.`
          : 'Opening soon.'
        : 'Back soon.';
  const lead = unreachable
    ? 'Check your internet connection and try again. If it keeps happening, we may be updating something.'
    : (status?.message ??
      (launching
        ? 'Messes, PGs, libraries, xerox shops and cafés near your college, plus a verified student community and a campus buy & sell. All in one place.'
        : 'We are making a few improvements. CampusPin will be back shortly. Thank you for your patience.'));
  const pill = unreachable
    ? 'Offline'
    : launching
      ? `Launching in ${COVERAGE}`
      : 'Scheduled maintenance';

  return (
    <View style={styles.root}>
      <View style={[styles.blob, styles.blobNavy]} />
      <View style={[styles.blob, styles.blobGreen]} />
      <View style={[styles.blob, styles.blobPin]} />

      <KeyboardAvoidingView
        style={styles.flex}
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      >
        <ScrollView
          contentContainerStyle={[
            styles.content,
            { paddingTop: insets.top + space.xxxl, paddingBottom: insets.bottom + space.xl },
          ]}
          keyboardShouldPersistTaps="handled"
        >
          <Animated.View entering={rise(0)} style={styles.logoWrap}>
            <Image
              source={require('@/assets/images/logo-full.png')}
              style={styles.logo}
              contentFit="contain"
              accessibilityLabel="CampusPin"
            />
          </Animated.View>

          <View style={styles.main}>
            <Animated.View entering={rise(1)} style={styles.pill}>
              <View
                style={[
                  styles.dot,
                  { backgroundColor: unreachable ? colors.warning : colors.brand },
                ]}
              />
              <AppText variant="smallStrong" color={colors.ink}>
                {pill}
              </AppText>
            </Animated.View>

            <Animated.View entering={rise(2)} style={styles.heading}>
              <AppText style={styles.title} align="center" accessibilityRole="header">
                {title}
              </AppText>
              <AppText variant="body" align="center">
                {lead}
              </AppText>
            </Animated.View>

            {target && status && (
              <Animated.View entering={rise(3)} style={styles.countdown}>
                <Countdown target={target} serverNow={status.now} onDone={onDone} />
                <AppText variant="small" color={colors.muted} align="center">
                  {launching ? 'Opens' : 'Expected back'} {day}, {IST_TIME.format(new Date(target))}{' '}
                  IST
                </AppText>
              </Animated.View>
            )}

            {launching && !arrived && (
              <Animated.View entering={rise(4)} style={styles.waitlist}>
                <AppText variant="heading" align="center">
                  Get notified at launch
                </AppText>
                <WaitlistForm />
              </Animated.View>
            )}

            {!launching && (
              <Animated.View entering={rise(4)} style={styles.retry}>
                <Button
                  title="Try again"
                  icon="refresh"
                  variant={unreachable ? 'primary' : 'outline'}
                  loading={checking}
                  onPress={onRetry}
                />
              </Animated.View>
            )}
          </View>

          <View style={styles.footer}>
            <FooterLink
              label="Privacy"
              onPress={() => void Linking.openURL(`${SITE_URL}/privacy`)}
            />
            <FooterLink label="Terms" onPress={() => void Linking.openURL(`${SITE_URL}/terms`)} />
            <FooterLink label="Staff sign in" onPress={() => setStaffOpen(true)} />
          </View>
        </ScrollView>
      </KeyboardAvoidingView>

      <StaffSignIn visible={staffOpen} onClose={() => setStaffOpen(false)} />
    </View>
  );
}

function FooterLink({ label, onPress }: { label: string; onPress: () => void }) {
  return (
    <Pressable accessibilityRole="link" onPress={onPress} hitSlop={10}>
      <AppText variant="small" color={colors.muted}>
        {label}
      </AppText>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: colors.surface, overflow: 'hidden' },
  flex: { flex: 1 },
  blob: { position: 'absolute', borderRadius: 999 },
  blobNavy: {
    width: 320,
    height: 320,
    top: -150,
    right: -110,
    backgroundColor: 'rgba(7,48,102,0.07)',
  },
  blobGreen: {
    width: 240,
    height: 240,
    top: 300,
    left: -150,
    backgroundColor: 'rgba(42,145,60,0.08)',
  },
  blobPin: {
    width: 160,
    height: 160,
    bottom: 120,
    right: -70,
    backgroundColor: 'rgba(234,61,36,0.07)',
  },
  content: { flexGrow: 1, paddingHorizontal: space.xxl, alignItems: 'center' },
  logoWrap: { alignSelf: 'stretch', alignItems: 'center' },
  logo: { width: '82%', aspectRatio: 1410 / 388 },
  main: {
    flex: 1,
    alignSelf: 'stretch',
    alignItems: 'center',
    justifyContent: 'center',
    gap: space.xxl,
    paddingVertical: space.xxxl,
  },
  pill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: space.sm,
    paddingHorizontal: space.md + 2,
    paddingVertical: space.xs + 2,
    borderRadius: radius.pill,
    borderWidth: StyleSheet.hairlineWidth,
    borderColor: colors.lineStrong,
    backgroundColor: colors.surface,
  },
  dot: { width: 8, height: 8, borderRadius: 4 },
  heading: { alignSelf: 'stretch', gap: space.md },
  title: {
    ...typeScale.hero,
    fontSize: 34,
    lineHeight: 40,
    textAlign: 'center',
    color: colors.ink,
  },
  countdown: { alignSelf: 'stretch', gap: space.md },
  waitlist: { alignSelf: 'stretch', gap: space.md },
  retry: { alignSelf: 'stretch' },
  footer: { flexDirection: 'row', gap: space.xl, justifyContent: 'center', flexWrap: 'wrap' },
});
