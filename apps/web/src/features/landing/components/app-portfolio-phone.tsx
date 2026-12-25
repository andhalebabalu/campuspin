import { Icon, type IconName } from '@/components/ui/icon';
import { Logo } from '@/components/ui/logo';
import { AppPhoneFrame } from './app-phone-frame';

/*
 * The CampusPin Android app's "My portfolio" screen in a phone, drawn in HTML. It mirrors the real
 * screen (apps/mobile/src/app/(shared)/portfolio.tsx) in the app's own colours: the navy card with
 * the Live tag and the share buttons, the link with the Public switch, then the About you and
 * Skills sections and the Save button. The CampusPin wordmark sits in the header. The link and
 * the fields show placeholders, not a real student.
 */

function SectionHead({ icon, title, hint }: { icon: IconName; title: string; hint?: string }) {
  return (
    <span className="flex items-center gap-1.5">
      <span className="flex size-5 shrink-0 items-center justify-center rounded-md bg-[#eef3fa] text-[#1b4c8c]">
        <Icon name={icon} className="size-2.5" />
      </span>
      <span className="flex min-w-0 flex-col leading-tight">
        <span className="text-[8.5px] font-bold text-[#0e2748]">{title}</span>
        {hint ? <span className="truncate text-[6.5px] text-[#4f586b]">{hint}</span> : null}
      </span>
    </span>
  );
}

function Field({ label, value, icon }: { label?: string; value: string; icon?: IconName }) {
  return (
    <span className="flex flex-col gap-0.5">
      {label ? <span className="text-[6.5px] font-semibold text-[#0e2748]">{label}</span> : null}
      <span className="flex items-center gap-1 rounded-md border border-[#dde2ea] bg-white px-1.5 py-1 text-[7px] text-[#9aa3b5]">
        {icon ? <Icon name={icon} className="size-2.5 text-[#6b7589]" /> : null}
        {value}
      </span>
    </span>
  );
}

/** The app's portfolio editor, at phone proportions. Decorative: hidden from screen readers. */
export function AppPortfolioPhone({ className = '' }: { className?: string }) {
  return (
    <AppPhoneFrame className={className}>
      <div className="flex items-center gap-1 px-3 pt-0.5 pb-1.5">
        <Icon name="chevronLeft" className="size-3 text-[#123d73]" />
        <span className="flex-1 text-[10px] font-extrabold text-[#123d73]">My portfolio</span>
        <Logo decorative className="h-2.5" />
      </div>

      <div className="flex min-h-0 flex-1 flex-col gap-1.5 overflow-hidden px-3 [&>*]:shrink-0">
        <span className="flex flex-col gap-1 rounded-xl bg-gradient-to-br from-[#0a2549] via-[#123d73] to-[#2a62ab] p-2 text-white">
          <span className="flex items-center justify-between">
            <span className="text-[6px] tracking-wide text-white/75">YOUR PORTFOLIO</span>
            <span className="rounded-full bg-[#2c963c]/85 px-1.5 py-px text-[6px]">● Live</span>
          </span>
          <span className="text-[10px] leading-tight font-extrabold">
            A CV you can share as a link
          </span>
          <span className="text-[6.5px] leading-snug text-white/85">
            Add projects, skills and education, publish, then send the link with a job application.
            It also saves as a PDF.
          </span>
          <span className="flex gap-1 pt-0.5">
            <span className="flex items-center gap-0.5 rounded-full bg-white/15 px-1.5 py-0.5 text-[6.5px] font-semibold ring-1 ring-white/25">
              <Icon name="share" className="size-2" />
              Share link
            </span>
            <span className="flex items-center gap-0.5 rounded-full bg-white/15 px-1.5 py-0.5 text-[6.5px] font-semibold ring-1 ring-white/25">
              <Icon name="external" className="size-2" />
              Open
            </span>
          </span>
        </span>

        <span className="flex flex-col gap-1 rounded-lg border border-[#dde2ea] bg-white p-1.5 shadow-sm">
          <Field label="Your link" value="your-name" icon="link" />
          <span className="text-[6px] text-[#6b7589]">campuspin.online/p/your-name</span>
          <span className="flex items-center gap-1.5">
            <span className="flex flex-1 flex-col leading-tight">
              <span className="text-[7.5px] font-bold text-[#0e2748]">Public</span>
              <span className="text-[6.5px] text-[#4f586b]">Anyone with the link can see it.</span>
            </span>
            <span className="flex h-2.5 w-4.5 items-center justify-end rounded-full bg-[#1b7d33] px-px">
              <span className="size-2 rounded-full bg-white" />
            </span>
          </span>
        </span>

        <span className="flex flex-col gap-1 rounded-lg border border-[#dde2ea] bg-white p-1.5 shadow-sm">
          <SectionHead
            icon="user"
            title="About you"
            hint="Your name and photo come from your profile."
          />
          <Field label="Headline" value="e.g. Final-year B.Com student · Accounts" />
        </span>

        <span className="flex flex-col gap-1 rounded-lg border border-[#dde2ea] bg-white p-1.5 shadow-sm">
          <SectionHead icon="sparkles" title="Skills" />
          <Field value="e.g. React, Excel" />
        </span>
      </div>

      <div className="border-t border-[#dde2ea] bg-white px-3 pt-1.5 pb-3">
        <span className="block rounded-lg bg-[#1b4c8c] py-1.5 text-center text-[8px] font-bold text-white">
          Save
        </span>
      </div>
    </AppPhoneFrame>
  );
}
