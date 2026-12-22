import { loginRequestSchema } from '@platform/contracts';
import { useRef, useState } from 'react';
import { StyleSheet, View, type TextInput } from 'react-native';
import { FormAlert } from '@/components/form-alert';
import { AppText, Button, Sheet, TextField } from '@/components/ui';
import { errorMessage, flattenZodErrors, serverFieldErrors } from '@/lib/errors';
import { appKindOf, useSession } from '@/lib/session';
import { space } from '@/theme/tokens';

/**
 * Before launch only staff get in (on the website the admin panel always stays open). A student or
 * business account signed in here is signed straight out again: the gate would keep it out anyway.
 */
export function StaffSignIn({ visible, onClose }: { visible: boolean; onClose: () => void }) {
  const { login, logout } = useSession();
  const passwordRef = useRef<TextInput>(null);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [formError, setFormError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  async function submit() {
    const parsed = loginRequestSchema.safeParse({ email, password });
    if (!parsed.success) {
      setErrors(flattenZodErrors(parsed.error));
      return;
    }
    setErrors({});
    setFormError(null);
    setSubmitting(true);
    try {
      const user = await login(parsed.data);
      if (appKindOf(user) !== 'staff') {
        await logout();
        setFormError(
          'Only staff accounts can sign in before launch. Your account will work as soon as CampusPin opens.',
        );
        return;
      }
      // A staff session opens the gate by itself; this sheet goes with it.
      onClose();
    } catch (error) {
      const fields = serverFieldErrors(error);
      if (Object.keys(fields).length > 0) setErrors(fields);
      else setFormError(errorMessage(error));
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <Sheet visible={visible} onClose={onClose} title="Staff sign in">
      <View style={styles.body}>
        <AppText variant="small">For CampusPin staff and moderators.</AppText>
        {formError && <FormAlert message={formError} />}
        <TextField
          label="Email"
          value={email}
          onChangeText={setEmail}
          error={errors.email}
          autoCapitalize="none"
          autoComplete="email"
          keyboardType="email-address"
          returnKeyType="next"
          onSubmitEditing={() => passwordRef.current?.focus()}
        />
        <TextField
          ref={passwordRef}
          label="Password"
          value={password}
          onChangeText={setPassword}
          error={errors.password}
          secureToggle
          autoComplete="password"
          returnKeyType="go"
          onSubmitEditing={() => void submit()}
        />
        <Button title="Sign in" loading={submitting} onPress={() => void submit()} />
      </View>
    </Sheet>
  );
}

const styles = StyleSheet.create({ body: { gap: space.md } });
