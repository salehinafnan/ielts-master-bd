'use client';

import React, { useState, useMemo } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import BanglaBlindspotDashboard from '@/components/dashboard/BanglaBlindspotDashboard';
import TargetBandPlanner from '@/components/dashboard/TargetBandPlanner';
import WeaknessAnalytics from '@/components/dashboard/WeaknessAnalytics';
import { Card } from '@/components/ui/card';
import { Badge, type BadgeProps } from '@/components/ui/badge';
import { buttonVariants } from '@/components/ui/button';
import { appToast } from '@/components/ui/toast';
import {
  computeStudentMetrics,
  DEFAULT_TARGET_BAND,
  normalizeTargetBand,
  type RawAttemptRecord,
} from '@/lib/ielts-metrics';
import {
  History,
  BookOpen,
  Headphones,
  PenTool,
  Mic,
  ChevronRight,
  Calendar,
  ArrowRight,
  GraduationCap,
} from 'lucide-react';

const TARGET_BAND_STORAGE_KEY = 'ielts-target-band';

export function DashboardClient({
  userId,
  userName,
  initialAttempts,
  initialDbTargetBand,
}: {
  userId: string;
  userName: string;
  initialAttempts: RawAttemptRecord[];
  initialDbTargetBand: number | null;
}) {
  const router = useRouter();
  const [targetBand, setTargetBand] = useState<number>(() => {
    if (initialDbTargetBand !== null) {
      return normalizeTargetBand(initialDbTargetBand);
    }
    if (typeof window !== 'undefined') {
      try {
        const cached = window.localStorage.getItem(TARGET_BAND_STORAGE_KEY);
        if (cached) return normalizeTargetBand(cached);
      } catch {
        // ignore storage errors
      }
    }
    return DEFAULT_TARGET_BAND;
  });
  const [savingTarget, setSavingTarget] = useState<boolean>(false);

  const metrics = useMemo(
    () => computeStudentMetrics(initialAttempts, targetBand),
    [initialAttempts, targetBand]
  );

  const recentAttempts = useMemo(() => initialAttempts.slice(0, 10), [initialAttempts]);

  const handleTargetBandChange = async (newBand: number) => {
    const normalized = normalizeTargetBand(newBand);
    const previous = targetBand;
    setTargetBand(normalized);

    try {
      window.localStorage.setItem(TARGET_BAND_STORAGE_KEY, String(normalized));
    } catch {
      // ignore storage failure
    }

    if (!userId) return;

    try {
      setSavingTarget(true);
      const { createClient } = await import('@/lib/supabase/client');
      const supabase = createClient();
      const { error } = await supabase
        .from('profiles')
        .update({ target_overall_band: normalized })
        .eq('id', userId);

      if (error) {
        throw error;
      }
    } catch {
      setTargetBand(previous);
      appToast.error('Could not save target band', 'Please check your connection and try again.');
    } finally {
      setSavingTarget(false);
    }
  };

  const getModuleIcon = (moduleType: string) => {
    const mod = (moduleType || '').toLowerCase();
    switch (mod) {
      case 'reading':
        return <BookOpen className="h-3 w-3 text-sky-600 dark:text-sky-400" />;
      case 'listening':
        return <Headphones className="h-3 w-3 text-violet-600 dark:text-violet-400" />;
      case 'writing':
        return <PenTool className="h-3 w-3 text-emerald-600 dark:text-emerald-400" />;
      case 'speaking':
        return <Mic className="h-3 w-3 text-amber-600 dark:text-amber-400" />;
      default:
        return <BookOpen className="h-3 w-3 text-muted-foreground" />;
    }
  };

  const getBandVariant = (band: number): BadgeProps['variant'] => {
    if (band >= targetBand) return 'success';
    if (targetBand - band <= 0.5) return 'warning';
    return 'destructive';
  };

  return (
    <div className="space-y-6 sm:space-y-8">
      {/* Welcome Header */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between border-b border-border pb-6">
        <div>
          <p className="font-mono text-[11px] uppercase tracking-wider text-muted-foreground">
            Performance Overview
          </p>
          <h1 className="mt-1 text-2xl sm:text-3xl font-semibold tracking-[-0.03em] text-foreground">
            Welcome back, {userName}
          </h1>
          <p className="mt-1 text-xs sm:text-sm text-muted-foreground max-w-2xl">
            Complete your 15-minute daily CD-IELTS sprint, monitor Bangla L1 blindspots, and push every module toward your target band.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5 shrink-0">
          <Link
            href="/academy"
            className={buttonVariants({ variant: 'outline', size: 'lg' })}
          >
            <GraduationCap className="h-4 w-4 text-muted-foreground" />
            <span>Master Curriculum</span>
          </Link>
          <Link
            href="/tests"
            className={buttonVariants({ variant: 'default', size: 'lg' })}
          >
            <span>Take a Mock Test</span>
            <ArrowRight className="h-4 w-4" />
          </Link>
        </div>
      </div>

      {/* Row 0: Synchronized Current Standing & Bangla Blindspot Dashboard */}
      <section aria-label="Current Standing and Bangla Blindspot Radar">
        <BanglaBlindspotDashboard metrics={metrics} />
      </section>

      {/* Row 1: Target Band & Score Climb Planner */}
      <section aria-label="Target Band and Score Climb Planner">
        <TargetBandPlanner
          metrics={metrics}
          loading={false}
          savingTarget={savingTarget}
          onTargetBandChange={handleTargetBandChange}
        />
      </section>

      {/* Row 2: Weakness Analytics (Derived from same attempts array) */}
      <section aria-label="Weakness Analytics">
        <WeaknessAnalytics attempts={initialAttempts} loading={false} />
      </section>

      {/* Row 3: Recent Test History */}
      <section aria-label="Recent Test History">
        <Card className="overflow-hidden">
          <div className="flex items-center justify-between border-b border-border px-5 py-4">
            <div className="flex items-center gap-3">
              <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border border-border bg-muted text-foreground">
                <History className="h-4 w-4" />
              </div>
              <div>
                <h2 className="text-sm sm:text-base font-semibold tracking-tight text-foreground">
                  Recent Test History
                </h2>
                <p className="text-xs text-muted-foreground">
                  Your last 10 completed mock test attempts and AI evaluations
                </p>
              </div>
            </div>

            <Link
              href="/tests"
              className="inline-flex items-center gap-1 text-xs font-medium text-muted-foreground hover:text-foreground transition-colors shrink-0"
            >
              <span>All Tests</span>
              <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>

          <div>
            {recentAttempts.length === 0 ? (
              <div className="flex flex-col items-center justify-center px-6 py-12 text-center">
                <div className="flex h-11 w-11 items-center justify-center rounded-full border border-border bg-muted text-muted-foreground">
                  <History className="h-5 w-5" />
                </div>
                <h3 className="mt-3 text-sm font-semibold text-foreground">
                  No tests taken yet
                </h3>
                <p className="mt-1 text-xs text-muted-foreground max-w-sm">
                  Take your first Reading, Listening, Writing, or Speaking mock test to view detailed performance metrics.
                </p>
                <Link
                  href="/tests"
                  className={buttonVariants({
                    variant: 'default',
                    size: 'sm',
                    className: 'mt-4',
                  })}
                >
                  Start a Test
                </Link>
              </div>
            ) : (
              <>
                {/* Mobile Stacked Cards */}
                <div className="divide-y divide-border sm:hidden">
                  {recentAttempts.map((att) => {
                    const bandVal = Number(att.band_score ?? 0);
                    const formattedDate = new Date(att.completed_at).toLocaleDateString('en-US', {
                      month: 'short',
                      day: 'numeric',
                      year: 'numeric',
                    });
                    const resultUrl = `/exam/${att.test_id}/results/${att.id}`;

                    return (
                      <div
                        key={att.id}
                        onClick={() => router.push(resultUrl)}
                        className="p-4 space-y-2.5 active:bg-muted cursor-pointer transition-colors"
                      >
                        <div className="flex items-start justify-between gap-2">
                          <div className="font-medium text-sm text-foreground">
                            {att.test_title}
                          </div>
                          <Badge
                            variant={getBandVariant(bandVal)}
                            className="font-mono tabular-nums shrink-0"
                          >
                            Band {bandVal.toFixed(1)}
                          </Badge>
                        </div>

                        <div className="flex items-center justify-between text-xs text-muted-foreground">
                          <div className="flex items-center gap-2">
                            <Badge variant="outline" className="capitalize">
                              {getModuleIcon(att.module_type)}
                              <span>{att.module_type}</span>
                            </Badge>
                            <span className="font-mono tabular-nums">
                              {att.raw_score !== null ? `${att.raw_score}/40` : 'AI Graded'}
                            </span>
                          </div>
                          <div className="flex items-center gap-1">
                            <span className="font-mono text-[11px]">{formattedDate}</span>
                            <ChevronRight className="h-3.5 w-3.5 text-muted-foreground" />
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>

                {/* Desktop Table */}
                <div className="hidden sm:block overflow-x-auto overscroll-x-contain">
                  <table className="w-full text-left text-sm">
                    <thead>
                      <tr className="border-b border-border bg-surface text-[11px] font-mono uppercase tracking-wider text-muted-foreground">
                        <th className="py-3 pl-5 font-medium">Date</th>
                        <th className="py-3 font-medium">Test Title</th>
                        <th className="py-3 text-center font-medium">Module</th>
                        <th className="py-3 text-center font-medium">Band Score</th>
                        <th className="py-3 text-center font-medium">Raw Score</th>
                        <th className="py-3 pr-5 text-right font-medium">Action</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-border">
                      {recentAttempts.map((att) => {
                        const bandVal = Number(att.band_score ?? 0);
                        const formattedDate = new Date(att.completed_at).toLocaleDateString(
                          'en-US',
                          {
                            month: 'short',
                            day: 'numeric',
                            year: 'numeric',
                          }
                        );

                        const resultUrl = `/exam/${att.test_id}/results/${att.id}`;

                        return (
                          <tr
                            key={att.id}
                            onClick={() => router.push(resultUrl)}
                            className="cursor-pointer hover:bg-surface transition-colors"
                          >
                            <td className="py-3.5 pl-5 whitespace-nowrap font-mono text-xs text-muted-foreground">
                              <div className="flex items-center gap-1.5">
                                <Calendar className="h-3.5 w-3.5 text-muted-foreground/70" />
                                <span>{formattedDate}</span>
                              </div>
                            </td>
                            <td className="py-3.5 font-medium text-foreground">
                              {att.test_title}
                            </td>
                            <td className="py-3.5 text-center">
                              <Badge variant="outline" className="capitalize">
                                {getModuleIcon(att.module_type)}
                                <span>{att.module_type}</span>
                              </Badge>
                            </td>
                            <td className="py-3.5 text-center">
                              <Badge
                                variant={getBandVariant(bandVal)}
                                className="font-mono tabular-nums"
                              >
                                Band {bandVal.toFixed(1)}
                              </Badge>
                            </td>
                            <td className="py-3.5 text-center font-mono tabular-nums text-xs text-muted-foreground">
                              {att.raw_score !== null ? `${att.raw_score} / 40` : 'AI Assessed'}
                            </td>
                            <td className="py-3.5 pr-5 text-right">
                              <Link
                                href={resultUrl}
                                onClick={(e) => e.stopPropagation()}
                                className="inline-flex items-center gap-1 text-xs font-medium text-foreground hover:underline"
                              >
                                Analysis <ChevronRight className="h-3.5 w-3.5 text-muted-foreground" />
                              </Link>
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
              </>
            )}
          </div>
        </Card>
      </section>
    </div>
  );
}
