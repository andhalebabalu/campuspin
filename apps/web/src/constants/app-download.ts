import { env } from '@/lib/env';

/**
 * The Android app, downloaded straight from this website (it is not on the Play Store yet).
 *
 * The APK (about 48 MB) is too big for Cloudflare Workers static files (25 MiB each), so it is
 * hosted elsewhere (a public Cloudflare R2 bucket or a GitHub release) and NEXT_PUBLIC_APK_URL
 * points at it. Until that variable is set the download button shows "coming soon".
 *
 * For a new build (DEPLOYMENT.md, "Android app"): upload the APK, then update the version, size
 * and SHA-256 here so people can check the file they got is ours.
 */
export const ANDROID_APP = {
  version: '1.0.0',
  /** The hosted APK; empty until NEXT_PUBLIC_APK_URL is set. */
  url: env.NEXT_PUBLIC_APK_URL ?? '',
  fileName: 'campuspin-1.0.0.apk',
  sizeMb: 47.5,
  sha256: 'd87ab9f79eacd6858e17c5e2f9ff667de30ff6a2e4d2d873f45e74c668a45d29',
  /** SHA-256 of the signing certificate: the same for every version. */
  signerSha256: 'ba806431b8f8108f5bd36d29c410ece5ebfa1c27a6e9e2f228ec9a438e866cf9',
  released: '19 December 2026',
  /** minSdk 24. */
  minAndroid: 'Android 7.0 or newer',
} as const;
