import Link from 'next/link';
import type { CSSProperties, ReactNode } from 'react';
import { Icon, type IconName } from '@/components/ui/icon';
import { Icon3D, type IconTone } from '@/features/landing/components/icon-3d';
import { Container } from '@/features/landing/components/primitives';

/**
 * The full-screen slides of the For Students and For Businesses pages. `SnapScroll` stacks every
 * `[data-snap-panel]` (each slide stays put while the next one slides over it); `data-snap-in`
 * parts slide in one after another the first time a slide is shown (globals.css, html.stack-page).
 */

export type StackFeature = {
  label: string;
  icon: IconName;
  tone: IconTone;
  /** 'r g b' of the slide's background glow. */
  glow: string;
  title: string;
  lead: string;
  details: string[];
  cta: { href: string; label: string };
};

/** A slide fills the screen below the navbar on large screens. */
export const stackPanelClass = 'lg:flex lg:min-h-[calc(100svh-60px)] lg:flex-col lg:justify-center';

/** The first slide: its first child (the hero) grows to fill the screen, so no gap shows above it. */
export const stackHeroClass =
  'lg:flex lg:min-h-[calc(100svh-60px)] lg:flex-col lg:[&>*:first-child]:flex lg:[&>*:first-child]:flex-1 lg:[&>*:first-child]:flex-col lg:[&>*:first-child]:justify-center';

/** Entrance delay of one `data-snap-in` part. */
export const snapDelay = (ms: number) => ({ '--snap-delay': `${ms}ms` }) as CSSProperties;

/** One feature, full screen: the visual on one side (alternating), the details on the other. */
export function StackSlide({
  feature,
  index,
  id,
  visual,
  wide = false,
}: {
  feature: StackFeature;
  index: number;
  id: string;
  visual: ReactNode;
  /** Give the visual the larger column (desktop screens). */
  wide?: boolean;
}) {
  const flip = index % 2 === 1;
  const number = String(index + 1).padStart(2, '0');
  const columns = wide
    ? flip
      ? 'lg:grid-cols-[0.8fr_1.2fr]'
      : 'lg:grid-cols-[1.2fr_0.8fr]'
    : 'lg:grid-cols-2';
  return (
    <section
      id={id}
      data-snap-panel
      aria-labelledby={`${id}-title`}
      className={`relative isolate overflow-hidden py-14 lg:py-10 ${stackPanelClass}`}
      style={{
        backgroundImage: `radial-gradient(60rem 36rem at ${flip ? '85%' : '15%'} 45%, rgb(${feature.glow} / 0.10), transparent 70%)`,
      }}
    >
      <Container className={`grid items-center gap-10 lg:gap-14 ${columns}`}>
        <div
          className={`relative mx-auto w-full lg:max-w-none ${wide ? 'max-w-2xl' : 'max-w-md'} ${flip ? 'lg:order-2' : ''}`}
        >
          {visual}
        </div>

        <div className="flex flex-col gap-5">
          <div data-snap-in className="flex items-center gap-3">
            <span className="font-display text-5xl leading-none font-extrabold text-transparent [-webkit-text-stroke:1.5px_var(--brand)]">
              {number}
            </span>
            <span className="h-px w-10 bg-brand/40" />
            <span className="text-sm font-bold tracking-wide text-brand uppercase">
              {feature.label}
            </span>
          </div>
          <h2
            id={`${id}-title`}
            data-snap-in
            style={snapDelay(80)}
            className="font-display text-3xl leading-tight font-extrabold text-ink sm:text-4xl lg:text-[2.6rem]"
          >
            {feature.title}
          </h2>
          <p
            data-snap-in
            style={snapDelay(140)}
            className="max-w-xl text-lg leading-relaxed text-body"
          >
            {feature.lead}
          </p>
          <ul className="flex flex-col gap-3">
            {feature.details.map((detail, detailIndex) => (
              <li
                key={detail}
                data-snap-in
                style={snapDelay(200 + detailIndex * 70)}
                className="flex items-start gap-3 text-ink"
              >
                <span className="mt-0.5 grid size-6 shrink-0 place-items-center rounded-full bg-brand-tint text-brand">
                  <Icon name="check" className="size-3.5" />
                </span>
                {detail}
              </li>
            ))}
          </ul>
          <div data-snap-in style={snapDelay(420)} className="pt-2">
            <Link
              href={feature.cta.href}
              className="group inline-flex h-12 items-center gap-2 rounded-full bg-brand px-6 font-semibold text-white shadow-[0_14px_28px_-14px_rgb(8_52_29/0.7)] transition duration-150 hover:-translate-y-0.5 hover:bg-brand-hover"
            >
              {feature.cta.label}
              <Icon
                name="arrowRight"
                className="size-4 transition-transform duration-150 group-hover:translate-x-0.5"
              />
            </Link>
          </div>
        </div>
      </Container>
    </section>
  );
}

