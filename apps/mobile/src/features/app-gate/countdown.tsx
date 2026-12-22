import { useEffect, useState } from 'react';
import { StyleSheet, View } from 'react-native';
import { AppText } from '@/components/ui';
import { colors, fonts, radius, shadows, space } from '@/theme/tokens';

const UNITS = [
  { label: 'Days', ms: 86_400_000 },
  { label: 'Hours', ms: 3_600_000 },
  { label: 'Min', ms: 60_000 },
  { label: 'Sec', ms: 1_000 },
] as const;

function split(remaining: number): number[] {
  let rest = Math.max(0, remaining);
  return UNITS.map((unit) => {
    const value = Math.floor(rest / unit.ms);
    rest -= value * unit.ms;
    return value;
  });
}

/**
 * Days, hours, minutes and seconds to `target`. Runs on the server's clock (`serverNow`), so a
 * phone set to the wrong time still counts to the right moment. Calls `onDone` once at zero.
 */
export function Countdown({
  target,
  serverNow,
  onDone,
}: {
  target: string;
  serverNow: string;
  onDone: () => void;
}) {
  // Server time minus phone time, measured once when the status arrived.
  const [offset] = useState(() => new Date(serverNow).getTime() - Date.now());
  const targetMs = new Date(target).getTime();
  const [remaining, setRemaining] = useState(() => targetMs - (Date.now() + offset));

  useEffect(() => {
    const tick = () => {
      const left = targetMs - (Date.now() + offset);
      setRemaining(left);
      if (left <= 0) {
        clearInterval(timer);
        onDone();
      }
    };
    const timer = setInterval(tick, 1000);
    tick();
    return () => clearInterval(timer);
  }, [targetMs, offset, onDone]);

  const values = split(remaining);
  return (
    <View
      style={styles.row}
      accessible
      accessibilityRole="timer"
      accessibilityLabel={`${values[0]} days, ${values[1]} hours, ${values[2]} minutes left`}
    >
      {UNITS.map((unit, index) => (
        <View key={unit.label} style={styles.cell}>
          <AppText style={styles.value}>{String(values[index] ?? 0).padStart(2, '0')}</AppText>
          <AppText variant="caption" style={styles.label}>
            {unit.label.toUpperCase()}
          </AppText>
        </View>
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', gap: space.sm, alignSelf: 'stretch' },
  cell: {
    flex: 1,
    alignItems: 'center',
    paddingVertical: space.md,
    borderRadius: radius.lg,
    backgroundColor: colors.surface,
    borderWidth: StyleSheet.hairlineWidth,
    borderColor: colors.line,
    ...shadows.sm,
  },
  value: {
    fontFamily: fonts.displayHeavy,
    fontSize: 28,
    lineHeight: 34,
    color: colors.ink,
    fontVariant: ['tabular-nums'],
  },
  label: { marginTop: 2 },
});
