import type { ReactNode } from 'react';
import { Icon, type IconName } from '@/components/ui/icon';

/*
 * The phone around the student app's screens drawn on the marketing pages, in the app's own colours
 * (apps/mobile/src/theme/tokens.ts: canvas #f8fafc, navy #123d73, lines #dde2ea).
 */

/** A phone with a status bar; children fill the screen. Decorative: hidden from screen readers. */
export function AppPhoneFrame({
  children,
  className = '',
}: {
  children: ReactNode;
  className?: string;
}) {
  return (
    <div
      aria-hidden="true"
      className={`rounded-[2.2rem] bg-ink-900 p-[0.45rem] shadow-[0_30px_60px_-20px_rgb(8_52_29/0.55)] ring-1 ring-white/10 ${className}`}
    >
      <div className="relative flex h-full flex-col overflow-hidden rounded-[1.8rem] bg-[#f8fafc]">
        <div className="absolute top-1.5 left-1/2 z-10 h-4 w-20 -translate-x-1/2 rounded-full bg-ink-900" />
        <div className="flex items-center justify-between px-5 pt-2 pb-1 text-[9px] font-semibold text-[#0e2748]">
          <span>9:41</span>
          <span className="h-1.5 w-3 rounded-[2px] border border-[#0e2748]" />
        </div>
        {children}
      </div>
    </div>
  );
}

/** The app's five student tabs (apps/mobile/src/app/(student)/_layout.tsx). */
const TABS: Array<{ label: string; icon: IconName }> = [
  { label: 'Home', icon: 'home' },
  { label: 'Explore', icon: 'search' },
  { label: 'Buy & Sell', icon: 'tag' },
  { label: 'Community', icon: 'users' },
  { label: 'Profile', icon: 'user' },
];

export type AppTab = (typeof TABS)[number]['label'];

export function AppTabBar({ active }: { active: AppTab }) {
  return (
    <div className="grid grid-cols-5 border-t border-[#dde2ea] bg-white px-0.5 pt-1.5 pb-2.5">
      {TABS.map((tab) => (
        <span
          key={tab.label}
          className={`flex min-w-0 flex-col items-center gap-0.5 text-[6px] whitespace-nowrap ${tab.label === active ? 'font-bold text-[#123d73]' : 'text-[#6b7589]'}`}
        >
          <Icon name={tab.icon} className="size-3.5" />
          <span className="max-w-full overflow-hidden">{tab.label}</span>
        </span>
      ))}
    </div>
  );
}
