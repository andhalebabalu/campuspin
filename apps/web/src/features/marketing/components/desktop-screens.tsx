import type { ReactNode } from 'react';
import { Icon, type IconName } from '@/components/ui/icon';

/**
 * Desktop pictures of the business dashboard for the For Businesses page, drawn in the dashboard's
 * own style (sidebar, cards, tables). Everything in them is example data, and the page says so.
 */

const NAV: Array<{ key: string; label: string; icon: IconName }> = [
  { key: 'overview', label: 'Dashboard', icon: 'grid' },
  { key: 'page', label: 'Public page', icon: 'globe' },
  { key: 'orders', label: 'Orders', icon: 'cart' },
  { key: 'menu', label: 'Services & menu', icon: 'file' },
  { key: 'qr', label: 'QR codes', icon: 'qr' },
  { key: 'print', label: 'Quick Print', icon: 'printer' },
  { key: 'invoices', label: 'Invoices', icon: 'receipt' },
  { key: 'enquiries', label: 'Enquiries', icon: 'chat' },
  { key: 'offers', label: 'Offers', icon: 'tag' },
  { key: 'analytics', label: 'Analytics', icon: 'chart' },
];

/** A browser window with the dashboard's sidebar; `active` marks the open page. */
export function DesktopFrame({
  path,
  active,
  title,
  action,
  children,
}: {
  path: string;
  active: string;
  title: string;
  action?: string;
  children: ReactNode;
}) {
  return (
    <div
      aria-hidden="true"
      className="overflow-hidden rounded-2xl bg-surface shadow-[0_50px_100px_-40px_rgb(8_52_29/0.55),0_0_0_1px_rgb(8_52_29/0.08)] select-none"
    >
      <div className="flex items-center gap-3 border-b border-border bg-[#f1f5f2] px-4 py-2.5">
        <span className="flex gap-1.5">
          <span className="size-2.5 rounded-full bg-[#ff5f57]" />
          <span className="size-2.5 rounded-full bg-[#febc2e]" />
          <span className="size-2.5 rounded-full bg-[#28c840]" />
        </span>
        <span className="mx-auto flex w-full max-w-xs items-center justify-center gap-1.5 rounded-md bg-surface px-3 py-1 text-[10px] text-muted ring-1 ring-border">
          <Icon name="shield" className="size-2.5 text-brand" />
          campuspin · {path}
        </span>
        <span className="w-10" />
      </div>
      <div className="grid text-[10px] leading-tight sm:grid-cols-[9rem_1fr] lg:grid-cols-[10rem_1fr]">
        <aside className="hidden flex-col gap-0.5 sm:flex border-r border-border bg-surface px-2 py-3">
          {/* eslint-disable-next-line @next/next/no-img-element -- static brand asset. */}
          <img
            src="/logo-wordmark.webp"
            alt=""
            width={461}
            height={96}
            className="mb-3 ml-1.5 h-4 w-auto"
          />
          {NAV.map((item) => (
            <span
              key={item.key}
              className={`flex items-center gap-2 rounded-md px-2 py-1.5 font-medium ${
                item.key === active ? 'bg-primary-50 text-primary-700' : 'text-body'
              }`}
            >
              <Icon name={item.icon} className="size-3 shrink-0" />
              <span className="truncate">{item.label}</span>
            </span>
          ))}
        </aside>
        <div className="flex min-w-0 flex-col gap-3 bg-[#f7faf8] p-4">
          <div className="flex items-center justify-between gap-2">
            <span className="font-display text-[13px] font-extrabold text-ink">{title}</span>
            {action && (
              <span className="flex items-center gap-1 rounded-md bg-brand px-2 py-1 text-[9px] font-semibold text-white">
                <Icon name="plus" className="size-2.5" />
                {action}
              </span>
            )}
          </div>
          {children}
        </div>
      </div>
    </div>
  );
}

const card = 'rounded-lg bg-surface p-2.5 ring-1 ring-border';

function Kpi({
  label,
  value,
  icon,
  tint,
}: {
  label: string;
  value: string;
  icon: IconName;
  tint: string;
}) {
  return (
    <div className={`${card} flex flex-col gap-1.5`}>
      <span className={`grid size-5 place-items-center rounded-md ${tint}`}>
        <Icon name={icon} className="size-3" />
      </span>
      <span className="font-display text-[15px] font-extrabold text-ink">{value}</span>
      <span className="text-muted">{label}</span>
    </div>
  );
}

