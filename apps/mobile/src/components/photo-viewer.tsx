import { Image } from 'expo-image';
import { Modal, Pressable, StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Icon } from '@/components/ui';
import { mediaUrl } from '@/lib/media';
import { space } from '@/theme/tokens';

/** One photo, full screen on black, whole (never cropped). Back or the close button dismisses it. */
export function PhotoViewer({ url, onClose }: { url: string | null; onClose: () => void }) {
  const insets = useSafeAreaInsets();
  return (
    <Modal visible={url !== null} transparent animationType="fade" onRequestClose={onClose} statusBarTranslucent>
      <View style={styles.backdrop}>
        {url ? (
          <Image
            source={{ uri: mediaUrl(url) }}
            style={styles.image}
            contentFit="contain"
            accessibilityLabel="Photo"
          />
        ) : null}
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Close photo"
          hitSlop={10}
          onPress={onClose}
          style={[styles.close, { top: insets.top + space.md }]}
        >
          <Icon name="close" size={24} color="#fff" />
        </Pressable>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  backdrop: { flex: 1, backgroundColor: 'rgba(0,0,0,0.94)', justifyContent: 'center' },
  image: { width: '100%', height: '100%' },
  close: {
    position: 'absolute',
    right: space.lg,
    width: 42,
    height: 42,
    borderRadius: 21,
    backgroundColor: 'rgba(255,255,255,0.16)',
    alignItems: 'center',
    justifyContent: 'center',
  },
});
