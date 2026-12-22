import { waitlistContactError, type WaitlistRole } from '@platform/contracts';
import * as SecureStore from 'expo-secure-store';
import { useEffect, useState } from 'react';
import { StyleSheet, View } from 'react-native';
import { AppText, Button, Icon, Segmented, TextField, useToast } from '@/components/ui';
import { errorMessage } from '@/lib/errors';
import { appGateService } from '@/services/app-gate.service';
import { colors, radius, space } from '@/theme/tokens';

/** Remembers on this phone that someone is already on the list. */
const JOINED_KEY = 'campuspin.waitlistJoined';

const ROLES = [
  { value: 'STUDENT', label: 'Student' },
  { value: 'BUSINESS', label: 'Business' },
] as const satisfies readonly { value: WaitlistRole; label: string }[];

/**
 * "Get notified at launch": one field for an email or a mobile number, the same rules as the
 * website. Checked when the field is left and on submit; what was typed is kept on an error.
 */
export function WaitlistForm() {
  const toast = useToast();
  const [role, setRole] = useState<WaitlistRole>('STUDENT');
  const [contact, setContact] = useState('');
  const [error, setError] = useState<string | undefined>();
  const [touched, setTouched] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [done, setDone] = useState<'joined' | 'already' | 'before' | null>(null);

  useEffect(() => {
    SecureStore.getItemAsync(JOINED_KEY)
      .then((value) => {
        if (value === '1') setDone((current) => current ?? 'before');
      })
      .catch(() => undefined);
  }, []);

  async function submit() {
    setTouched(true);
    const message = waitlistContactError(contact);
    setError(message ?? undefined);
    if (message) return;
    setSubmitting(true);
    try {
      const result = await appGateService.joinWaitlist({
        contact: contact.trim(),
        role,
        source: 'app',
      });
      setDone(result.data.status);
      await SecureStore.setItemAsync(JOINED_KEY, '1').catch(() => undefined);
    } catch (caught) {
      toast(errorMessage(caught, 'Could not add you. Please try again.'), 'error');
    } finally {
      setSubmitting(false);
    }
  }

  if (done) {
    return (
      <View style={styles.done} accessibilityLiveRegion="polite">
        <Icon name="checkmark-circle" size={22} color={colors.success} />
        <View style={styles.flex}>
          <AppText variant="bodyStrong">
            {done === 'joined' ? 'You’re on the list.' : 'You’re already on the list.'}
          </AppText>
          <AppText variant="small">We’ll tell you the moment CampusPin opens.</AppText>
        </View>
      </View>
    );
  }

  return (
    <View style={styles.form}>
      <Segmented options={ROLES} value={role} onChange={setRole} />
      <TextField
        placeholder="Email or mobile number"
        accessibilityLabel="Email or mobile number"
        value={contact}
        onChangeText={(value) => {
          setContact(value);
          if (touched) setError(waitlistContactError(value) ?? undefined);
        }}
        onBlur={() => {
          if (!contact.trim()) return;
          setTouched(true);
          setError(waitlistContactError(contact) ?? undefined);
        }}
        error={error}
        autoCapitalize="none"
        autoCorrect={false}
        keyboardType="email-address"
        returnKeyType="send"
        onSubmitEditing={() => void submit()}
        icon="notifications-outline"
      />
      <Button title="Notify me" loading={submitting} onPress={() => void submit()} />
    </View>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  form: { alignSelf: 'stretch', gap: space.md },
  done: {
    alignSelf: 'stretch',
    flexDirection: 'row',
    gap: space.md,
    alignItems: 'center',
    padding: space.lg,
    borderRadius: radius.lg,
    backgroundColor: colors.successSoft,
  },
});
