import type { CSSProperties } from 'react';
import styles from './site-closed.module.css';

const delay = (seconds: number) => ({ '--delay': `${seconds}s` }) as CSSProperties;

/** The CampusPin mark: a graduation cap on a "C" that holds a map pin. */
export function Emblem({ className = '' }: { className?: string }) {
  return (
    <svg viewBox="0 0 200 200" className={className} aria-hidden="true">
      {/* The "C": dark, its lower right swept in lime. */}
      <path
        d="M95.12 170.79 A56 56 0 1 1 145.87 82.88"
        fill="none"
        stroke="#111214"
        strokeWidth="24"
        strokeLinecap="round"
        pathLength={1}
        className={styles.draw}
      />
      <path
        d="M150.75 138.67 A56 56 0 0 1 95.12 170.79"
        fill="none"
        stroke="#7cc242"
        strokeWidth="24"
        strokeLinecap="round"
        pathLength={1}
        className={styles.draw}
      />
      {/* The pin. */}
      <g className={styles.pinDrop}>
        <path
          d="M100 152 C 89 135, 77 123, 77 107 A 23 23 0 1 1 123 107 C 123 123 111 135 100 152 Z"
          fill="#7cc242"
        />
        <circle cx="100" cy="106" r="9" fill="#ffffff" />
      </g>
      {/* The cap and its tassel. */}
      <path d="M68 58 L68 76 Q100 92 132 76 L132 58 Q100 72 68 58 Z" fill="#111214" />
      <path d="M100 28 L164 50 L100 72 L36 50 Z" fill="#111214" />
      <g className={styles.tassel}>
        <line x1="160" y1="50" x2="160" y2="82" stroke="#111214" strokeWidth="3" />
        <path d="M155 80 h10 l2 16 h-14 Z" fill="#111214" />
      </g>
      {/* Sparks. */}
      <g stroke="#7cc242" strokeWidth="6" strokeLinecap="round">
        <line x1="176" y1="22" x2="168" y2="36" className={styles.spark} />
        <line x1="192" y1="44" x2="178" y2="50" className={styles.spark} style={delay(0.2)} />
        <line x1="190" y1="70" x2="176" y2="66" className={styles.spark} style={delay(0.4)} />
      </g>
    </svg>
  );
}

const SKETCH = {
  fill: 'none',
  stroke: '#8e8e93',
  strokeWidth: 1.6,
  strokeLinecap: 'round',
  strokeLinejoin: 'round',
} as const;

/** Pencil doodles: a graduation cap, an open book and a map pin. */
export function Doodles() {
  return (
    <div className="pointer-events-none absolute inset-0 z-[1]" aria-hidden="true">
      <svg
        viewBox="0 0 120 80"
        className={`${styles.float} absolute top-[6%] right-[5%] w-24 opacity-70 sm:w-40`}
        {...SKETCH}
      >
        <path d="M60 8 L112 26 L60 44 L8 26 Z" pathLength={1} className={styles.drawSlow} />
        <path d="M32 35 V54 Q60 70 88 54 V35" pathLength={1} className={styles.drawSlow} />
        <path d="M108 28 V56 M104 56 h8 l2 14 h-12 Z" pathLength={1} className={styles.drawSlow} />
      </svg>
      <svg
        viewBox="0 0 120 80"
        className={`${styles.float} absolute top-[30%] right-[3%] hidden w-32 opacity-60 sm:block`}
        style={delay(1.4)}
        {...SKETCH}
      >
        <path
          d="M60 18 Q36 8 10 14 V66 Q36 60 60 70 Q84 60 110 66 V14 Q84 8 60 18 Z"
          pathLength={1}
          className={styles.drawSlow}
        />
        <path
          d="M60 18 V70 M20 26 Q36 22 50 28 M20 38 Q36 34 50 40 M70 28 Q84 22 100 26 M70 40 Q84 34 100 38"
          pathLength={1}
          className={styles.drawSlow}
        />
      </svg>
      <svg
        viewBox="0 0 60 80"
        className={`${styles.float} absolute top-[52%] right-[8%] hidden w-14 opacity-60 sm:block`}
        style={delay(2.6)}
        {...SKETCH}
      >
        <path
          d="M30 74 C 18 56, 8 44, 8 30 A 22 22 0 1 1 52 30 C 52 44 42 56 30 74 Z"
          pathLength={1}
          className={styles.drawSlow}
        />
        <circle cx="30" cy="30" r="8" pathLength={1} className={styles.drawSlow} />
      </svg>
      <svg
        viewBox="0 0 80 80"
        className={`${styles.float} absolute top-[12%] left-[22%] hidden w-16 opacity-40 lg:block`}
        style={delay(0.8)}
        {...SKETCH}
      >
        <path
          d="M14 66 L62 18 M54 14 L66 26 M10 70 l6 -2 l-4 -4 Z"
          pathLength={1}
          className={styles.drawSlow}
        />
      </svg>
    </div>
  );
}