function Badge({
  children,
  tone,
}: {
  children: ReactNode;
  tone: 'green' | 'amber' | 'blue' | 'rose' | 'gray';
}) {
  const tones = {
    green: 'bg-primary-50 text-primary-700',
    amber: 'bg-[#fff4dc] text-[#a15c00]',
    blue: 'bg-[#e8f0ff] text-[#1d4ed8]',
    rose: 'bg-[#ffe8ef] text-[#be123c]',
    gray: 'bg-[#eef2ef] text-body',
  };
  return (
    <span
      className={`rounded-full px-1.5 py-0.5 text-[8.5px] font-semibold whitespace-nowrap ${tones[tone]}`}
    >
      {children}
    </span>
  );
}

// ── Screens ──────────────────────────────────────────────────────────────────────────────────────

export function PublicPageScreen() {
  return (
    <DesktopFrame path="/business/annapurna-mess" active="page" title="Your public page">
      <div className={`${card} overflow-hidden !p-0`}>
        {/* eslint-disable-next-line @next/next/no-img-element -- local stock photo. */}
        <img src="/images/life/mess-thali-800.jpg" alt="" className="h-24 w-full object-cover" />
        <div className="flex flex-col gap-2 p-3">
          <div className="flex items-start justify-between gap-2">
            <span className="flex flex-col gap-0.5">
              <span className="flex items-center gap-1 font-display text-[13px] font-extrabold text-ink">
                Annapurna Mess
                <Icon name="userCheck" className="size-3 text-brand" />
              </span>
              <span className="text-muted">Mess & tiffin · 350 m from your college</span>
            </span>
            <Badge tone="green">Open now</Badge>
          </div>
          <span className="flex items-center gap-1 text-[#f59e0b]">
            {[0, 1, 2, 3, 4].map((star) => (
              <Icon key={star} name="star" className="size-2.5 fill-current" />
            ))}
            <span className="ml-1 text-muted">4.6 · 38 reviews</span>
          </span>
          <div className="grid grid-cols-3 gap-1.5">
            {(
              [
                ['phone', 'Call'],
                ['whatsapp', 'WhatsApp'],
                ['navigation', 'Directions'],
              ] as const
            ).map(([icon, label]) => (
              <span
                key={label}
                className="flex items-center justify-center gap-1 rounded-md bg-primary-50 py-1.5 font-semibold text-primary-700"
              >
                <Icon name={icon} className="size-3" />
                {label}
              </span>
            ))}
          </div>
        </div>
      </div>
      <div className="grid grid-cols-3 gap-2">
        <Kpi label="Page views" value="1,284" icon="eye" tint="bg-primary-50 text-primary-700" />
        <Kpi label="Calls" value="96" icon="phone" tint="bg-[#e8f0ff] text-[#1d4ed8]" />
        <Kpi label="Directions" value="211" icon="navigation" tint="bg-[#fff1e6] text-[#c2410c]" />
      </div>
    </DesktopFrame>
  );
}

const ORDER_COLUMNS = [
  {
    title: 'New',
    tone: 'blue' as const,
    orders: [
      { id: '#1048', what: 'Veg thali × 2', where: 'Table 4', price: '₹160' },
      { id: '#1047', what: 'Poha, chai × 2', where: 'Pickup 1:15', price: '₹70' },
    ],
  },
  {
    title: 'Preparing',
    tone: 'amber' as const,
    orders: [
      { id: '#1045', what: 'Paneer thali', where: 'Table 2', price: '₹120' },
      { id: '#1044', what: 'Dal rice × 3', where: 'Pickup 1:05', price: '₹150' },
    ],
  },
  {
    title: 'Ready',
    tone: 'green' as const,
    orders: [{ id: '#1042', what: 'Tiffin (lunch)', where: 'Pickup now', price: '₹80' }],
  },
];

export function OrdersScreen() {
  return (
    <DesktopFrame path="/business/dashboard/orders" active="orders" title="Orders · Today">
      <div className="grid grid-cols-3 gap-2">
        {ORDER_COLUMNS.map((column) => (
          <div key={column.title} className="flex flex-col gap-1.5 rounded-lg bg-[#eef3ef] p-2">
            <span className="flex items-center justify-between font-bold text-ink">
              {column.title}
              <Badge tone={column.tone}>{column.orders.length}</Badge>
            </span>
            {column.orders.map((order) => (
              <div key={order.id} className={`${card} flex flex-col gap-1`}>
                <span className="flex items-center justify-between font-bold text-ink">
                  {order.id}
                  <span className="text-brand">{order.price}</span>
                </span>
                <span className="text-body">{order.what}</span>
                <span className="flex items-center gap-1 text-muted">
                  <Icon name="clock" className="size-2.5" />
                  {order.where}
                </span>
                {column.title !== 'Ready' && (
                  <span className="mt-0.5 rounded-md bg-brand py-1 text-center text-[9px] font-semibold text-white">
                    {column.title === 'New' ? 'Accept' : 'Mark ready'}
                  </span>
                )}
              </div>
            ))}
          </div>
        ))}
      </div>
      <div className="grid grid-cols-3 gap-2">
        <Kpi label="Orders today" value="42" icon="cart" tint="bg-primary-50 text-primary-700" />
        <Kpi label="Average wait" value="11 min" icon="clock" tint="bg-[#fff4dc] text-[#a15c00]" />
        <Kpi label="Sales today" value="₹5,680" icon="receipt" tint="bg-[#e8f0ff] text-[#1d4ed8]" />
      </div>
    </DesktopFrame>
  );
}

