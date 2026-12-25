/**
 * CampusPin's students: original cartoons drawn in SVG, shaded with gradients so they read as soft
 * 3D figures. Each one is configurable (hoodie colour, skin tone, hair, what the right hand does),
 * so the hero can show a varied group. The wave, blink and bob are CSS (globals.css,
 * `.cp-student*`) and stop when the visitor asks for reduced motion. Decorative only.
 */

const HOODIES = {
  green: ['#3ccf6e', '#1a9a47', '#0f6e33', '#168a40'],
  blue: ['#6aa8ff', '#2f6fe0', '#1d4fae', '#2a63cc'],
  violet: ['#b69cff', '#7444e0', '#5230b0', '#6a3cd4'],
  orange: ['#ffb36b', '#f2771f', '#c25510', '#e06a18'],
} as const;

const SKINS = {
  light: ['#ffe0c4', '#f3bf98', '#dca07a', '#eaae86'],
  wheat: ['#ffd9b8', '#f0b38a', '#d9926a', '#e3a376'],
  brown: ['#e8b48c', '#c98a5e', '#a96c43', '#b87a4f'],
} as const;

export type StudentLook = {
  hoodie?: keyof typeof HOODIES;
  skin?: keyof typeof SKINS;
  hair?: 'short' | 'long' | 'curly';
  /** What the right hand does. */
  pose?: 'wave' | 'phone' | 'down';
  /** Shows the books under the left arm. */
  books?: boolean;
};

