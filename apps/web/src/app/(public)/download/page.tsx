import type { Metadata } from 'next';
import Link from 'next/link';
import QRCode from 'qrcode';
import { BRAND } from '@/constants/brand';
import { ANDROID_APP } from '@/constants/app-download';
import { ROUTES } from '@/constants/routes';
import { Icon } from '@/components/ui/icon';
import { ChatPhone, HeroPhone, MarketPhone } from '@/features/landing/components/device-mockups';
import {
  CTA_CLASSES,
  CTA_OUTLINE_CLASSES,
  Container,
} from '@/features/landing/components/primitives';
import { Faq, Heading, StepRow } from '@/features/marketing/components/blocks';
import { PhoneFan } from '@/features/marketing/components/visuals';
import { env } from '@/lib/env';

export const metadata: Metadata = {
  title: 'Download the Android app',
  description: `Get the ${BRAND.name} Android app (APK) for places near your college, your college community and the student marketplace. Free, and downloaded only from ${BRAND.name}'s own website.`,
};

const STEPS = [
  {
    icon: 'download' as const,
    title: 'Download the APK',
    body: 'Tap the green button on your Android phone. The file saves to Downloads.',
  },
  {
    icon: 'file' as const,
    title: 'Open the file',
    body: 'Open it from the download notification or from the Files app.',
  },
  {
    icon: 'settings' as const,
    title: 'Allow this one install',
    body: 'Android asks first time: turn on “Allow from this source” for your browser.',
  },
  {
    icon: 'check' as const,
    title: 'Install and sign in',
    body: 'Tap Install, open the app and sign in with your account, or create one.',
  },
];

const FAQ = [
  {
    q: 'Why is it not on the Play Store?',
    a: `${BRAND.name} is new, so for now the app is shared straight from this website. It is the same app either way. Download it only from this page: an APK sent on WhatsApp or found on another site may be changed.`,
  },
  {
    q: 'Android says the file might be harmful. Is it safe?',
    a: 'Android shows that warning for every app that does not come from the Play Store. If Play Protect asks, tap “More details” and then “Install anyway”. To be sure the file is ours, compare its SHA-256 fingerprint with the one on this page.',
  },
  {
    q: 'How do I update the app?',
    a: 'Download the newest APK from this page and install it over the old one: you stay signed in. Your account, chats and saved places are kept on our server, so nothing is lost even on a new phone.',
  },
  {
    q: 'Which permissions does it ask for?',
    a: 'Camera and photos only when you add a picture (a listing, a place, your student ID), and location only when you pin a place on the map. Notifications are not used yet. You can say no and still use the rest of the app.',
  },
  {
    q: 'I have an iPhone. What can I use?',
    a: `There is no iPhone app yet. The website does everything the app does: open ${BRAND.name} in Safari and use “Add to Home Screen” to keep it one tap away.`,
  },
  {
    q: 'Does it cost anything?',
    a: 'No. The app is free to download and use, for students and for businesses.',
  },
];

/** A QR code to this page, so someone on a computer can open it on their phone. */
async function pageQrSvg(): Promise<string> {
  return QRCode.toString(`${env.NEXT_PUBLIC_SITE_URL.replace(/\/+$/, '')}${ROUTES.download}`, {
    type: 'svg',
    margin: 0,
    errorCorrectionLevel: 'M',
    color: { dark: '#052f63', light: '#ffffff' },
  });
}