const MENU_ITEMS = [
  ['Veg thali', '₹80', true],
  ['Paneer thali', '₹120', true],
  ['Dal rice', '₹50', true],
  ['Poha', '₹25', false],
  ['Masala chai', '₹15', true],
] as const;

/** A fixed, made-up QR pattern (21 × 21, with the three corner finders). */
function FakeQr() {
  const size = 21;
  const cells: boolean[] = [];
  for (let y = 0; y < size; y++) {
    for (let x = 0; x < size; x++) {
      const finder = (cx: number, cy: number) => {
        const dx = x - cx;
        const dy = y - cy;
        if (dx < 0 || dy < 0 || dx > 6 || dy > 6) return null;
        const ring = Math.max(Math.abs(dx - 3), Math.abs(dy - 3));
        return ring !== 2;
      };
      const f = finder(0, 0) ?? finder(size - 7, 0) ?? finder(0, size - 7);
      cells.push(f ?? (x * 7 + y * 13 + x * y) % 5 < 2);
    }
  }
  return (
    <svg viewBox={`0 0 ${size} ${size}`} className="size-full" shapeRendering="crispEdges">
      {cells.map((on, i) =>
        on ? (
          <rect key={i} x={i % size} y={Math.floor(i / size)} width="1" height="1" fill="#0c1f15" />
        ) : null,
      )}
    </svg>
  );
}

export function MenuQrScreen() {
  return (
    <DesktopFrame
      path="/business/dashboard/services"
      active="menu"
      title="Today’s menu"
      action="Add dish"
    >
      <div className="grid grid-cols-[1.3fr_1fr] gap-2">
        <div className={`${card} flex flex-col`}>
          {MENU_ITEMS.map(([dish, price, on]) => (
            <span
              key={dish}
              className="flex items-center justify-between gap-2 border-b border-border py-1.5 last:border-0"
            >
              <span className="flex items-center gap-1.5 font-semibold text-ink">
                <span className={`size-1.5 rounded-full ${on ? 'bg-brand' : 'bg-[#c8d2cb]'}`} />
                {dish}
              </span>
              <span className="flex items-center gap-2">
                <span className="text-body">{price}</span>
                <span
                  className={`flex h-3 w-5 items-center rounded-full p-0.5 ${on ? 'justify-end bg-brand' : 'bg-[#d5ddd8]'}`}
                >
                  <span className="size-2 rounded-full bg-white" />
                </span>
              </span>
            </span>
          ))}
        </div>
        <div className={`${card} flex flex-col items-center gap-2 text-center`}>
          <span className="font-bold text-ink">Table 07 · Order here</span>
          <span className="block size-24 rounded-md bg-white p-1.5 ring-1 ring-border">
            <FakeQr />
          </span>
          <span className="text-muted">Students scan, see today’s menu and order.</span>
          <span className="flex w-full items-center justify-center gap-1 rounded-md bg-primary-50 py-1 font-semibold text-primary-700">
            <Icon name="download" className="size-2.5" />
            Download to print
          </span>
        </div>
      </div>
    </DesktopFrame>
  );
}

const PRINT_JOBS = [
  ['DBMS_Notes_Unit3.pdf', '24 pages · 2 copies · B/W · spiral', 'New', 'blue'],
  ['Lab_Manual_Physics.pdf', '48 pages · 1 copy · both sides', 'Printing', 'amber'],
  ['Resume_final.pdf', '1 page · colour', 'Ready', 'green'],
  ['Assignment_2.pdf', '6 pages · 1 copy · B/W', 'Collected', 'gray'],
] as const;

