import { LinearGradient } from 'expo-linear-gradient';
import { StyleSheet, View, type StyleProp, type ViewStyle } from 'react-native';
import { AppText, Icon } from '@/components/ui';
import { colors, palette } from '@/theme/tokens';

/**
 * Stands in for a map where none can be drawn (an Android build without a Google Maps key, see
 * lib/maps.ts): a soft map-like panel with a pin, and an optional line of text under it.
 */
export function MapPlaceholder({
  title,
  caption,
  style,
}: {
  title: string;
  caption?: string;
  style?: StyleProp<ViewStyle>;
}) {
  return (
    <LinearGradient
      colors={[palette.primary50, palette.accent50]}
      start={{ x: 0, y: 0 }}
      end={{ x: 1, y: 1 }}
      style={[styles.root, style]}
    >
      <View style={[styles.ring, styles.ringOuter]} />
      <View style={[styles.ring, styles.ringInner]} />
      <View style={styles.pin}>
        <Icon name="location" size={26} color={colors.surface} />
      </View>
      <AppText variant="smallStrong" color={colors.ink} style={styles.text}>
        {title}
      </AppText>
      {caption ? (
        <AppText variant="caption" color={colors.body} style={styles.text}>
          {caption}
        </AppText>
      ) : null}
    </LinearGradient>
  );
}

const styles = StyleSheet.create({
  root: { alignItems: 'center', justifyContent: 'center', gap: 6, padding: 16, overflow: 'hidden' },
  ring: { position: 'absolute', borderRadius: 999, borderWidth: 1, borderColor: palette.primary200 },
  ringOuter: { width: 320, height: 320, opacity: 0.5 },
  ringInner: { width: 180, height: 180, opacity: 0.8 },
  pin: {
    width: 48,
    height: 48,
    borderRadius: 24,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.pin,
    marginBottom: 4,
  },
  text: { textAlign: 'center' },
});
