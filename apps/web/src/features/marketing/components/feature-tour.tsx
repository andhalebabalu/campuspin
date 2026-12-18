'use client';

import Link from 'next/link';
import { useEffect, useRef, useState, type ReactNode } from 'react';
import { Icon, type IconName } from '@/components/ui/icon';
import { CATEGORY_TONES, type CategoryTone } from '@/features/places/lib/category-visual';

export interface TourStep {
  id: string;
  eyebrow: string;
  title: string;
  body: string;
  points: string[];
  icon: IconName;
  tone: CategoryTone;
  href: string;
  cta: string;
  visual: ReactNode;
}

/**
 * A scroll story: the steps scroll by on the left while the picture on the right stays put and
 * cross-fades to the step in view. On phones each step simply shows its own picture.
 */
export function FeatureTour({ steps }: { steps: TourStep[] }) {
  const [active, setActive] = useState(0);
  const refs = useRef<Array<HTMLElement | null>>([]);

  useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) setActive(Number((entry.target as HTMLElement).dataset.index));
        }
      },
      // A step is "current" while it crosses the middle band of the screen.
      { rootMargin: '-45% 0px -45% 0px' },
    );
    for (const element of refs.current) if (element) observer.observe(element);
    return () => observer.disconnect();
  }, [steps.length]);

  return (
    <div className="grid gap-10 lg:grid-cols-[1fr_1fr] lg:gap-16">
      <ol className="flex flex-col">
        {steps.map((step, index) => (
          <li
            key={step.id}
            id={step.id}
            ref={(element) => {
              refs.current[index] = element;
            }}
            data-index={index}
            className={`flex scroll-mt-28 flex-col gap-4 border-l-2 py-10 pl-6 transition-all duration-500 lg:min-h-[70vh] lg:justify-center ${
              active === index ? 'border-accent-600 opacity-100' : 'border-line lg:opacity-40'
            }`}
          >
            <span className="flex items-center gap-3">
              <span
                className={`flex size-11 items-center justify-center rounded-xl transition-transform duration-500 ${CATEGORY_TONES[step.tone]} ${
                  active === index ? 'scale-110' : ''
                }`}
              >
                <Icon name={step.icon} className="size-5" />
              </span>
              <span className="text-xs font-bold tracking-[0.1em] text-accent-600 uppercase">
                {String(index + 1).padStart(2, '0')} · {step.eyebrow}
              </span>
            </span>
            <h3 className="text-2xl leading-tight font-extrabold text-primary-800 sm:text-3xl">
              {step.title}
            </h3>
            <p className="max-w-md text-base leading-relaxed text-body">{step.body}</p>
            <ul className="flex flex-col gap-2">
              {step.points.map((point) => (
                <li key={point} className="flex items-start gap-2 text-sm text-ink">
                  <span className="mt-0.5 flex size-5 shrink-0 items-center justify-center rounded-full bg-accent-50 text-accent-600">
                    <Icon name="check" className="size-3" />
                  </span>
                  {point}
                </li>
              ))}
            </ul>
            <Link
              href={step.href}
              className="group inline-flex w-fit items-center gap-1.5 text-sm font-semibold text-primary-700 hover:text-primary-800"
            >
              {step.cta}
              <Icon
                name="arrowRight"
                className="size-4 transition-transform group-hover:translate-x-1"
              />
            </Link>
            <div className="mx-auto mt-4 w-full max-w-xs lg:hidden">{step.visual}</div>
          </li>
        ))}
      </ol>

      <div className="relative hidden lg:block">
        <div className="sticky top-28 flex h-[calc(100vh-9rem)] items-center justify-center">
          <div
            aria-hidden="true"
            className="absolute inset-10 rounded-[40px] bg-linear-to-br from-primary-200/50 to-accent-400/20 blur-2xl"
          />
          {steps.map((step, index) => (
            <div
              key={step.id}
              aria-hidden={active !== index}
              className={`absolute inset-0 flex items-center justify-center transition-all duration-700 ease-out ${
                active === index
                  ? 'translate-y-0 scale-100 opacity-100'
                  : index < active
                    ? 'pointer-events-none -translate-y-8 scale-95 opacity-0'
                    : 'pointer-events-none translate-y-8 scale-95 opacity-0'
              }`}
            >
              {step.visual}
            </div>
          ))}
          <ol
            className="absolute top-1/2 -right-2 flex -translate-y-1/2 flex-col gap-2"
            aria-hidden="true"
          >
            {steps.map((step, index) => (
              <li
                key={step.id}
                className={`w-1.5 rounded-full transition-all duration-500 ${
                  active === index ? 'h-8 bg-accent-600' : 'h-1.5 bg-neutral-300'
                }`}
              />
            ))}
          </ol>
        </div>
      </div>
    </div>
  );
}
