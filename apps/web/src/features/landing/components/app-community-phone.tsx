import {
  COMMUNITY_CATEGORIES,
  COMMUNITY_CATEGORY_LABELS,
  type CommunityCategory,
} from '@platform/contracts';
import { Icon, type IconName } from '@/components/ui/icon';
import { AppPhoneFrame, AppTabBar } from './app-phone-frame';

/*
 * The CampusPin Android app's Community tab in a phone, drawn in HTML so it stays sharp. It mirrors
 * the real screen (apps/mobile/src/app/(student)/community.tsx) in the app's own colours
 * (apps/mobile/src/theme/tokens.ts, apps/mobile/src/features/community/meta.ts): the header, the
 * college group, the verified-students banner, the grid of topic chats and the five tabs. No
 * messages or member counts are shown, so nothing on it is invented.
 */

/** The app's icon colour per topic (the foreground of its tint), with the nearest web icon. */
const CATEGORY_LOOK: Record<CommunityCategory, { icon: IconName; tile: string }> = {
  DISCUSSION: { icon: 'chats', tile: 'bg-[#1b4c8c]' },
  QUESTION: { icon: 'help', tile: 'bg-[#6d3fd6]' },
  ANNOUNCEMENT: { icon: 'bell', tile: 'bg-[#d62c4a]' },
  EVENT: { icon: 'calendar', tile: 'bg-[#d9650b]' },
  STUDY: { icon: 'book', tile: 'bg-[#0e8a83]' },
  JOB: { icon: 'laptop', tile: 'bg-[#1b7d33]' },
  LOST_FOUND: { icon: 'search', tile: 'bg-[#4f586b]' },
  STUDENT_UPDATE: { icon: 'sparkles', tile: 'bg-[#1b4c8c]' },
};

/** The app's Community tab, at phone proportions. Decorative: hidden from screen readers. */
export function AppCommunityPhone({ className = '' }: { className?: string }) {
  return (
    <AppPhoneFrame className={className}>
      <div className="flex flex-col px-3 pt-1 pb-1.5 leading-tight">
        <span className="text-[13px] font-extrabold text-[#123d73]">Community</span>
        <span className="text-[7.5px] text-[#4f586b]">Your college’s group chats</span>
      </div>

      <div className="flex min-h-0 flex-1 flex-col gap-1.5 overflow-hidden px-3 [&>*]:shrink-0">
        <div className="flex flex-col gap-1">
          <span className="text-[8.5px] font-extrabold text-[#123d73]">Your College Group</span>
          <span className="flex items-center gap-1.5 rounded-lg border border-[#dde2ea] bg-white p-1.5 shadow-sm">
            <span className="flex size-5 shrink-0 items-center justify-center rounded-md bg-[#123d73] text-white">
              <Icon name="users" className="size-3" />
            </span>
            <span className="flex min-w-0 flex-1 flex-col leading-tight">
              <span className="truncate text-[8.5px] font-bold text-[#123d73]">Your college</span>
              <span className="text-[7px] text-[#4f586b]">Main group</span>
            </span>
            <Icon name="chevronRight" className="size-2.5 text-[#6b7589]" />
          </span>
          <span className="flex items-center gap-1 rounded-md bg-[#eaf7ee] px-1.5 py-1">
            <Icon name="shield" className="size-2.5 shrink-0 text-[#1b7d33]" />
            <span className="text-[6.5px] leading-snug text-[#4f586b]">
              Only verified students of your college can read and write here.
            </span>
          </span>
        </div>

        <div className="flex flex-col gap-1">
          <span className="text-[8.5px] font-extrabold text-[#123d73]">Categories</span>
          <span className="grid grid-cols-3 gap-1">
            {COMMUNITY_CATEGORIES.map((category) => {
              const look = CATEGORY_LOOK[category];
              return (
                <span
                  key={category}
                  className="flex flex-col items-center gap-0.5 rounded-lg border border-[#dde2ea] bg-white px-0.5 py-0.5 shadow-sm"
                >
                  <span
                    className={`flex size-[1.15rem] items-center justify-center rounded-full text-white ${look.tile}`}
                  >
                    <Icon name={look.icon} className="size-2.5" />
                  </span>
                  <span className="max-w-full truncate text-center text-[6px] leading-tight text-[#0e2748]">
                    {COMMUNITY_CATEGORY_LABELS[category]}
                  </span>
                </span>
              );
            })}
          </span>
        </div>

        <span className="text-[8.5px] font-extrabold text-[#123d73]">Latest Posts</span>
      </div>

      <AppTabBar active="Community" />
    </AppPhoneFrame>
  );
}