export function PrintScreen() {
  return (
    <DesktopFrame path="/business/dashboard/quick-print" active="print" title="Print jobs">
      <div className={`${card} flex items-center gap-3`}>
        <span className="block size-14 shrink-0 rounded-md bg-white p-1 ring-1 ring-border">
          <FakeQr />
        </span>
        <span className="flex flex-col gap-0.5">
          <span className="font-bold text-ink">Your counter code</span>
          <span className="text-muted">
            Students scan it and send their files to you. Files delete after an hour.
          </span>
        </span>
      </div>
      <div className={`${card} flex flex-col !p-0`}>
        {PRINT_JOBS.map(([file, options, status, tone]) => (
          <span
            key={file}
            className="flex items-center gap-2.5 border-b border-border px-2.5 py-2 last:border-0"
          >
            <span className="grid size-6 shrink-0 place-items-center rounded-md bg-[#ffe8ef] text-[#be123c]">
              <Icon name="file" className="size-3" />
            </span>
            <span className="flex min-w-0 flex-1 flex-col gap-0.5">
              <span className="truncate font-bold text-ink">{file}</span>
              <span className="truncate text-muted">{options}</span>
            </span>
            <Badge tone={tone}>{status}</Badge>
          </span>
        ))}
      </div>
    </DesktopFrame>
  );
}

const INVOICES = [
  ['INV-0118', 'Rahul (Table 4)', '₹160', 'Paid', 'green'],
  ['INV-0117', 'Monthly tiffin · Sneha', '₹2,400', 'Unpaid', 'rose'],
  ['INV-0116', 'Print job #88', '₹62', 'Paid', 'green'],
  ['INV-0115', 'Monthly mess · Aditya', '₹2,800', 'Paid', 'green'],
] as const;

export function InvoicesScreen() {
  return (
    <DesktopFrame
      path="/business/dashboard/invoices"
      active="invoices"
      title="Invoices"
      action="New invoice"
    >
      <div className="grid grid-cols-3 gap-2">
        <Kpi
          label="Paid this month"
          value="₹48,250"
          icon="check"
          tint="bg-primary-50 text-primary-700"
        />
        <Kpi label="Unpaid" value="₹6,900" icon="alert" tint="bg-[#ffe8ef] text-[#be123c]" />
        <Kpi label="Invoices" value="118" icon="receipt" tint="bg-[#e8f0ff] text-[#1d4ed8]" />
      </div>
      <div className={`${card} !p-0`}>
        <span className="grid grid-cols-[1fr_1.6fr_0.8fr_0.7fr] gap-2 border-b border-border px-2.5 py-1.5 font-semibold text-muted">
          <span>Invoice</span>
          <span>For</span>
          <span>Amount</span>
          <span>Status</span>
        </span>
        {INVOICES.map(([id, who, amount, status, tone]) => (
          <span
            key={id}
            className="grid grid-cols-[1fr_1.6fr_0.8fr_0.7fr] items-center gap-2 border-b border-border px-2.5 py-1.5 last:border-0"
          >
            <span className="font-bold text-ink">{id}</span>
            <span className="truncate text-body">{who}</span>
            <span className="font-semibold text-ink">{amount}</span>
            <span>
              <Badge tone={tone}>{status}</Badge>
            </span>
          </span>
        ))}
      </div>
    </DesktopFrame>
  );
}

export function OffersScreen() {
  return (
    <DesktopFrame
      path="/business/dashboard/offers"
      active="offers"
      title="Student offers"
      action="New offer"
    >
      <div className="grid grid-cols-[1.1fr_1fr] gap-2">
        <div className={`${card} flex flex-col gap-2`}>
          {(
            [
              ['Offer', '10% off on every thali'],
              ['Who sees it', 'Students of colleges within 2 km'],
              ['Valid', 'Mon–Fri, till 31 Jan'],
            ] as const
          ).map(([label, value]) => (
            <span key={label} className="flex flex-col gap-1">
              <span className="font-semibold text-muted">{label}</span>
              <span className="rounded-md bg-[#f7faf8] px-2 py-1.5 text-ink ring-1 ring-border">
                {value}
              </span>
            </span>
          ))}
          <span className="rounded-md bg-brand py-1.5 text-center font-semibold text-white">
            Publish offer
          </span>
        </div>
        <div className="flex flex-col gap-2">
          <span className="font-semibold text-muted">What students see</span>
          <div className="overflow-hidden rounded-lg bg-gradient-to-br from-[#ff8a3d] to-[#e2461c] p-3 text-white shadow-md">
            <span className="text-[9px] font-semibold tracking-wide text-white/80 uppercase">
              Student offer
            </span>
            <p className="mt-1 font-display text-[15px] leading-tight font-extrabold">
              10% off on every thali
            </p>
            <p className="mt-1 text-white/85">Annapurna Mess · 350 m</p>
            <span className="mt-2 inline-block rounded-full bg-white px-2 py-0.5 text-[9px] font-bold text-[#c2410c]">
              Show at the counter
            </span>
          </div>
          <div className={`${card} flex items-center justify-between`}>
            <span className="text-muted">Saved by students</span>
            <span className="font-display text-[13px] font-extrabold text-ink">64</span>
          </div>
        </div>
      </div>
    </DesktopFrame>
  );
}

