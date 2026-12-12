'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import { shake } from '@/lib/motion';

/**
 * Returns a ref that shakes whenever `trigger` changes to a truthy value.
 * Pass a counter alongside the message so identical repeat errors still shake.
 */
export function useShakeOnError<T extends HTMLElement = HTMLDivElement>(
  trigger: unknown,
  nonce?: number
) {
  const ref = useRef<T>(null);
  useEffect(() => {
    if (trigger) shake(ref.current);
  }, [trigger, nonce]);
  return ref;
}

/**
 * Drop-in replacement for `useState<string | null>` that also returns a ref
 * which shakes on every error set — including the same message twice in a row.
 */
export function useShakingError(initial: string | null = null) {
  const [error, setErrorState] = useState<string | null>(initial);
  const [tick, setTick] = useState(0);
  const setError = useCallback((next: string | null) => {
    setErrorState(next);
    if (next) setTick((t) => t + 1);
  }, []);
  const ref = useShakeOnError<HTMLDivElement>(error, tick);
  return [error, setError, ref] as const;
}
