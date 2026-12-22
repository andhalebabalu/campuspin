import * as Clipboard from 'expo-clipboard';
import { Image } from 'expo-image';
import { Stack, useLocalSearchParams } from 'expo-router';
import { useRef, useState } from 'react';
import { Share, StyleSheet, View } from 'react-native';
import QRCode from 'react-native-qrcode-svg';
import { AppText, Button, Screen, useToast } from '@/components/ui';
import { printReviewPoster, shareReviewPosterPdf, shareReviewQrPng } from '@/features/business/review-poster';
import { reviewLink } from '@/features/business/review-poster-html';
import { SITE_URL } from '@/lib/env';
import { colors, radius, shadows, space } from '@/theme/tokens';

type Busy = 'print' | 'pdf' | 'png' | null;

/** What react-native-qrcode-svg hands to `getRef`: the SVG, which can render itself as a PNG. */
interface QrSvg {
  toDataURL: (callback: (base64: string) => void) => void;
}

/**
 * A listing's review QR code. Students scan it at the place with their normal camera and land on
 * the website's review form. The owner prints the poster (or saves it as a PDF from the print
 * screen), shares the PDF with a print shop, or shares the bare code as an image.
 */
export default function ReviewQr() {
  const { id, name } = useLocalSearchParams<{ id: string; name?: string }>();
  const toast = useToast();
  const qrRef = useRef<QrSvg | null>(null);
  const [busy, setBusy] = useState<Busy>(null);
  const link = reviewLink(SITE_URL, id);
  const placeName = name ?? 'Your place';

  async function run(kind: Exclude<Busy, null>, action: () => Promise<void>) {
    setBusy(kind);
    try {
      await action();
    } catch {
      toast('Something went wrong. Please try again.', 'error');
    } finally {
      setBusy(null);
    }
  }

  function qrPng(): Promise<string> {
    return new Promise((resolve, reject) => {
      const svg = qrRef.current;
      if (!svg) {
        reject(new Error('The QR code is not ready yet.'));
        return;
      }
      svg.toDataURL(resolve);
    });
  }

  async function copyLink() {
    await Clipboard.setStringAsync(link);
    toast('Link copied');
  }

  return (
    <>
      <Stack.Screen options={{ title: 'Review QR code' }} />
      <Screen>
        <View style={styles.stack}>
          <View style={styles.poster}>
            <Image
              source={require('@/assets/images/logo-wordmark.png')}
              style={styles.logo}
              contentFit="contain"
              accessibilityLabel="CampusPin"
            />
            <AppText variant="title" align="center">
              Scan to review us
            </AppText>
            <AppText variant="bodyStrong" align="center" numberOfLines={2}>
              {placeName}
            </AppText>
            <View style={styles.qr}>
              <QRCode
                value={link}
                size={220}
                color={colors.ink}
                backgroundColor={colors.surface}
                ecl="M"
                quietZone={8}
                getRef={(svg: QrSvg | null) => {
                  qrRef.current = svg;
                }}
              />
            </View>
            <AppText align="center">Point your phone camera at the code and tell other students how it was.</AppText>
          </View>

          <AppText variant="small" align="center">
            Print the A4 poster and put it on your counter or wall. Only signed-in students can review, one review
            each.
          </AppText>

          <Button
            title="Print poster"
            icon="print-outline"
            loading={busy === 'print'}
            disabled={busy !== null}
            onPress={() => void run('print', () => printReviewPoster(placeName, link))}
          />
          <Button
            title="Download poster (PDF)"
            icon="download-outline"
            variant="secondary"
            loading={busy === 'pdf'}
            disabled={busy !== null}
            onPress={() => void run('pdf', () => shareReviewPosterPdf(placeName, link))}
          />
          <Button
            title="Share QR code image"
            icon="image-outline"
            variant="outline"
            loading={busy === 'png'}
            disabled={busy !== null}
            onPress={() => void run('png', async () => shareReviewQrPng(placeName, await qrPng()))}
          />
          <View style={styles.row}>
            <Button
              title="Share link"
              icon="share-social-outline"
              variant="ghost"
              style={styles.flex}
              onPress={() => void Share.share({ message: `Review ${placeName} on CampusPin: ${link}` })}
            />
            <Button title="Copy link" icon="copy-outline" variant="ghost" style={styles.flex} onPress={() => void copyLink()} />
          </View>
          <AppText variant="caption" align="center" selectable>
            {link}
          </AppText>
          <AppText variant="caption" align="center">
            On the print screen, choose &quot;Save as PDF&quot; to keep a copy on your phone.
          </AppText>
        </View>
      </Screen>
    </>
  );
}

const styles = StyleSheet.create({
  stack: { gap: space.md },
  flex: { flex: 1 },
  row: { flexDirection: 'row', gap: space.sm },
  poster: {
    alignItems: 'center',
    gap: space.md,
    padding: space.xl,
    borderRadius: radius.xl,
    backgroundColor: colors.surface,
    ...shadows.md,
  },
  logo: { width: 180, height: 180 * (301 / 1410) },
  qr: { padding: space.md, borderRadius: radius.lg, borderWidth: 1, borderColor: colors.line },
});
