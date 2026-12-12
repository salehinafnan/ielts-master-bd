'use client';

import * as React from 'react';
import { cn } from 'cn';
import { prefersReducedMotion } from '@/lib/motion';

/** Crossfades between label states (e.g. Copy → Copied) with a vertical slide. */
export function TextSwap({ children, className }: { children: string; className?: string }) {
  const [items, setItems] = React.useState([{ text: children, id: 0, out: false }]);
  const [prev, setPrev] = React.useState(children);

  if (children !== prev) {
    setPrev(children);
    setItems((cur) => {
      const next = { text: children, id: (cur.at(-1)?.id ?? 0) + 1, out: false };
      // No animationend fires under reduced motion, so swap instantly.
      if (prefersReducedMotion()) return [next];
      return [...cur.filter((it) => !it.out).map((it) => ({ ...it, out: true })), next];
    });
  }

  return (
    <span className={cn('text-swap', className)}>
      {items.map((it) => (
        <span
          key={it.id}
          aria-hidden={it.out || undefined}
          className={it.out ? 'text-swap-out' : it.id === 0 ? undefined : 'text-swap-in'}
          onAnimationEnd={
            it.out ? () => setItems((cur) => cur.filter((x) => x.id !== it.id)) : undefined
          }
        >
          {it.text}
        </span>
      ))}
    </span>
  );
}