/** Two gears for the maintenance page. */
export function Gears({ className = '' }: { className?: string }) {
  const gear = (cx: number, cy: number, r: number, teeth: number) => {
    const points: string[] = [];
    for (let i = 0; i < teeth * 2; i += 1) {
      const angle = (Math.PI * i) / teeth;
      const radius = i % 2 === 0 ? r : r * 0.8;
      points.push(
        `${(cx + radius * Math.cos(angle)).toFixed(1)},${(cy + radius * Math.sin(angle)).toFixed(1)}`,
      );
    }
    return points.join(' ');
  };
  return (
    <svg viewBox="0 0 140 100" className={className} aria-hidden="true">
      <g className={styles.spin}>
        <polygon points={gear(50, 52, 38, 10)} fill="#111214" />
        <circle cx="50" cy="52" r="12" fill="#f1f0ec" />
      </g>
      <g className={styles.spin} style={{ animationDirection: 'reverse', animationDuration: '6s' }}>
        <polygon points={gear(106, 34, 24, 8)} fill="#7cc242" />
        <circle cx="106" cy="34" r="7" fill="#f1f0ec" />
      </g>
    </svg>
  );
}

/** A pencil sketch of a campus: two wings, a centre block with a clock, trees at the ends. */
export function CampusSketch({ className = '' }: { className?: string }) {
  const windows: Array<[number, number]> = [];
  for (const [x0, cols] of [
    [60, 5],
    [520, 5],
  ] as const) {
    for (let row = 0; row < 3; row += 1) {
      for (let col = 0; col < cols; col += 1) windows.push([x0 + col * 26, 128 + row * 26]);
    }
  }
  for (let row = 0; row < 2; row += 1) {
    for (let col = 0; col < 4; col += 1) windows.push([308 + col * 26, 136 + row * 30]);
  }
  return (
    <svg viewBox="0 0 720 230" className={className} aria-hidden="true" {...SKETCH}>
      {/* Ground. */}
      <path d="M0 222 H720" pathLength={1} className={styles.drawSlow} />
      {/* Wings. */}
      <path
        d="M44 222 V110 H196 V222 M504 222 V110 H676 V222"
        pathLength={1}
        className={styles.drawSlow}
      />
      <path d="M38 110 H202 M498 110 H682" pathLength={1} className={styles.drawSlow} />
      <path d="M196 222 V122 H292 M428 122 H504 V222" pathLength={1} className={styles.drawSlow} />
      {/* Centre block, pediment and clock. */}
      <path d="M292 222 V96 H428 V222" pathLength={1} className={styles.drawSlow} />
      <path d="M282 96 L360 50 L438 96 Z" pathLength={1} className={styles.drawSlow} />
      <circle cx="360" cy="76" r="12" pathLength={1} className={styles.drawSlow} />
      <path d="M360 70 V76 L365 79" pathLength={1} className={styles.drawSlow} />
      <path d="M340 222 V190 Q360 176 380 190 V222" pathLength={1} className={styles.drawSlow} />
      {windows.map(([x, y]) => (
        <rect
          key={`${x}-${y}`}
          x={x}
          y={y}
          width="16"
          height="16"
          pathLength={1}
          className={styles.drawSlow}
        />
      ))}
      {/* Trees. */}
      <path
        d="M14 222 V176 M14 182 C -6 176, -2 146, 14 148 C 10 128, 40 128, 36 148 C 52 148, 52 178, 30 180 Z"
        pathLength={1}
        className={styles.drawSlow}
      />
      <path
        d="M700 222 V170 M700 176 C 676 170, 680 136, 698 140 C 694 116, 730 118, 724 140 C 744 142, 742 174, 716 176 Z"
        pathLength={1}
        className={styles.drawSlow}
      />
    </svg>
  );
}

/** The black brush stroke behind "Launching Soon". */
export function BrushStroke({ className = '' }: { className?: string }) {
  return (
    <svg viewBox="0 0 600 140" preserveAspectRatio="none" className={className} aria-hidden="true">
      <path
        d="M10 40 C 70 20, 170 32, 262 20 S 470 12, 590 26 L 596 50 C 560 62, 592 82, 582 100 C 470 112, 330 118, 200 124 S 60 132, 14 120 C 30 102, 2 82, 12 64 Z"
        fill="#111214"
      />
      <g fill="none" stroke="#2a2b2f" strokeWidth="3" strokeLinecap="round" opacity="0.8">
        <path d="M40 58 C 180 48, 380 44, 560 52" />
        <path d="M30 86 C 200 80, 400 76, 570 82" />
        <path d="M60 106 C 220 102, 380 98, 540 102" />
      </g>
      {/* Dry-brush flecks at the ends. */}
      <g fill="#111214">
        <path d="M2 70 l10 -3 l-2 8 Z" />
        <path d="M594 96 l6 4 l-8 3 Z" />
        <circle cx="586" cy="18" r="3" />
        <circle cx="18" cy="130" r="2.5" />
      </g>
    </svg>
  );
}
