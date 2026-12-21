import { Stack } from 'expo-router';
import { colors } from '@/theme/tokens';

/** Staff: college communities → a college's sections → a section's messages. */
export default function StaffLayout() {
  return (
    <Stack
      screenOptions={{ headerShown: false, contentStyle: { backgroundColor: colors.canvas } }}
    />
  );
}