export default async function DownloadPage() {
  const qr = await pageQrSvg();
  const ready = ANDROID_APP.url.length > 0;
  const facts = [
    `Version ${ANDROID_APP.version}`,
    `${ANDROID_APP.sizeMb.toFixed(1)} MB`,
    ANDROID_APP.minAndroid,
  ].filter(Boolean);

  return (
    <main className="flex-1">
      <section className="relative isolate overflow-hidden">
        <div aria-hidden="true" className="pointer-events-none absolute inset-0 -z-10">
          <div className="absolute inset-0 bg-linear-to-b from-primary-100/60 via-primary-50/30 to-transparent" />
          <div className="absolute inset-0 bg-[radial-gradient(var(--color-primary-200)_1px,transparent_1px)] [mask-image:radial-gradient(ellipse_at_top,black_25%,transparent_70%)] bg-[size:22px_22px] opacity-50" />
        </div>
        <Container className="grid items-center gap-12 pt-12 pb-16 lg:grid-cols-[1.05fr_1fr] lg:pt-16 lg:pb-20">
          <div className="flex min-w-0 flex-col gap-6">
            <span className="inline-flex w-fit animate-fade-up items-center gap-1.5 rounded-full border border-primary-200 bg-surface/90 px-3 py-1 text-xs font-semibold text-primary-800 shadow-xs">
              <Icon name="phone" className="size-3.5 text-accent-600" />
              Android app
            </span>
            <h1 className="animate-fade-up text-4xl leading-[1.08] font-extrabold text-primary-800 sm:text-5xl lg:text-[3.3rem]">
              {BRAND.name} in your <span className="text-accent-600">pocket</span>
            </h1>
            <p className="max-w-lg animate-fade-up text-base leading-relaxed text-body [animation-delay:150ms] sm:text-lg">
              Places near your college, mess menus, your college chats and the student marketplace,
              in one free app. Your business dashboard works in it too.
            </p>

            <div className="flex animate-fade-up flex-wrap items-center gap-3 [animation-delay:250ms]">
              {ready ? (
                <a href={ANDROID_APP.url} download={ANDROID_APP.fileName} className={CTA_CLASSES}>
                  <Icon name="download" className="size-4" />
                  Download for Android
                </a>
              ) : (
                <span
                  aria-disabled="true"
                  className={`${CTA_CLASSES} pointer-events-none opacity-60`}
                >
                  <Icon name="download" className="size-4" />
                  Download coming soon
                </span>
              )}
              <Link href={ROUTES.search} className={CTA_OUTLINE_CLASSES}>
                Use the website instead
              </Link>
            </div>

            <p className="animate-fade-up text-sm text-muted [animation-delay:300ms]">
              {facts.join(' · ')} · Free
            </p>

            <div className="flex animate-fade-up items-start gap-3 rounded-2xl border border-line bg-surface p-4 text-sm text-body shadow-xs [animation-delay:350ms]">
              <Icon name="shield" className="mt-0.5 size-5 shrink-0 text-accent-600" />
              <p>
                Not on the Play Store yet. Download it <strong>only from this page</strong> on{' '}
                {BRAND.name}&rsquo;s own website, never from a forwarded file.
              </p>
            </div>

            <div className="hidden animate-fade-up items-center gap-4 [animation-delay:400ms] lg:flex">
              <div
                className="size-24 shrink-0 rounded-xl bg-white p-2 shadow-md ring-1 ring-line [&_svg]:size-full"
                role="img"
                aria-label="QR code that opens this page on your phone"
                // The SVG is generated on our server from our own URL, not from user input.
                dangerouslySetInnerHTML={{ __html: qr }}
              />
              <p className="max-w-56 text-sm text-body">
                On a computer? Scan this with your phone&rsquo;s camera to open this page there.
              </p>
            </div>
          </div>

          <PhoneFan
            left={<ChatPhone className="h-[21rem] w-full" />}
            center={<HeroPhone className="h-[26rem] w-full" />}
            right={<MarketPhone className="h-[21rem] w-full" />}
            note="Free for students!"
          />
        </Container>
      </section>

      <section className="py-12 lg:py-16">
        <Container className="flex flex-col gap-12">
          <Heading
            center
            eyebrow="How to install"
            title="Installed in under a minute"
            lead="Android asks one extra question for apps that do not come from the Play Store. That is normal."
          />
          <StepRow steps={STEPS} />
        </Container>
      </section>

      <section className="py-12 lg:py-16">
        <Container className="grid items-start gap-10 lg:grid-cols-[0.8fr_1.2fr]">
          <Heading
            eyebrow="Check the file"
            title="Make sure it is really ours"
            lead="Every version is signed with the same CampusPin key. If the fingerprint below matches, the file has not been changed."
          />
          <div
            data-reveal
            className="flex flex-col gap-4 rounded-3xl border border-line bg-surface p-6 shadow-sm"
          >
            <dl className="grid gap-4 text-sm sm:grid-cols-2">
              <div>
                <dt className="text-muted">File</dt>
                <dd className="font-semibold text-ink">{ANDROID_APP.fileName}</dd>
              </div>
              <div>
                <dt className="text-muted">Released</dt>
                <dd className="font-semibold text-ink">{ANDROID_APP.released}</dd>
              </div>
              <div className="sm:col-span-2">
                <dt className="text-muted">SHA-256 fingerprint of the file</dt>
                <dd className="mt-1 rounded-lg bg-subtle p-3 font-mono text-xs break-all text-ink">
                  {ANDROID_APP.sha256}
                </dd>
              </div>
              <div className="sm:col-span-2">
                <dt className="text-muted">
                  SHA-256 of the signing certificate (same for every version)
                </dt>
                <dd className="mt-1 rounded-lg bg-subtle p-3 font-mono text-xs break-all text-ink">
                  {ANDROID_APP.signerSha256}
                </dd>
              </div>
            </dl>
            <p className="text-xs leading-relaxed text-muted">
              On a computer:{' '}
              <code className="font-mono">certutil -hashfile {ANDROID_APP.fileName} SHA256</code>{' '}
              (Windows) or <code className="font-mono">shasum -a 256 {ANDROID_APP.fileName}</code>{' '}
              (Mac, Linux). By installing you accept the{' '}
              <Link href={ROUTES.terms} className="font-semibold text-action hover:underline">
                Terms
              </Link>{' '}
              and{' '}
              <Link href={ROUTES.privacy} className="font-semibold text-action hover:underline">
                Privacy Policy
              </Link>
              .
            </p>
          </div>
        </Container>
      </section>

      <section className="py-12 lg:py-16">
        <Container className="grid gap-10 lg:grid-cols-[0.8fr_1.2fr]">
          <Heading eyebrow="Questions" title="About the app" />
          <Faq items={FAQ} />
        </Container>
      </section>
    </main>
  );
}