/** A labelled stock photo with a device floating over one corner. */
export function PhotoWithDevice({
  feature,
  photo,
  device,
  flip,
  photoClassName = 'aspect-[4/3] sm:aspect-[5/4] lg:aspect-auto lg:h-[min(66vh,34rem)]',
}: {
  feature: Pick<StackFeature, 'icon' | 'tone' | 'label'>;
  photo: { src: string; alt: string };
  device: ReactNode;
  flip: boolean;
  photoClassName?: string;
}) {
  return (
    <>
      <div
        data-snap-in
        className={`relative overflow-hidden rounded-[2rem] shadow-[0_40px_80px_-40px_rgb(8_52_29/0.55)] ring-1 ring-black/5 ${photoClassName}`}
      >
        {/* eslint-disable-next-line @next/next/no-img-element -- local stock photo. */}
        <img
          data-snap-photo
          src={photo.src}
          alt={photo.alt}
          loading="lazy"
          decoding="async"
          className="size-full object-cover"
        />
        <span
          aria-hidden="true"
          className="absolute inset-0 bg-gradient-to-t from-black/45 via-black/5 to-transparent"
        />
        <PhotoTag feature={feature} />
      </div>
      <div
        data-snap-in
        style={snapDelay(180)}
        className={`absolute -bottom-8 hidden sm:block ${flip ? '-left-6 lg:-left-10' : '-right-6 lg:-right-10'}`}
      >
        <div className="phone-float">{device}</div>
      </div>
    </>
  );
}

/**
 * A transparent illustration on a light panel, shown whole (never cropped like a photo), with the
 * device floating over one corner. The illustration keeps clear of the device's side.
 */
export function IllustrationWithDevice({
  feature,
  art,
  device,
  flip,
}: {
  feature: Pick<StackFeature, 'icon' | 'tone' | 'label'>;
  art: { src: string; alt: string; width: number; height: number };
  device: ReactNode;
  flip: boolean;
}) {
  return (
    <>
      <div
        data-snap-in
        className="relative aspect-[4/3] overflow-hidden rounded-[2rem] bg-gradient-to-b from-primary-50 to-surface shadow-[0_40px_80px_-40px_rgb(8_52_29/0.35)] ring-1 ring-black/5 sm:aspect-[5/4] lg:aspect-auto lg:h-[min(66vh,34rem)]"
      >
        <div
          className={`absolute inset-x-0 top-12 bottom-0 flex justify-center px-4 sm:px-6 ${
            // A wide scene (a desk) sits in the middle; people stand on the bottom edge.
            art.width / art.height > 1.4 ? 'items-center pb-12' : 'items-end'
          } ${flip ? 'sm:pl-[17%]' : 'sm:pr-[17%]'}`}
        >
          {/* eslint-disable-next-line @next/next/no-img-element -- local illustration. */}
          <img
            data-snap-photo
            src={art.src}
            alt={art.alt}
            width={art.width}
            height={art.height}
            loading="lazy"
            decoding="async"
            className="max-h-full w-auto max-w-full object-contain"
          />
        </div>
        <PhotoTag feature={feature} />
      </div>
      <div
        data-snap-in
        style={snapDelay(180)}
        className={`absolute -bottom-8 hidden sm:block ${flip ? '-left-6 lg:-left-10' : '-right-6 lg:-right-10'}`}
      >
        <div className="phone-float">{device}</div>
      </div>
    </>
  );
}

export function PhotoTag({ feature }: { feature: Pick<StackFeature, 'icon' | 'tone' | 'label'> }) {
  return (
    <span className="absolute top-4 left-4 inline-flex items-center gap-2 rounded-full bg-white/90 py-1 pr-3.5 pl-1 text-xs font-bold text-ink shadow-sm backdrop-blur">
      <Icon3D
        name={feature.icon}
        tone={feature.tone}
        className="!size-7 !rounded-full [&_svg]:!size-3.5"
      />
      {feature.label}
    </span>
  );
}
