import * as React from 'react';
import { cn } from 'cn';

/** Animated sheen across text for in-progress AI states. */
export function ShimmerText({ children, className }: { children: React.ReactNode; className?: string }) {
  return <span className={cn('shimmer-text', className)}>{children}</span>;
}
