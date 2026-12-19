// @ts-check
const { withAppBuildGradle, withGradleProperties } = require('expo/config-plugins');

/**
 * Release APK settings for builds made on this computer (`expo prebuild` + Gradle), kept here so
 * they survive a regenerated `android/` folder:
 *
 * - Signs release builds with the key in `credentials/keystore.properties` (git-ignored) when that
 *   file exists; without it Gradle falls back to the debug key, so a build still works.
 * - Builds only for real phones (ARM), not emulators (x86), and compresses the native libraries,
 *   which keeps the APK small.
 *
 * keystore.properties holds: storeFile (relative to apps/mobile), storePassword, keyAlias,
 * keyPassword.
 */
const MARKER = '// campuspin-release-signing';

const SIGNING_CONFIG = `
        ${MARKER}
        release {
            def keystoreFile = new File(rootProject.projectDir, '../credentials/keystore.properties')
            if (keystoreFile.exists()) {
                def keystore = new Properties()
                keystoreFile.withInputStream { keystore.load(it) }
                storeFile new File(rootProject.projectDir, '../' + keystore['storeFile'])
                storePassword keystore['storePassword']
                keyAlias keystore['keyAlias']
                keyPassword keystore['keyPassword']
            }
        }`;

/** @type {import('expo/config-plugins').ConfigPlugin} */
const withReleaseSigning = (config) => {
  config = withAppBuildGradle(config, (mod) => {
    let gradle = mod.modResults.contents;
    if (gradle.includes(MARKER)) return mod;
    gradle = gradle.replace(/signingConfigs \{/, (match) => `${match}${SIGNING_CONFIG}`);
    // Only the release build type: its `signingConfig signingConfigs.debug` line.
    gradle = gradle.replace(
      /(release \{[^}]*?)signingConfig signingConfigs\.debug/,
      `$1signingConfig new File(rootProject.projectDir, '../credentials/keystore.properties').exists() ? signingConfigs.release : signingConfigs.debug`,
    );
    if (!gradle.includes('signingConfigs.release : signingConfigs.debug')) {
      throw new Error('with-release-signing: could not find the release signingConfig line in build.gradle');
    }
    mod.modResults.contents = gradle;
    return mod;
  });

  config = withGradleProperties(config, (mod) => {
    const set = (key, value) => {
      const item = mod.modResults.find((entry) => entry.type === 'property' && entry.key === key);
      if (item && item.type === 'property') item.value = value;
      else mod.modResults.push({ type: 'property', key, value });
    };
    set('reactNativeArchitectures', 'armeabi-v7a,arm64-v8a');
    // Compress native libraries inside the APK: roughly halves the download for people who get
    // the APK from the website. (No code changes, unlike R8 minify, which stays off until it can
    // be tested on a phone.)
    set('expo.useLegacyPackaging', 'true');
    return mod;
  });

  return config;
};

module.exports = withReleaseSigning;
