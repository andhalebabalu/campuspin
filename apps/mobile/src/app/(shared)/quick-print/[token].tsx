import {
  QUICK_PRINT_FILE_TTL_MINUTES,
  QUICK_PRINT_MAX_BYTES,
  QUICK_PRINT_MAX_FILES,
  QUICK_PRINT_TYPES,
  fileSizeLabel,
  quickPrintCountdown,
  type QuickPrintFile,
  type QuickPrintSession,
} from '@platform/contracts';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import * as DocumentPicker from 'expo-document-picker';
import { Stack, router, useLocalSearchParams } from 'expo-router';
import { useEffect, useRef, useState } from 'react';
import { Alert, StyleSheet, Switch, View } from 'react-native';
import {
  AppText,
  Badge,
  Button,
  Card,
  EmptyState,
  ErrorState,
  Icon,
  LoadingView,
  Screen,
  Segmented,
  useToast,
} from '@/components/ui';
import { errorMessage, isApiError, serverFieldErrors } from '@/lib/errors';
import { useSession } from '@/lib/session';
import { quickPrintService } from '@/services/quick-print.service';
import { colors, radius, space } from '@/theme/tokens';

/** The session refreshes this often, so "Printed" shows up soon after the shop prints. */
const POLL_MS = 5_000;
type Mode = 'print' | 'download';

interface Upload {
  id: string;
  name: string;
  size: number;
  progress: number;
  error: string | null;
}

const typeOf = (asset: DocumentPicker.DocumentPickerAsset): string | null => {
  const declared = asset.mimeType?.toLowerCase();
  if (declared && (QUICK_PRINT_TYPES as readonly string[]).includes(declared)) return declared;
  if (declared === 'image/jpg') return 'image/jpeg';
  const extension = asset.name.toLowerCase().split('.').pop();
  if (extension === 'pdf') return 'application/pdf';
  if (extension === 'png') return 'image/png';
  if (extension === 'jpg' || extension === 'jpeg') return 'image/jpeg';
  return null;
};

function useNow(): number {
  const [now, setNow] = useState(() => Date.now());
  useEffect(() => {
    const timer = setInterval(() => setNow(Date.now()), 1000);
    return () => clearInterval(timer);
  }, []);
  return now;
}

function StatusBadge({ file }: { file: QuickPrintFile }) {
  if (file.status === 'PRINTED') return <Badge label="Printed" tint="green" icon="checkmark-circle" />;
  if (file.status === 'DELETED') {
    const by = file.deletedBy === 'STUDENT' ? 'by you' : file.deletedBy === 'SHOP' ? 'by the shop' : 'after an hour';
    return <Badge label={`Deleted ${by}`} tint="slate" icon="trash-outline" />;
  }
  return <Badge label="Sent: waiting for the shop" tint="blue" icon="time-outline" />;
}

