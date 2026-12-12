'use client';

import { useSyncExternalStore } from 'react';

/** JS mirror of the CSS motion tokens in globals.css. */
export const MOTION = {
  fast: 150,
  base: 220,
  slow: 420,
  easeOut: 'cubic-bezier(0.23, 1, 0.32, 1)',
  easeSpring: 'cubic-bezier(0.34, 1.56, 0.64, 1)',
} as const;

const REDUCED_QUERY = '(prefers-reduced-motion: reduce)';

export function prefersReducedMotion() {
  return typeof window !== 'undefined' && window.matchMedia(REDUCED_QUERY).matches;
}

function subscribeReduced(cb: () => void) {
  const mql = window.matchMedia(REDUCED_QUERY);
  mql.addEventListener('change', cb);
  return () => mql.removeEventListener('change', cb);
}

export function useReducedMotion() {
  return useSyncExternalStore(subscribeReduced, prefersReducedMotion, () => true);
}

/** Horizontal error shake via WAAPI so it can be re-triggered on every failure. */
export function shake(el: Element | null) {
  if (!el || prefersReducedMotion() || !('animate' in el)) return;
  el.animate(
    [
      { transform: 'translate3d(0,0,0)' },
      { transform: 'translate3d(-6px,0,0)' },
      { transform: 'translate3d(5px,0,0)' },
      { transform: 'translate3d(-4px,0,0)' },
      { transform: 'translate3d(3px,0,0)' },
      { transform: 'translate3d(-1px,0,0)' },
      { transform: 'translate3d(0,0,0)' },
    ],
    { duration: 420, easing: MOTION.easeOut }
  );
}
