'use client';

import { useRef, type ReactNode } from 'react';

/**
 * Leans its content towards the mouse in 3D (up to `max` degrees) and settles back when the mouse
 * leaves. Mouse only; touch and reduced motion see it still.
 */
export function Tilt({
  children,
  max = 6,
  className = '',
}: {
  children: ReactNode;
  max?: number;
  className?: string;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const frame = useRef(0);

  const set = (x: number, y: number) => {
    const element = ref.current;
    if (!element) return;
    cancelAnimationFrame(frame.current);
    frame.current = requestAnimationFrame(() => {
      element.style.transform = `perspective(1100px) rotateX(${(-y * max).toFixed(2)}deg) rotateY(${(x * max).toFixed(2)}deg)`;
    });
  };

  return (
    <div
      ref={ref}
      onPointerMove={(event) => {
        if (event.pointerType !== 'mouse') return;
        if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
        const box = event.currentTarget.getBoundingClientRect();
        // -0.5 .. 0.5 across the box.
        set(
          (event.clientX - box.left) / box.width - 0.5,
          (event.clientY - box.top) / box.height - 0.5,
        );
      }}
      onPointerLeave={() => set(0, 0)}
      className={`transition-transform duration-300 ease-out [transform-style:preserve-3d] ${className}`}
    >
      {children}
    </div>
  );
}
