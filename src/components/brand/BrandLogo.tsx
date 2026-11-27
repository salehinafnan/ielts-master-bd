import React from 'react';
import { cn } from 'cn';

interface BrandLogoProps {
  variant?: 'compact' | 'default' | 'full';
  className?: string;
}

/**
 * Geometric monochrome open-folio brand mark with emerald Band crest.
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
      {/* Left & right open examination folio wings (split-screen book motif) */}
      <path d="M7 10.6L14.4 13.4V24.2L7 21.4V10.6Z" className="fill-background" />
      <path d="M25 10.6L17.6 13.4V24.2L25 21.4V10.6Z" className="fill-background" />
      {/* Precision Band crest dot */}
      <circle cx="16" cy="8.9" r="2.35" fill="#10B981" />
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
