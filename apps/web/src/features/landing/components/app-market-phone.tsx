import { Icon, type IconName } from '@/components/ui/icon';
import { AppPhoneFrame, AppTabBar } from './app-phone-frame';

/*
 * The CampusPin Android app's Buy & Sell tab in a phone, drawn in HTML. It mirrors the real screen
 * (apps/mobile/src/app/(student)/market.tsx) in the app's own colours: the Marketplace header,
 * the Buy / Sell switch, search with sort, the My college / Nearby / City switch, the category
 * chips and the two-column listing grid (apps/mobile/src/features/marketplace/listing-card.tsx).
 * The listings are examples of what students sell; they have no photo, so they show the app's
 * category placeholder, as a listing without a photo does in the app.
 */

const CHIPS: Array<{ label: string; icon: IconName }> = [
  { label: 'All', icon: 'grid' },
  { label: 'Books', icon: 'book' },
  { label: 'Notes', icon: 'file' },
  { label: 'Electronics', icon: 'laptop' },
  { label: 'Cycles', icon: 'bike' },
];

const EXAMPLES: Array<{ title: string; price: string; condition: string; icon: IconName }> = [
  { title: 'Engineering Maths III', price: '₹180', condition: 'Good', icon: 'book' },
  { title: 'Cycle with basket', price: '₹2,400', condition: 'Like new', icon: 'bike' },
  { title: 'Study lamp', price: '₹250', condition: 'Good', icon: 'laptop' },
  { title: 'Hostel mattress', price: '₹600', condition: 'Fair', icon: 'bed' },
];

function Switch({
  options,
  active,
  go = false,
}: {
  options: string[];
  active: string;
  go?: boolean;
}) {
  return (
    <span
      className="grid rounded-full bg-[#ebeef3] p-0.5"
      style={{ gridTemplateColumns: `repeat(${options.length}, 1fr)` }}
    >
      {options.map((option) => (
        <span
          key={option}
          className={`rounded-full py-0.5 text-center text-[7px] font-semibold ${
            option === active
              ? go
                ? 'bg-[#28a745] text-white shadow-sm'
                : 'bg-white text-[#123d73] shadow-sm'
              : 'text-[#4f586b]'
          }`}
        >
          {option}
        </span>
      ))}
    </span>
  );
}

/** The app's Buy & Sell tab, at phone proportions. Decorative: hidden from screen readers. */
export function AppMarketPhone({ className = '' }: { className?: string }) {
  return (
    <AppPhoneFrame className={className}>
      <div className="flex items-center gap-1.5 px-3 pt-1 pb-1.5">
        <span className="flex min-w-0 flex-1 flex-col leading-tight">
          <span className="text-[13px] font-extrabold text-[#123d73]">Marketplace</span>
          <span className="truncate text-[7px] text-[#4f586b]">
            Buy and sell with students near you
          </span>
        </span>
        <span className="flex size-5 items-center justify-center rounded-full bg-white text-[#0e2748] shadow-sm">
          <Icon name="layers" className="size-2.5" />
        </span>
        <span className="flex size-5 items-center justify-center rounded-full bg-white text-[#0e2748] shadow-sm">
          <Icon name="chat" className="size-2.5" />
        </span>
      </div>

      <div className="flex min-h-0 flex-1 flex-col gap-1.5 overflow-hidden px-3 [&>*]:shrink-0">
        <Switch options={['Buy', 'Sell']} active="Buy" go />
        <span className="flex items-center gap-1">
          <span className="flex flex-1 items-center gap-1 rounded-full border border-[#dde2ea] bg-white px-2 py-1 text-[7px] text-[#9aa3b5]">
            <Icon name="search" className="size-2.5 text-[#6b7589]" />
            Search for items…
          </span>
          <span className="flex size-5 items-center justify-center rounded-full bg-white text-[#0e2748] shadow-sm">
            <Icon name="filter" className="size-2.5" />
          </span>
        </span>
        <Switch options={['My college', 'Nearby', 'City']} active="Nearby" />
        <span className="-mr-3 flex gap-1 overflow-hidden">
          {CHIPS.map((chip, index) => (
            <span
              key={chip.label}
              className={`flex shrink-0 items-center gap-0.5 rounded-full border px-1.5 py-0.5 text-[6.5px] font-semibold ${
                index === 0
                  ? 'border-[#123d73] bg-[#123d73] text-white'
                  : 'border-[#dde2ea] bg-white text-[#0e2748]'
              }`}
            >
              <Icon name={chip.icon} className="size-2" />
              {chip.label}
            </span>
          ))}
        </span>

        <span className="grid grid-cols-2 gap-1.5">
          {EXAMPLES.map((item) => (
            <span
              key={item.title}
              className="flex min-w-0 flex-col overflow-hidden rounded-lg border border-[#dde2ea] bg-white shadow-sm"
            >
              <span className="relative flex h-12 items-center justify-center bg-[#f4f6f9] text-[#9aa3b5]">
                <Icon name={item.icon} className="size-5" />
                <span className="absolute top-1 left-1 flex items-center gap-0.5 rounded-full bg-[#28a745] px-1 py-px text-[5.5px] font-semibold text-white">
                  <Icon name="check" className="size-1.5" />
                  Verified
                </span>
              </span>
              <span className="flex flex-col gap-px px-1.5 py-1 leading-tight">
                <span className="truncate text-[7px] font-bold text-[#123d73]">{item.title}</span>
                <span className="text-[8.5px] font-extrabold text-[#0e2748]">{item.price}</span>
                <span className="flex items-center gap-0.5 text-[6px] text-[#1b7d33]">
                  <span className="size-1 rounded-full bg-[#28a745]" />
                  {item.condition}
                </span>
              </span>
            </span>
          ))}
        </span>
      </div>

      <AppTabBar active="Buy & Sell" />
    </AppPhoneFrame>
  );
}
