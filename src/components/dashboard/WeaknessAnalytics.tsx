'use client';

import React, { useMemo } from 'react';
import Link from 'next/link';
import { Card } from '@/components/ui/card';
import { Badge, BadgeProps } from '@/components/ui/badge';
import { buttonVariants } from '@/components/ui/button';
import { computeWeaknessSummary, RawAttemptRecord } from '@/lib/ielts-metrics';
import {
  Lightbulb,
  ArrowRight,
  TrendingDown,
  Loader2,
  HelpCircle,
} from 'lucide-react';

interface WeaknessAnalyticsProps {
  attempts: RawAttemptRecord[];
  loading: boolean;
}

export default function WeaknessAnalytics({
  attempts,
  loading,
}: WeaknessAnalyticsProps) {
  const { hasObjectiveWeaknessData, weaknesses } = useMemo(
    () => computeWeaknessSummary(attempts),
    [attempts]
  );

  if (loading) {
    return (
      <Card className="flex h-44 items-center justify-center p-6">
        <Loader2 className="h-5 w-5 animate-spin text-muted-foreground" />
      </Card>
    );
  }

  return (
    <Card className="overflow-hidden">
      {/* Header */}
      <div className="flex items-center justify-between gap-3 border-b border-border px-5 py-4">
        <div className="flex items-center gap-3">
          <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border border-border bg-muted text-rose-600 dark:text-rose-400">
            <TrendingDown className="h-4 w-4" />
          </div>
          <div>
            <h2 className="text-sm sm:text-base font-semibold tracking-tight text-foreground">
              Target Weakness Analytics
            </h2>
            <p className="text-xs text-muted-foreground">
              Aggregated accuracy from your last 5 Reading &amp; Listening test attempts
            </p>
          </div>
        </div>

        <Link
          href="/tests"
          className="inline-flex items-center gap-1 text-xs font-medium text-muted-foreground hover:text-foreground transition-colors shrink-0"
        >
          <span className="hidden sm:inline">All Practice Tests</span>
          <span className="sm:hidden">Tests</span>
          <ArrowRight className="h-3.5 w-3.5" />
        </Link>
      </div>

      {/* Content */}
      <div className="p-5">
        {!hasObjectiveWeaknessData || weaknesses.length === 0 ? (
          <div className="flex flex-col items-center justify-center rounded-lg border border-dashed border-border p-8 text-center">
            <div className="flex h-10 w-10 items-center justify-center rounded-full border border-border bg-muted text-muted-foreground">
              <HelpCircle className="h-5 w-5" />
            </div>
            <h3 className="mt-3 text-sm font-semibold text-foreground">
              No diagnostic test data available yet
            </h3>
            <p className="mt-1 max-w-md text-xs text-muted-foreground">
              Complete an official Reading or Listening mock test to see your top question-type vulnerabilities and targeted recommendations.
            </p>
            <Link
              href="/tests"
              className={buttonVariants({ variant: 'default', size: 'sm', className: 'mt-4' })}
            >
              <span>Start Practice Test</span>
              <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-4 lg:grid-cols-3">
            {weaknesses.map((item, idx) => {
              const barColor =
                item.accuracy >= 80
                  ? 'bg-emerald-500'
                  : item.accuracy >= 60
                    ? 'bg-amber-500'
                    : 'bg-rose-500';

              const badgeVariant: BadgeProps['variant'] =
                item.accuracy >= 80 ? 'success' : item.accuracy >= 60 ? 'warning' : 'destructive';

              return (
                <div
                  key={item.category}
                  className="flex flex-col justify-between rounded-xl border border-border bg-surface p-4"
                >
                  <div>
                    <div className="flex items-start justify-between gap-2">
                      <div className="flex items-center gap-2 min-w-0">
                        <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded border border-border bg-background font-mono text-[10px] font-medium text-muted-foreground">
                          #{idx + 1}
                        </span>
                        <h4 className="font-medium text-foreground text-sm leading-snug">
                          {item.name}
                        </h4>
                      </div>
                      <Badge variant={badgeVariant} className="font-mono tabular-nums shrink-0">
                        {item.accuracy}%
                      </Badge>
                    </div>

                    <div className="mt-3.5">
                      <div className="flex justify-between font-mono tabular-nums text-[11px] text-muted-foreground mb-1.5">
                        <span>Accuracy</span>
                        <span>
                          {item.correct} / {item.total} correct
                        </span>
                      </div>
                      <div className="h-1.5 w-full overflow-hidden rounded-full bg-muted">
                        <div
                          className={`h-full rounded-full ${barColor}`}
                          style={{ width: `${Math.min(item.accuracy, 100)}%` }}
                        />
                      </div>
                    </div>

                    <div className="mt-3.5 rounded-lg border border-border bg-background p-3">
                      <div className="flex items-start gap-2">
                        <Lightbulb className="h-3.5 w-3.5 shrink-0 text-amber-500 mt-0.5" />
                        <p className="text-xs text-muted-foreground leading-relaxed">
                          {item.tip}
                        </p>
                      </div>
                    </div>
                  </div>

                  <div className="mt-4 pt-3 border-t border-border">
                    <Link
                      href="/tests"
                      className={buttonVariants({
                        variant: 'outline',
                        size: 'sm',
                        className: 'w-full',
                      })}
                    >
                      <span>Practice Now</span>
                      <ArrowRight className="h-3.5 w-3.5" />
                    </Link>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </Card>
  );
}