function FileCard({ file, now, onChanged }: { file: QuickPrintFile; now: number; onChanged: () => void }) {
  const toast = useToast();
  const live = file.status !== 'DELETED';
  const left = new Date(file.expiresAt).getTime() - now;
  const toggle = useMutation({
    mutationFn: (allow: boolean) => quickPrintService.setAllowDownload(file.id, allow),
    onSuccess: (result) => {
      toast(result.data.allowDownload ? 'The shop may now download it' : 'Print only: the shop cannot download it');
      onChanged();
    },
    onError: (error) => toast(errorMessage(error), 'error'),
  });
  const remove = useMutation({
    mutationFn: () => quickPrintService.remove(file.id),
    onSuccess: () => {
      toast('File deleted');
      onChanged();
    },
    onError: (error) => toast(errorMessage(error), 'error'),
  });
  const kind =
    file.contentType === 'application/pdf'
      ? `PDF${file.pageCount ? ` · ${file.pageCount} page${file.pageCount === 1 ? '' : 's'}` : ''}`
      : file.contentType === 'image/png'
        ? 'PNG'
        : 'JPG';

  return (
    <Card style={[styles.gapSm, !live && styles.faded]}>
      <View style={styles.row}>
        <View style={styles.fileIcon}>
          <Icon name={file.contentType === 'application/pdf' ? 'document-text-outline' : 'image-outline'} size={22} color={colors.brand} />
        </View>
        <View style={styles.flex}>
          <AppText variant="bodyStrong" color={colors.ink} numberOfLines={1}>
            {file.fileName}
          </AppText>
          <AppText variant="small">
            {kind} · {fileSizeLabel(file.sizeBytes)}
          </AppText>
        </View>
      </View>
      <View style={styles.wrap}>
        <StatusBadge file={file} />
        {live ? (
          <AppText variant="smallStrong" color={left < 5 * 60_000 ? colors.danger : colors.body}>
            Deleted in {quickPrintCountdown(file.expiresAt, new Date(now))}
          </AppText>
        ) : null}
      </View>
      {live ? (
        <View style={styles.row}>
          <View style={styles.flex}>
            <AppText variant="smallStrong" color={colors.ink}>
              Allow download
            </AppText>
            <AppText variant="caption">{file.allowDownload ? 'The shop can save a copy.' : 'Off: the shop can only print it.'}</AppText>
          </View>
          <Switch
            value={file.allowDownload}
            disabled={toggle.isPending}
            onValueChange={(value) => toggle.mutate(value)}
            accessibilityLabel={`Allow the shop to download ${file.fileName}`}
          />
          <Button
            title="Delete"
            size="sm"
            variant="ghost"
            icon="trash-outline"
            fullWidth={false}
            loading={remove.isPending}
            onPress={() =>
              Alert.alert('Delete this file?', 'The shop will no longer be able to print it.', [
                { text: 'Keep', style: 'cancel' },
                { text: 'Delete', style: 'destructive', onPress: () => remove.mutate() },
              ])
            }
          />
        </View>
      ) : null}
    </Card>
  );
}

