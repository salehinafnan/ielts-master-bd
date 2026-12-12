import * as React from 'react';
import { cn } from 'cn';

/** Circle + stroke-drawn check that pops in on mount. */
export function SuccessCheck({ className, label }: { className?: string; label?: string }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={2}
      strokeLinecap="round"
      strokeLinejoin="round"
      role={label ? 'img' : undefined}
      aria-label={label}
      aria-hidden={label ? undefined : true}
      className={cn('success-check size-4', className)}
    >
      <circle cx="12" cy="12" r="10" strokeOpacity={0.25} />
      <path d="m7.5 12.5 3 3 6-6.5" style={{ '--check-length': 14 } as React.CSSProperties} />
    </svg>
  );
}
