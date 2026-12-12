import * as React from 'react';
import { cn } from 'cn';

/** Placeholder block with organic shimmer. `i` staggers the sweep across siblings. */
export function Skeleton({ className, i = 0 }: { className?: string; i?: number }) {
  return (
    <div
      aria-hidden="true"
      className={cn('skeleton', className)}
      style={{ '--i': i } as React.CSSProperties}
    />
  );
}