const THREADS = [
  ['Priya S.', 'Is a single room free from March?', '2m'],
  ['Karan M.', 'What does the monthly mess include?', '1h'],
  ['Neha P.', 'Booking for Sunday, 4 people', '3h'],
] as const;

export function EnquiriesScreen() {
  return (
    <DesktopFrame path="/business/dashboard/enquiries" active="enquiries" title="Enquiries">
      <div className="grid grid-cols-[1fr_1.25fr] gap-2">
        <div className={`${card} flex flex-col !p-0`}>
          {THREADS.map(([name, text, time], index) => (
            <span
              key={name}
              className={`flex items-start gap-2 border-b border-border px-2.5 py-2 last:border-0 ${index === 0 ? 'bg-primary-50/60' : ''}`}
            >
              <span className="grid size-6 shrink-0 place-items-center rounded-full bg-primary-100 font-bold text-primary-700">
                {name[0]}
              </span>
              <span className="flex min-w-0 flex-1 flex-col gap-0.5">
                <span className="flex justify-between font-bold text-ink">
                  {name}
                  <span className="font-normal text-muted">{time}</span>
                </span>
                <span className="truncate text-body">{text}</span>
              </span>
            </span>
          ))}
        </div>
        <div className={`${card} flex flex-col gap-2`}>
          <span className="max-w-[85%] rounded-lg rounded-tl-none bg-[#eef3ef] px-2 py-1.5 text-ink">
            Hi, is a single room free from March? I study at the engineering college nearby.
          </span>
          <span className="ml-auto max-w-[85%] rounded-lg rounded-tr-none bg-brand px-2 py-1.5 text-white">
            Yes, two single rooms are free from 1 March. ₹6,500 a month with meals.
          </span>
          <span className="mt-auto flex items-center gap-1.5 rounded-md bg-[#f7faf8] px-2 py-1.5 text-muted ring-1 ring-border">
            Type a reply…
            <Icon name="send" className="ml-auto size-3 text-brand" />
          </span>
        </div>
      </div>
    </DesktopFrame>
  );
}

const WEEK = [38, 52, 47, 61, 58, 74, 88];

export function InsightsScreen() {
  const max = Math.max(...WEEK);
  const points = WEEK.map(
    (value, index) => `${(index / (WEEK.length - 1)) * 100},${40 - (value / max) * 34}`,
  ).join(' ');
  return (
    <DesktopFrame
      path="/business/dashboard/analytics"
      active="analytics"
      title="Analytics · Last 7 days"
    >
      <div className="grid grid-cols-4 gap-2">
        <Kpi label="Page views" value="418" icon="eye" tint="bg-primary-50 text-primary-700" />
        <Kpi label="Calls" value="37" icon="phone" tint="bg-[#e8f0ff] text-[#1d4ed8]" />
        <Kpi label="Directions" value="64" icon="navigation" tint="bg-[#fff1e6] text-[#c2410c]" />
        <Kpi label="Reviews" value="9" icon="star" tint="bg-[#fff4dc] text-[#a15c00]" />
      </div>
      <div className={`${card} flex flex-col gap-2`}>
        <span className="flex items-center justify-between font-bold text-ink">
          Page views
          <Badge tone="green">+24% vs last week</Badge>
        </span>
        <svg viewBox="0 0 100 42" preserveAspectRatio="none" className="h-24 w-full">
          <defs>
            <linearGradient id="insights-fill" x1="0" x2="0" y1="0" y2="1">
              <stop offset="0" stopColor="#178a3e" stopOpacity="0.28" />
              <stop offset="1" stopColor="#178a3e" stopOpacity="0" />
            </linearGradient>
          </defs>
          <polygon points={`0,42 ${points} 100,42`} fill="url(#insights-fill)" />
          <polyline
            points={points}
            fill="none"
            stroke="#178a3e"
            strokeWidth="1.2"
            vectorEffect="non-scaling-stroke"
          />
        </svg>
        <span className="flex justify-between text-muted">
          {['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'].map((day) => (
            <span key={day}>{day}</span>
          ))}
        </span>
      </div>
    </DesktopFrame>
  );
}
