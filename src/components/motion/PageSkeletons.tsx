import * as React from 'react';
import { cn } from 'cn';
import { Skeleton } from '@/components/motion/Skeleton';

function SkeletonFrame({ label, children, className }: { label: string; children: React.ReactNode; className?: string }) {
  return (
    <div role="status" aria-live="polite" className={cn('space-y-6 sm:space-y-8', className)}>
      <span className="sr-only">{label}</span>
      {children}
    </div>
  );
}

function HeaderSkeleton() {
  return (
    <div className="flex flex-col gap-4 border-b border-border pb-6 sm:flex-row sm:items-end sm:justify-between">
      <div className="space-y-2.5">
        <Skeleton i={0} className="h-3 w-32" />
        <Skeleton i={1} className="h-8 w-64 sm:w-80" />
        <Skeleton i={2} className="h-3.5 w-72 sm:w-[28rem]" />
      </div>
      <div className="flex gap-2.5">
        <Skeleton i={3} className="h-10 w-36" />
        <Skeleton i={4} className="h-10 w-36" />
      </div>
    </div>
  );
}

function CardSkeleton({ i, className }: { i: number; className?: string }) {
  return (
    <div className={cn('space-y-4 rounded-xl border border-border bg-card p-5', className)}>
      <div className="flex items-center gap-3">
        <Skeleton i={i} className="size-9 rounded-lg" />
        <div className="flex-1 space-y-2">
          <Skeleton i={i + 1} className="h-3.5 w-1/2" />
          <Skeleton i={i + 2} className="h-3 w-3/4" />
        </div>
      </div>
      <Skeleton i={i + 3} className="h-16 w-full" />
    </div>
  );
}

export function DashboardSkeleton() {
  return (
    <SkeletonFrame label="Loading your dashboard…">
      <HeaderSkeleton />
      <div className="grid grid-cols-1 gap-4 sm:gap-5 lg:grid-cols-3">
        <CardSkeleton i={2} />
        <CardSkeleton i={4} className="lg:col-span-2" />
      </div>
      <CardSkeleton i={6} />
      <div className="rounded-xl border border-border bg-card">
        {[0, 1, 2, 3].map((r) => (
          <div key={r} className="flex items-center gap-4 border-b border-border px-5 py-4 last:border-0">
            <Skeleton i={r} className="h-3 w-20" />
            <Skeleton i={r + 1} className="h-3.5 flex-1" />
            <Skeleton i={r + 2} className="h-5 w-16 rounded-full" />
          </div>
        ))}
      </div>
    </SkeletonFrame>
  );
}

export function CatalogSkeleton({ label = 'Loading…' }: { label?: string }) {
  return (
    <SkeletonFrame label={label}>
      <HeaderSkeleton />
      <Skeleton i={1} className="h-9 w-80 max-w-full rounded-lg" />
      <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-3">
        {[0, 1, 2, 3, 4, 5].map((c) => (
          <CardSkeleton key={c} i={c} />
        ))}
      </div>
    </SkeletonFrame>
  );
}

export function FormSkeleton({ label = 'Loading…' }: { label?: string }) {
  return (
    <SkeletonFrame label={label}>
      <HeaderSkeleton />
      <div className="grid grid-cols-1 gap-5 lg:grid-cols-3">
        <CardSkeleton i={0} />
        <div className="space-y-4 rounded-xl border border-border bg-card p-5 lg:col-span-2">
          {[0, 1, 2].map((f) => (
            <div key={f} className="space-y-2">
              <Skeleton i={f} className="h-3 w-24" />
              <Skeleton i={f + 1} className="h-10 w-full rounded-lg" />
            </div>
          ))}
          <Skeleton i={4} className="h-9 w-32 rounded-lg" />
        </div>
      </div>
    </SkeletonFrame>
  );
}