export function StudentCharacter({
  id = 'cp',
  hoodie = 'green',
  skin = 'wheat',
  hair = 'short',
  pose = 'wave',
  books = true,
  className = '',
}: StudentLook & {
  /** Unique per drawing on a page: the gradients are referenced by id. */
  id?: string;
  className?: string;
}) {
  const [h1, h2, h3, sleeve] = HOODIES[hoodie];
  const [s1, s2, s3, sDeep] = SKINS[skin];
  const url = (name: string) => `url(#${id}-${name})`;

  return (
    <svg
      viewBox="0 0 240 280"
      aria-hidden="true"
      className={`cp-student overflow-visible ${className}`}
    >
      <defs>
        <radialGradient id={`${id}-skin`} cx="42%" cy="38%" r="70%">
          <stop offset="0%" stopColor={s1} />
          <stop offset="70%" stopColor={s2} />
          <stop offset="100%" stopColor={s3} />
        </radialGradient>
        <linearGradient id={`${id}-hoodie`} x1="0" y1="0" x2="0.4" y2="1">
          <stop offset="0%" stopColor={h1} />
          <stop offset="55%" stopColor={h2} />
          <stop offset="100%" stopColor={h3} />
        </linearGradient>
        <linearGradient id={`${id}-hair`} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#3b2a22" />
          <stop offset="100%" stopColor="#140d0a" />
        </linearGradient>
        <linearGradient id={`${id}-book`} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#7cb8ff" />
          <stop offset="100%" stopColor="#2563eb" />
        </linearGradient>
        <linearGradient id={`${id}-book-2`} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#ffc078" />
          <stop offset="100%" stopColor="#f2681a" />
        </linearGradient>
      </defs>

      <ellipse
        cx="120"
        cy="272"
        rx="78"
        ry="8"
        fill="rgb(8 52 29 / 0.18)"
        className="cp-student-shadow"
      />

      <g className="cp-student-body">
        {/* Long hair falls behind the shoulders */}
        {hair === 'long' && (
          <path
            d="M56 104c-4-50 28-78 64-78s68 28 64 78c2 36-4 66-14 86H70c-10-20-16-50-14-86Z"
            fill={url('hair')}
          />
        )}

        {/* Hoodie */}
        <path d="M38 280c0-58 26-96 82-98 56 2 82 40 82 98Z" fill={url('hoodie')} />
        <path d="M84 186c10 14 22 20 36 20s26-6 36-20c-10-6-22-8-36-8s-26 2-36 8Z" fill={h3} />
        <path
          d="M108 204v26M132 204v26"
          stroke="rgb(255 255 255 / 0.85)"
          strokeWidth="3"
          strokeLinecap="round"
        />
        <circle cx="108" cy="232" r="3" fill="#ffffff" />
        <circle cx="132" cy="232" r="3" fill="#ffffff" />
        {/* The pin on the chest */}
        <path
          d="M150 222c-6 0-10.5 4.5-10.5 10.2 0 7.3 10.5 16.8 10.5 16.8s10.5-9.5 10.5-16.8C160.5 226.5 156 222 150 222Z"
          fill="#ffffff"
        />
        <circle cx="150" cy="232" r="4" fill={h2} />

        {/* Neck */}
        <rect x="106" y="160" width="28" height="26" rx="12" fill={sDeep} />

        {/* Left arm, with or without books */}
        <path d="M60 214c-14 18-16 40-8 54 10 4 22 0 28-8l6-40Z" fill={sleeve} />
        {books && (
          <g transform="rotate(-12 70 236)">
            <rect x="44" y="214" width="58" height="16" rx="4" fill={url('book-2')} />
            <rect x="40" y="228" width="62" height="18" rx="4" fill={url('book')} />
            <rect x="46" y="232" width="50" height="3" rx="1.5" fill="rgb(255 255 255 / 0.55)" />
          </g>
        )}
        <circle cx="84" cy="246" r="11" fill={url('skin')} />

        {/* Right arm */}
        {pose === 'wave' && (
          <g className="cp-student-wave">
            <path d="M168 200c14-10 24-30 28-54l18 4c-2 30-14 56-34 68Z" fill={sleeve} />
            <path d="M196 146l18 4" stroke={h3} strokeWidth="6" strokeLinecap="round" />
            <ellipse cx="206" cy="132" rx="15" ry="16" fill={url('skin')} />
            {(
              [
                [193, 108, 18, -14, 196, 117],
                [201, 104, 20, -4, 204, 114],
                [209, 105, 19, 6, 212, 114],
                [216, 110, 16, 16, 219, 118],
              ] as const
            ).map(([x, y, height, angle, cx, cy]) => (
              <rect
                key={x}
                x={x}
                y={y}
                width="7"
                height={height}
                rx="3.5"
                fill={s2}
                transform={`rotate(${angle} ${cx} ${cy})`}
              />
            ))}
          </g>
        )}
        {pose === 'phone' && (
          <g>
            <path d="M176 210c10 10 12 26 4 38-10 6-28 6-38 0l6-14c8 2 14 0 18-6Z" fill={sleeve} />
            <rect
              x="138"
              y="200"
              width="30"
              height="46"
              rx="6"
              fill="#0a1710"
              transform="rotate(-10 153 223)"
            />
            <rect
              x="141"
              y="204"
              width="24"
              height="36"
              rx="4"
              fill="#7ee2a2"
              transform="rotate(-10 153 223)"
            />
            <circle cx="158" cy="240" r="11" fill={url('skin')} />
          </g>
        )}
        {pose === 'down' && (
          <path d="M180 214c14 18 16 40 8 54-10 4-22 0-28-8l-6-40Z" fill={sleeve} />
        )}

        {/* Head */}
        <circle cx="62" cy="112" r="12" fill={sDeep} />
        <circle cx="178" cy="112" r="12" fill={sDeep} />
        <circle cx="120" cy="104" r="60" fill={url('skin')} />

        {/* Hair */}
        {hair === 'short' && (
          <path
            d="M60 102c-6-46 26-72 62-72 40 0 66 26 60 70-10-18-24-28-44-32 4 8 4 14 0 18-14-14-36-20-58-14 4 8 2 16-6 22-6 4-10 8-14 8Z"
            fill={url('hair')}
          />
        )}
        {hair === 'long' && (
          <path
            d="M58 112c-8-52 24-82 62-82 40 0 70 28 62 82-6-26-20-44-40-52-10 12-34 20-58 18-10 8-20 20-26 34Z"
            fill={url('hair')}
          />
        )}
        {hair === 'curly' && (
          <g fill={url('hair')}>
            {(
              [
                [72, 78, 18],
                [90, 56, 20],
                [116, 46, 22],
                [144, 54, 20],
                [164, 76, 18],
                [170, 98, 13],
                [64, 100, 13],
                [104, 66, 16],
                [132, 66, 16],
              ] as const
            ).map(([cx, cy, r]) => (
              <circle key={`${cx}-${cy}`} cx={cx} cy={cy} r={r} />
            ))}
          </g>
        )}
        <path
          d="M96 44c14-8 34-8 48 0"
          stroke="rgb(255 255 255 / 0.18)"
          strokeWidth="5"
          strokeLinecap="round"
          fill="none"
        />

        {/* Brows */}
        <path
          d="M86 94c6-5 14-6 20-2M134 92c6-4 14-3 20 2"
          stroke="#2b1d16"
          strokeWidth="4"
          strokeLinecap="round"
          fill="none"
        />
        {/* Eyes */}
        <g className="cp-student-eyes">
          <ellipse cx="97" cy="112" rx="8" ry="10" fill="#22150f" />
          <ellipse cx="143" cy="112" rx="8" ry="10" fill="#22150f" />
          <circle cx="100" cy="108" r="3" fill="#ffffff" />
          <circle cx="146" cy="108" r="3" fill="#ffffff" />
        </g>
        {/* Cheeks */}
        <ellipse cx="82" cy="130" rx="9" ry="6" fill="#f27c7c" opacity="0.35" />
        <ellipse cx="158" cy="130" rx="9" ry="6" fill="#f27c7c" opacity="0.35" />
        {/* Smile */}
        <path d="M102 132c8 14 28 14 36 0Z" fill="#8a2f2f" />
        <path d="M108 138c6 5 18 5 24 0-4-3-8-4-12-4s-8 1-12 4Z" fill="#f07a7a" />
        <path d="M103 132h34" stroke="#ffffff" strokeWidth="3" strokeLinecap="round" />
      </g>
    </svg>
  );
}