function SessionView({ initial }: { initial: QuickPrintSession }) {
  const toast = useToast();
  const queryClient = useQueryClient();
  const now = useNow();
  const [mode, setMode] = useState<Mode>('print');
  const [uploads, setUploads] = useState<Upload[]>([]);
  const abort = useRef<AbortController | null>(null);
  const counter = useRef(0);

  const session = useQuery({
    queryKey: ['quick-print-session', initial.id],
    queryFn: ({ signal }) => quickPrintService.session(initial.id, signal).then((r) => r.data),
    initialData: initial,
    refetchInterval: POLL_MS,
  });
  const data = session.data;
  const refresh = () => void queryClient.invalidateQueries({ queryKey: ['quick-print-session', initial.id] });

  // Cancel uploads still running when the screen closes.
  useEffect(() => () => abort.current?.abort(), []);

  const liveCount = data.files.filter((file) => file.status !== 'DELETED').length;
  const uploading = uploads.some((item) => item.error === null);
  const open = data.uploadsOpen && new Date(data.expiresAt).getTime() > now;

  const patch = (id: string, change: Partial<Upload>) =>
    setUploads((current) => current.map((item) => (item.id === id ? { ...item, ...change } : item)));

  async function choose() {
    const picked = await DocumentPicker.getDocumentAsync({
      type: [...QUICK_PRINT_TYPES],
      multiple: true,
      copyToCacheDirectory: true,
    });
    if (picked.canceled || picked.assets.length === 0) return;
    const room = QUICK_PRINT_MAX_FILES - liveCount - uploads.filter((item) => item.error === null).length;
    if (room <= 0) {
      toast(`You can send at most ${QUICK_PRINT_MAX_FILES} files at once. Delete one first.`, 'error');
      return;
    }
    const assets = picked.assets.slice(0, room);
    if (picked.assets.length > room) toast(`Only the first ${room} file(s) are sent: ${QUICK_PRINT_MAX_FILES} at most.`, 'error');

    const queued = assets.map((asset) => {
      counter.current += 1;
      return { asset, item: { id: `u${counter.current}`, name: asset.name || 'file', size: asset.size ?? 0, progress: 0, error: null } as Upload };
    });
    setUploads((current) => [...current, ...queued.map((entry) => entry.item)]);
    abort.current ??= new AbortController();
    const signal = abort.current.signal;

    // One at a time: phone uploads on mobile data share little bandwidth anyway.
    for (const { asset, item } of queued) {
      const type = typeOf(asset);
      if (!type) {
        patch(item.id, { error: 'Not a PDF, JPG or PNG file.' });
        continue;
      }
      if ((asset.size ?? 0) > QUICK_PRINT_MAX_BYTES) {
        patch(item.id, { error: 'Larger than 20 MB.' });
        continue;
      }
      try {
        await quickPrintService.upload(
          initial.id,
          { uri: asset.uri, name: asset.name || (type === 'application/pdf' ? 'document.pdf' : 'photo'), type },
          mode === 'download',
          (fraction) => patch(item.id, { progress: fraction }),
          signal,
        );
        setUploads((current) => current.filter((entry) => entry.id !== item.id));
        refresh();
      } catch (error) {
        if (signal.aborted) return;
        patch(item.id, { error: Object.values(serverFieldErrors(error)).join(' ') || errorMessage(error) });
        if (isApiError(error, 409)) refresh();
      }
    }
  }

  return (
    <Screen>
      <Stack.Screen options={{ title: 'Quick Print' }} />
      <View style={styles.gap}>
        <Card style={styles.gapSm}>
          <View style={styles.row}>
            <View style={styles.shopIcon}>
              <Icon name="print-outline" size={24} color={colors.surface} />
            </View>
            <View style={styles.flex}>
              <AppText variant="caption">Sending to</AppText>
              <AppText variant="heading" numberOfLines={2}>
                {data.place.name}
              </AppText>
            </View>
          </View>
          <View style={styles.codeBox}>
            <AppText variant="small">Tell the shop your code</AppText>
            <AppText variant="title" color={colors.ink} style={styles.code}>
              {data.code}
            </AppText>
          </View>
          <AppText variant="caption">
            Only this shop sees your files. Each one is deleted {QUICK_PRINT_FILE_TTL_MINUTES} minutes after you send it.
          </AppText>
        </Card>

        {open ? (
          <Card style={styles.gapSm}>
            <AppText variant="subheading">Send files</AppText>
            <Segmented<Mode>
              options={[
                { value: 'print', label: 'Print only', icon: 'print-outline' },
                { value: 'download', label: 'Allow download', icon: 'download-outline' },
              ]}
              value={mode}
              onChange={setMode}
              tone="brand"
            />
            <AppText variant="caption">
              {mode === 'print'
                ? 'Default. The shop can preview and print your files, not save them.'
                : 'The shop can also download a copy (for editing or printing later).'}
            </AppText>
            <Button
              title={uploading ? 'Sending…' : 'Choose PDF, JPG or PNG'}
              icon="document-attach-outline"
              variant="success"
              disabled={liveCount >= QUICK_PRINT_MAX_FILES}
              onPress={() => void choose().catch((error: unknown) => toast(errorMessage(error), 'error'))}
            />
            <AppText variant="caption">
              Up to {QUICK_PRINT_MAX_FILES} files at once, 20 MB each. Uploads close at{' '}
              {new Date(data.expiresAt).toLocaleTimeString('en-IN', { hour: 'numeric', minute: '2-digit' })}.
            </AppText>
          </Card>
        ) : (
          <Card style={styles.gapSm}>
            <AppText variant="subheading">This session has ended</AppText>
            <AppText variant="small">Scan the shop’s Quick Print code again to send more files.</AppText>
            <Button title="Scan again" icon="qr-code-outline" onPress={() => router.replace('/scan')} />
          </Card>
        )}

        {uploads.map((item) => (
          <Card key={item.id} style={styles.gapSm}>
            <View style={styles.row}>
              <Icon name={item.error ? 'alert-circle-outline' : 'cloud-upload-outline'} size={22} color={item.error ? colors.danger : colors.brand} />
              <AppText color={colors.ink} style={styles.flex} numberOfLines={1}>
                {item.name}
              </AppText>
              {item.error ? (
                <Button
                  title="Dismiss"
                  size="sm"
                  variant="ghost"
                  fullWidth={false}
                  onPress={() => setUploads((current) => current.filter((entry) => entry.id !== item.id))}
                />
              ) : (
                <AppText variant="smallStrong">{Math.round(item.progress * 100)}%</AppText>
              )}
            </View>
            {item.error ? (
              <AppText variant="small" color={colors.danger}>
                {item.error}
              </AppText>
            ) : (
              <View style={styles.track} accessibilityRole="progressbar" accessibilityValue={{ min: 0, max: 100, now: Math.round(item.progress * 100) }}>
                <View style={[styles.bar, { width: `${Math.max(4, item.progress * 100)}%` }]} />
              </View>
            )}
          </Card>
        ))}

        {data.files.length === 0 && uploads.length === 0 ? (
          <AppText variant="small" align="center">
            No files sent yet.
          </AppText>
        ) : null}
        {[...data.files].reverse().map((file) => (
          <FileCard key={file.id} file={file} now={now} onChanged={refresh} />
        ))}
        {session.isError ? (
          <AppText variant="small" color={colors.danger} align="center">
            Could not refresh: {errorMessage(session.error)}
          </AppText>
        ) : null}
        <AppText variant="caption" align="center">
          The list refreshes every few seconds.
        </AppText>
      </View>
    </Screen>
  );
}

