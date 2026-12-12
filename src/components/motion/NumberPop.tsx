import * as React from 'react';
import { cn } from 'cn';

/**
 * Per-character pop-in for scores and counters. Re-animates when `value` changes.
 * Screen readers get the full value once via sr-only text.
 */
export function NumberPop({
  value,
  delay = 0,
  className,
}: {
  value: string | number;
  delay?: number;
  className?: string;
}) {
  const str = String(value);
  return (
    <span
      key={str}
      className={cn('inline-flex tabular-nums', className)}
      style={{ '--pop-delay': `${delay}ms` } as React.CSSProperties}
    >
      <span className="sr-only">{str}</span>
      {Array.from(str).map((ch, i) => (
        <span
          key={i}
          aria-hidden="true"
          className="number-pop-char"
          style={{ '--i': i } as React.CSSProperties}
        >
          {ch === ' ' ? ' ' : ch}
        </span>
      ))}
    </span>
  );
}
