import type { PlaceCard } from '@platform/contracts';
import { Icon, type IconName } from '@/components/ui/icon';
import { ANDROID_APP } from '@/constants/app-download';
import { AppCommunityPhone } from './app-community-phone';
import { AppMarketPhone } from './app-market-phone';
import { ApkButton } from './icon-3d';
import { AppHomePhone } from './hero-showcase';
import { Container, Eyebrow } from './primitives';

/** What the app's five tabs hold (apps/mobile/src/app/(student)/_layout.tsx). */
const IN_THE_APP: Array<{ icon: IconName; text: string }> = [
  { icon: 'pin', text: 'Places, mess menus and offers around your college' },
  { icon: 'chats', text: 'Your college’s group chats, for verified students' },
  { icon: 'tag', text: 'Buy and sell books, cycles and hostel stuff' },
  { icon: 'file', text: 'Your portfolio, and prints from xerox shops' },
];

/**
 * The Android app on the home page: the real screens (Home in front, Community and Buy & Sell
 * behind), the download button and, on a computer, a QR code to the download page. The APK comes
 * from this website (/download), not the Play Store. Before launch the download link opens the
 * "Get notified" dialog like every link into the platform (LaunchGate).
 */
export function AppDownloadSection({
  collegeName,
  places,
  qrSvg,
}: {
  collegeName: string | null;
  places: PlaceCard[];
  /** SVG markup of the QR code to /download (lib/download-qr.ts). */
  qrSvg: string;
}) {
  return (
    <section aria-labelledby="app-title" className="py-16 lg:py-24">
      <Container>
        <div className="relative isolate overflow-hidden rounded-[28px] bg-gradient-to-br from-primary-50 via-surface to-[#eef3fa] px-6 pt-10 ring-1 ring-black/5 sm:px-10 lg:px-14 lg:pt-0">
          <div
            aria-hidden="true"
            className="absolute -right-24 -bottom-24 -z-10 size-[36rem] rounded-full bg-[radial-gradient(closest-side,rgb(27_76_140/0.14),transparent)]"
          />
          <div className="grid items-center gap-10 lg:grid-cols-[1fr_1.05fr] lg:gap-8">
            <div data-reveal className="flex flex-col gap-5 lg:py-14">
              <Eyebrow>Android app</Eyebrow>
              <h2
                id="app-title"
                className="max-w-xl text-3xl leading-[1.15] font-extrabold tracking-tight !text-primary-800 sm:text-4xl lg:text-[2.6rem]"
              >
                Your campus, in your pocket
              </h2>
              <p className="measure text-base leading-relaxed text-muted sm:text-lg">
                Everything on this website, in an app made for your phone. Free for students.
              </p>
              <ul className="grid gap-2.5 sm:grid-cols-2">
                {IN_THE_APP.map((item) => (
                  <li key={item.text} className="flex items-start gap-2.5 text-sm text-ink">
                    <span className="grid size-7 shrink-0 place-items-center rounded-lg bg-white text-primary-700 shadow-sm ring-1 ring-black/5">
                      <Icon name={item.icon} className="size-3.5" />
                    </span>
                    <span className="pt-1 leading-snug">{item.text}</span>
                  </li>
                ))}
              </ul>

              <div className="mt-1 flex flex-wrap items-center gap-4">
                <ApkButton />
                <div className="hidden items-center gap-3 rounded-2xl bg-white p-2 pr-4 shadow-sm ring-1 ring-black/5 lg:flex">
                  <span
                    aria-hidden="true"
                    className="block size-16 [&>svg]:size-full"
                    dangerouslySetInnerHTML={{ __html: qrSvg }}
                  />
                  <span className="text-xs leading-snug font-semibold text-ink">
                    Scan to download
                    <br />
                    <span className="font-normal text-muted">on your phone</span>
                  </span>
                </div>
              </div>

              <p className="text-xs leading-relaxed text-muted">
                Version {ANDROID_APP.version} · {ANDROID_APP.sizeMb.toFixed(1)} MB ·{' '}
                {ANDROID_APP.minAndroid}. Not on the Play Store yet: you download it from this
                website. On an iPhone, use the website in your browser.
              </p>
              <p className="prelaunch-only -mt-2 text-xs font-semibold text-primary-700">
                The app opens with the launch on 1 January 2027.
              </p>
            </div>

            <div
              data-reveal
              className="relative mx-auto h-[25rem] w-full max-w-[36rem] self-end sm:h-[30rem] lg:h-[34rem]"
            >
              <div className="absolute bottom-[-3rem] left-[2%] hidden w-[11.5rem] -rotate-[8deg] animate-float sm:block [animation-delay:-2s] lg:-left-2">
                <AppCommunityPhone className="h-[21.5rem]" />
              </div>
              <div className="absolute right-[2%] bottom-[-3rem] hidden w-[11.5rem] rotate-[8deg] animate-float sm:block [animation-delay:-4s] lg:-right-2">
                <AppMarketPhone className="h-[21.5rem]" />
              </div>
              <div className="absolute bottom-[-4rem] left-1/2 z-10 h-[28rem] w-[13.5rem] -translate-x-1/2 sm:h-[31rem] sm:w-[15rem]">
                <AppHomePhone collegeName={collegeName} places={places} className="h-full" />
              </div>
            </div>
          </div>
        </div>
      </Container>
    </section>
  );
}
