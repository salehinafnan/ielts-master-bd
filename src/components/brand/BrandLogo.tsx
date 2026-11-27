import React from 'react';
import { cn } from 'cn';

interface BrandLogoProps {
  variant?: 'compact' | 'default' | 'full';
  className?: string;
}

/**
 * Geometric monochrome brand mark paired with IELTS Master BD wordmark.
 */
export function BrandMark({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 32 32"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      aria-hidden="true"
      className={cn('h-7 w-7 shrink-0', className)}
    >
      <rect
        x="1"
        y="1"
        width="30"
        height="30"
        rx="7"
        className="fill-foreground stroke-border"
        strokeWidth="1"
      />
      {/* Architectural apex mark + band step lines */}
      <path
        d="M16 7L24 23H8L16 7Z"
        className="fill-background"
      />
      <path
        d="M16 13.5L19.4 20.5H12.6L16 13.5Z"
        className="fill-foreground"
      />
      <circle cx="24" cy="8" r="2" fill="#10B981" />
    </svg>
  );
}

/**
 * Reusable IELTS Master BD brand logo across navigation, auth, and footer surfaces.
 */
export function BrandLogo({ variant = 'default', className }: BrandLogoProps) {
  if (variant === 'compact') {
    return (
      <span className={cn('inline-flex items-center', className)}>
        <BrandMark />
      </span>
    );
  }

  return (
    <span className={cn('inline-flex items-center gap-2.5 select-none', className)}>
      <BrandMark />
      <span className="flex flex-col">
        <span className="flex items-center gap-1.5 text-sm font-semibold tracking-tight text-foreground leading-none">
          <span>IELTS Master</span>
          <span className="rounded border border-border bg-muted px-1.5 py-0.5 font-mono text-[10px] font-medium tracking-wider text-muted-foreground">
            BD
          </span>
        </span>
        {variant === 'full' && (
          <span className="mt-1 font-mono text-[10px] tracking-tight text-muted-foreground leading-none">
            CD-IELTS Engine
          </span>
        )}
      </span>
    </span>
  );
}
