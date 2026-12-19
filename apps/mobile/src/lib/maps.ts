import Constants, { ExecutionEnvironment } from 'expo-constants';
import { Platform } from 'react-native';

/**
 * Whether `react-native-maps` can draw a map here.
 *
 * On Android the map is Google Maps, and a build without a Google Maps API key crashes the app as
 * soon as a map is shown. Expo Go brings its own key; a release APK has one only when
 * `GOOGLE_MAPS_API_KEY` was set at build time (app.config.ts). Without it, screens show a
 * placeholder with an "open in your maps app" link instead. iOS uses Apple Maps and needs no key.
 */
export const canShowMap: boolean =
  Platform.OS !== 'android' ||
  Constants.executionEnvironment === ExecutionEnvironment.StoreClient ||
  Boolean(Constants.expoConfig?.android?.config?.googleMaps?.apiKey);