/** Quick Print: opened by scanning a print shop's Quick Print code. Send files; the shop prints them. */
export default function QuickPrintScreen() {
  const { token } = useLocalSearchParams<{ token: string }>();
  const { status, app } = useSession();
  const student = status === 'authenticated' && app === 'student';
  const started = useQuery({
    queryKey: ['quick-print', token],
    queryFn: () => quickPrintService.start(token).then((r) => r.data),
    enabled: student && Boolean(token),
    retry: false,
    staleTime: 30_000,
  });

  if (!student) {
    return (
      <View style={styles.center}>
        <Stack.Screen options={{ title: 'Quick Print' }} />
        <EmptyState
          icon="person-circle-outline"
          title="Sign in as a student"
          message="Quick Print sends files from a student account. Sign in, then scan the shop’s code again."
          actionLabel={status === 'authenticated' ? undefined : 'Sign in'}
          onAction={status === 'authenticated' ? undefined : () => router.replace('/welcome')}
        />
      </View>
    );
  }
  if (started.isPending) return <LoadingView />;
  if (started.isError) {
    const gone = isApiError(started.error, 410);
    const unknown = isApiError(started.error, 404);
    const closed = isApiError(started.error, 409);
    return (
      <View style={styles.center}>
        <Stack.Screen options={{ title: 'Quick Print' }} />
        {gone || unknown || closed ? (
          <EmptyState
            icon="print-outline"
            title={gone ? 'This code is no longer in use' : unknown ? 'Not a Quick Print code' : 'Quick Print is off here'}
            message={errorMessage(started.error)}
            actionLabel="Scan again"
            onAction={() => router.replace('/scan')}
          />
        ) : (
          <ErrorState error={started.error} onRetry={() => void started.refetch()} />
        )}
      </View>
    );
  }
  return <SessionView initial={started.data} />;
}

const styles = StyleSheet.create({
  center: { flex: 1, justifyContent: 'center', padding: space.lg, backgroundColor: colors.canvas },
  flex: { flex: 1 },
  gap: { gap: space.md },
  gapSm: { gap: space.sm },
  row: { flexDirection: 'row', alignItems: 'center', gap: space.sm },
  wrap: { flexDirection: 'row', flexWrap: 'wrap', alignItems: 'center', gap: space.sm },
  faded: { opacity: 0.6 },
  fileIcon: {
    width: 40,
    height: 40,
    borderRadius: radius.md,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.actionSoft,
  },
  shopIcon: {
    width: 48,
    height: 48,
    borderRadius: radius.lg,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.brand,
  },
  codeBox: {
    alignItems: 'center',
    paddingVertical: space.md,
    borderRadius: radius.lg,
    backgroundColor: colors.subtle,
    borderWidth: StyleSheet.hairlineWidth,
    borderColor: colors.line,
  },
  code: { letterSpacing: 3 },
  track: { height: 8, borderRadius: 4, backgroundColor: colors.line, overflow: 'hidden' },
  bar: { height: 8, borderRadius: 4, backgroundColor: colors.go },
});
