'use client';

import * as React from 'react';
import { cn } from 'cn';
import { prefersReducedMotion } from '@/lib/motion';

/**
 * Subtle pointer-driven 3D tilt with a soft glare. Fine pointers only;
 * inert on touch and under reduced motion. Writes CSS vars, never re-renders.
 */
export function Tilt({
  children,
  max = 4,
  className,
}: {
  children: React.ReactNode;
  max?: number;
  className?: string;
}) {
  const ref = React.useRef<HTMLDivElement>(null);
  const frame = React.useRef(0);

  const reset = () => {
    const el = ref.current;
    if (!el) return;
    cancelAnimationFrame(frame.current);
    el.dataset.tilting = 'false';
    el.style.setProperty('--tilt-x', '0deg');
    el.style.setProperty('--tilt-y', '0deg');
    el.style.setProperty('--glare-opacity', '0');
  };

  const onMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (e.pointerType !== 'mouse' || prefersReducedMotion()) return;
    const el = ref.current;
    if (!el) return;
    const { clientX, clientY } = e;
    cancelAnimationFrame(frame.current);
    frame.current = requestAnimationFrame(() => {
      const r = el.getBoundingClientRect();
      const px = (clientX - r.left) / r.width;
      const py = (clientY - r.top) / r.height;
      el.dataset.tilting = 'true';
      el.style.setProperty('--tilt-x', `${((0.5 - py) * max).toFixed(2)}deg`);
      el.style.setProperty('--tilt-y', `${((px - 0.5) * max).toFixed(2)}deg`);
      el.style.setProperty('--glare-x', `${(px * 100).toFixed(1)}%`);
      el.style.setProperty('--glare-y', `${(py * 100).toFixed(1)}%`);
      el.style.setProperty('--glare-opacity', '1');
    });
  };

  React.useEffect(() => () => cancelAnimationFrame(frame.current), []);

  return (
    <div
      ref={ref}
      onPointerMove={onMove}
      onPointerLeave={reset}
      className={cn('tilt-surface relative', className)}
    >
      {children}
      <div aria-hidden="true" className="tilt-glare" />
    </div>
  );
}
