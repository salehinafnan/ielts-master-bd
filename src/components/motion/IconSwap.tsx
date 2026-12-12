import * as React from 'react';
import { cn } from 'cn';

/** Stacks two icons and crossfades between them with scale/rotate/blur. */
export function IconSwap({
  active,
  on,
  off,
  className,
}: {
  active: boolean;
  on: React.ReactNode;
  off: React.ReactNode;
  className?: string;
}) {
  return (
    <span className={cn('icon-swap', className)} aria-hidden="true">
      <span data-active={!active} className="inline-flex">
        {off}
      </span>
      <span data-active={active} className="inline-flex">
        {on}
      </span>
    </span>
  );
}
