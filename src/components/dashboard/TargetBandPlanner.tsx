'use client';

import React from 'react';
import Link from 'next/link';
import { Card } from '@/components/ui/card';
import { Badge, BadgeProps } from '@/components/ui/badge';
import { buttonVariants } from '@/components/ui/button';
import {
  StudentPerformanceMetrics,
  TARGET_BAND_PRESETS,
  ModulePerformance,
} from '@/lib/ielts-metrics';
import {
  Target,
  CheckCircle2,
  AlertCircle,
  Loader2,
  TrendingUp,
  ArrowRight,
  Award,
} from 'lucide-react';

interface TargetBandPlannerProps {
  metrics: StudentPerformanceMetrics;
  loading: boolean;
  savingTarget: boolean;
  onTargetBandChange: (band: number) => void;
}

function getModuleStatusVariant(
  band: number | null,
  status: ModulePerformance['status']
): BadgeProps['variant'] {
  if (band === null || status === 'untested') return 'secondary';
  if (status === 'on_target') return 'success';
  if (status === 'close') return 'warning';
  return 'destructive';
}

export default function TargetBandPlanner({
  metrics,
  loading,
  savingTarget,
  onTargetBandChange,
}: TargetBandPlannerProps) {
  if (loading) {
    return (
      <Card className="flex h-44 items-center justify-center p-6">
        <Loader2 className="h-5 w-5 animate-spin text-muted-foreground" />
      </Card>
    );
  }

  const {
    targetBand,
    targetCefr,
    currentOverallBand,
    currentCefr,
    assessedModuleCount,
    isOfficialFourSkill,
    totalAssessedPoints,
    minSumForTarget,
    pointsNeededForTarget,
    nextMilestoneBand,
    pointsNeededForNextMilestone,
    modules,
    weakestModule,
    belowTargetModuleCount,
  } = metrics;

  const missingModules = modules.filter((m) => m.averageBand === null).map((m) => m.label);
  const laggingAssessedModules = modules.filter(
    (m) => m.averageBand !== null && (m.gapToTarget ?? 0) > 0
  );

  const overallBandVariant: BadgeProps['variant'] =
    currentOverallBand === null
      ? 'secondary'
      : currentOverallBand >= targetBand
        ? 'success'
        : targetBand - currentOverallBand <= 0.5
          ? 'warning'
          : 'destructive';

  return (
    <Card className="overflow-hidden">
      {/* Header & Interactive Target Band Selector */}
      <div className="flex flex-col gap-4 border-b border-border px-5 py-4 lg:flex-row lg:items-center lg:justify-between">
        <div className="flex items-center gap-3">
          <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border border-border bg-muted text-foreground">
            <Target className="h-4 w-4" />
          </div>
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <h2 className="text-sm sm:text-base font-semibold tracking-tight text-foreground">
                Target Band &amp; Score Climb Planner
              </h2>
              <Badge variant="outline" className="font-mono text-[10px]">
                CEFR {targetCefr.code} &middot; {targetCefr.label}
              </Badge>
            </div>
            <p className="text-xs text-muted-foreground mt-0.5">
              Track your rolling 3-test average per module, official rounding math, and next +0.5 milestone
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2 shrink-0">
          <span className="text-xs font-medium text-muted-foreground">
            Target Band
          </span>
          <div
            role="group"
            aria-label="Select target IELTS band"
            className="inline-flex items-center rounded-lg border border-border bg-surface p-0.5"
          >
            {TARGET_BAND_PRESETS.map((preset) => {
              const active = targetBand === preset;
              return (
                <button
                  key={preset}
                  type="button"
                  disabled={savingTarget}
                  onClick={() => onTargetBandChange(preset)}
                  className={`rounded-md px-2.5 py-1 font-mono text-xs tabular-nums transition-colors cursor-pointer ${
                    active
                      ? 'bg-primary text-primary-foreground font-semibold'
                      : 'text-muted-foreground hover:text-foreground hover:bg-muted/60'
                  }`}
                >
                  {preset.toFixed(1)}
                </button>
              );
            })}
          </div>
        </div>
      </div>

      {/* Verdict & Next +0.5 Rounding Math Banner */}
      <div className="px-5 pt-4">
        {assessedModuleCount === 0 ? (
          <div className="flex flex-col gap-3 rounded-lg border border-border bg-surface px-4 py-3 sm:flex-row sm:items-center sm:justify-between">
            <div className="flex items-start gap-2.5 text-xs sm:text-sm text-muted-foreground">
              <TrendingUp className="mt-0.5 h-4 w-4 shrink-0 text-foreground" />
              <span>
                Complete your first Reading, Listening, Writing, or Speaking mock test to unlock your live climb roadmap toward{' '}
                <strong className="font-semibold text-foreground">
                  Band {targetBand.toFixed(1)}
                </strong>
                .
              </span>
            </div>
            <Link
              href="/tests"
              className={buttonVariants({ variant: 'default', size: 'sm', className: 'shrink-0 w-fit' })}
            >
              <span>Start Mock Test</span>
              <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>
        ) : !isOfficialFourSkill ? (
          <div className="flex flex-col gap-3 rounded-lg border border-amber-500/20 bg-amber-500/10 px-4 py-3 text-amber-800 dark:text-amber-300 sm:flex-row sm:items-center sm:justify-between">
            <div className="flex items-start gap-2.5 text-xs sm:text-sm">
              <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
              <span>
                <strong>Provisional Overall: Band {currentOverallBand?.toFixed(1)}</strong> ({assessedModuleCount}/4 modules assessed). Complete{' '}
                <strong className="text-foreground">{missingModules.join(', ')}</strong> for an official 4-skill IELTS average toward Band {targetBand.toFixed(1)}.
              </span>
            </div>
            <Link
              href="/tests"
              className={buttonVariants({ variant: 'outline', size: 'sm', className: 'shrink-0 w-fit' })}
            >
              <span>Assess Next Skill</span>
              <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>
        ) : currentOverallBand !== null && currentOverallBand >= 9.0 ? (
          <div className="flex items-center gap-2.5 rounded-lg border border-emerald-500/20 bg-emerald-500/10 px-4 py-3 text-emerald-700 dark:text-emerald-400">
            <Award className="h-4 w-4 shrink-0" />
            <div className="text-xs sm:text-sm font-medium">
              Peak IELTS <strong className="font-semibold text-foreground">Band 9.0</strong> reached (4-skill sum{' '}
              <span className="font-mono tabular-nums">{totalAssessedPoints?.toFixed(1)}/36.0</span> &middot; CEFR C2 Mastery). Keep your speed and consistency sharp.
            </div>
          </div>
        ) : currentOverallBand !== null && currentOverallBand >= targetBand ? (
          <div className="flex flex-col gap-3 rounded-lg border border-emerald-500/20 bg-emerald-500/10 px-4 py-3 text-emerald-800 dark:text-emerald-300 sm:flex-row sm:items-center sm:justify-between">
            <div className="flex items-start gap-2.5 text-xs sm:text-sm">
              <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0" />
              <div>
                <span>
                  Goal cleared! Current official 4-skill average is{' '}
                  <strong className="font-semibold text-foreground">
                    Band {currentOverallBand.toFixed(1)}
                  </strong>{' '}
                  (<span className="font-mono tabular-nums">{totalAssessedPoints?.toFixed(1)}/36.0</span> pts &middot; CEFR {currentCefr?.code}).
                </span>
                {laggingAssessedModules.length > 0 && (
                  <span className="block text-xs mt-0.5 opacity-90">
                    {belowTargetModuleCount} {belowTargetModuleCount === 1 ? 'skill is' : 'skills are'} still below {targetBand.toFixed(1)}:{' '}
                    {laggingAssessedModules.map((m) => `${m.label} (${m.averageBand?.toFixed(1)})`).join(', ')}.
                  </span>
                )}
              </div>
            </div>
            {nextMilestoneBand !== null && pointsNeededForNextMilestone !== null && (
              <button
                type="button"
                disabled={savingTarget}
                onClick={() => onTargetBandChange(nextMilestoneBand)}
                className={buttonVariants({ variant: 'default', size: 'sm', className: 'shrink-0 w-fit cursor-pointer' })}
              >
                <span>
                  Push Goal to {nextMilestoneBand.toFixed(1)} (+{pointsNeededForNextMilestone.toFixed(1)} pts)
                </span>
                <ArrowRight className="h-3.5 w-3.5" />
              </button>
            )}
          </div>
        ) : (
          <div className="flex flex-col gap-3 rounded-lg border border-amber-500/20 bg-amber-500/10 px-4 py-3 text-amber-800 dark:text-amber-300 sm:flex-row sm:items-center sm:justify-between">
            <div className="flex items-start gap-2.5 text-xs sm:text-sm">
              <TrendingUp className="mt-0.5 h-4 w-4 shrink-0" />
              <div>
                <span>
                  Current sum:{' '}
                  <strong className="font-mono tabular-nums text-foreground">
                    {totalAssessedPoints?.toFixed(1)} / 36.0
                  </strong>{' '}
                  (Overall{' '}
                  <strong className="font-semibold text-foreground">
                    Band {currentOverallBand?.toFixed(1)}
                  </strong>
                  ). Add{' '}
                  <strong className="font-mono tabular-nums text-foreground">
                    +{pointsNeededForTarget?.toFixed(1)}
                  </strong>{' '}
                  combined points to hit the{' '}
                  <span className="font-mono tabular-nums">{minSumForTarget.toFixed(1)}</span> threshold for{' '}
                  <strong className="font-semibold text-foreground">
                    Band {targetBand.toFixed(1)}
                  </strong>
                  .
                </span>
                {nextMilestoneBand !== null &&
                  nextMilestoneBand < targetBand &&
                  pointsNeededForNextMilestone !== null && (
                    <span className="block text-xs mt-0.5 opacity-90">
                      Next immediate step: +{pointsNeededForNextMilestone.toFixed(1)} combined points unlocks Overall Band{' '}
                      {nextMilestoneBand.toFixed(1)}.
                    </span>
                  )}
              </div>
            </div>

            {weakestModule && (
              <Link
                href={`/tests?module=${weakestModule.module}`}
                className={buttonVariants({ variant: 'outline', size: 'sm', className: 'shrink-0 w-fit' })}
              >
                <span>Push {weakestModule.label}</span>
                <ArrowRight className="h-3.5 w-3.5" />
              </Link>
            )}
          </div>
        )}
      </div>

      {/* Module Score & Raw Milestone Breakdown */}
      <div className="p-5">
        {/* Mobile Stacked Cards */}
        <div className="grid grid-cols-1 gap-2.5 sm:hidden">
          <div className="rounded-lg border border-border bg-surface p-3 flex items-center justify-between gap-2">
            <div>
              <div className="text-xs font-semibold text-foreground">
                Overall Band {!isOfficialFourSkill && assessedModuleCount > 0 ? `(Provisional ${assessedModuleCount}/4)` : ''}
              </div>
              <div className="text-[11px] text-muted-foreground mt-0.5">
                {currentOverallBand === null
                  ? 'Take any test to generate score'
                  : currentOverallBand >= targetBand
                    ? `Target ${targetBand.toFixed(1)} met · Next ${nextMilestoneBand ? nextMilestoneBand.toFixed(1) : 'Max'}`
                    : `${pointsNeededForTarget !== null ? `+${pointsNeededForTarget.toFixed(1)} total pts` : `+${(targetBand - currentOverallBand).toFixed(1)}`} to ${targetBand.toFixed(1)}`}
              </div>
            </div>
            <Badge variant={overallBandVariant} className="font-mono tabular-nums">
              {currentOverallBand !== null ? currentOverallBand.toFixed(1) : '—'}
            </Badge>
          </div>

          {modules.map((row) => (
            <div
              key={row.module}
              className="rounded-lg border border-border bg-surface p-3 flex items-center justify-between gap-2"
            >
              <div className="min-w-0">
                <div className="flex items-center gap-1.5 text-xs font-medium text-foreground">
                  <span>{row.label}</span>
                  {weakestModule?.module === row.module && (row.gapToTarget ?? 0) > 0 && (
                    <Badge variant="warning" className="text-[9px] px-1.5 py-0">
                      Priority
                    </Badge>
                  )}
                </div>
                <div className="text-[11px] text-muted-foreground mt-0.5">
                  {row.averageBand === null
                    ? row.targetRawScore !== null
                      ? `Untested · Need ${row.targetRawScore}/40 for ${targetBand.toFixed(1)}`
                      : `Untested · Goal ${targetBand.toFixed(1)}`
                    : row.gapToTarget === 0
                      ? row.nextModuleMilestone
                        ? `On target · Next ${row.nextModuleMilestone.toFixed(1)}${row.nextRawScore ? ` (${row.nextRawScore}/40)` : ''}`
                        : 'Peak 9.0 achieved'
                      : `Need +${row.gapToTarget?.toFixed(1)}${row.nextRawScore ? ` · Next ${row.nextRawScore}/40` : ''}`}
                </div>
              </div>
              <div className="text-right shrink-0">
                <Badge
                  variant={getModuleStatusVariant(row.averageBand, row.status)}
                  className="font-mono tabular-nums"
                >
                  {row.averageBand !== null ? row.averageBand.toFixed(1) : 'No tests'}
                </Badge>
                <div className="font-mono tabular-nums text-[10px] text-muted-foreground mt-1">
                  Goal {targetBand.toFixed(1)}
                </div>
              </div>
            </div>
          ))}
        </div>

        {/* Desktop Table */}
        <div className="hidden sm:block overflow-x-auto overscroll-x-contain">
          <table className="w-full text-left text-sm">
            <thead>
              <tr className="border-b border-border text-[11px] font-mono uppercase tracking-wider text-muted-foreground">
                <th className="pb-2.5 pl-2 font-medium">Module</th>
                <th className="pb-2.5 text-center font-medium">Current (3-Test Avg)</th>
                <th className="pb-2.5 text-center font-medium">Goal</th>
                <th className="pb-2.5 pl-4 font-medium">Next +0.5 Milestone &amp; Raw Target</th>
                <th className="pb-2.5 pr-2 text-right font-medium">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              {/* Overall Row */}
              <tr className="bg-surface/40">
                <td className="py-3 pl-2">
                  <div className="font-semibold text-foreground">Overall Band</div>
                  <div className="text-[11px] text-muted-foreground">
                    {assessedModuleCount === 0
                      ? 'Official average of all 4 modules'
                      : isOfficialFourSkill
                        ? 'Official 4-skill British Council rounding'
                        : `Provisional average (${assessedModuleCount}/4 modules)`}
                  </div>
                </td>
                <td className="py-3 text-center">
                  <Badge variant={overallBandVariant} className="font-mono tabular-nums">
                    {currentOverallBand !== null ? currentOverallBand.toFixed(1) : 'No tests'}
                  </Badge>
                </td>
                <td className="py-3 text-center font-mono tabular-nums font-semibold text-foreground">
                  {targetBand.toFixed(1)}
                </td>
                <td className="py-3 pl-4 text-xs">
                  {currentOverallBand === null ? (
                    <span className="text-muted-foreground">
                      Min sum {minSumForTarget.toFixed(1)} across 4 skills unlocks {targetBand.toFixed(1)}
                    </span>
                  ) : currentOverallBand >= 9.0 ? (
                    <span className="font-medium text-emerald-600 dark:text-emerald-400">
                      Peak 9.0 reached ({totalAssessedPoints?.toFixed(1)}/36.0 sum)
                    </span>
                  ) : isOfficialFourSkill ? (
                    currentOverallBand >= targetBand ? (
                      <span className="text-emerald-600 dark:text-emerald-400 font-medium">
                        Goal met &middot; Next jump to {nextMilestoneBand?.toFixed(1)} needs +
                        {pointsNeededForNextMilestone?.toFixed(1)} total pts
                      </span>
                    ) : (
                      <span className="text-foreground">
                        Need <strong className="font-mono tabular-nums">+{pointsNeededForTarget?.toFixed(1)}</strong> total pts across skills for{' '}
                        {targetBand.toFixed(1)}
                      </span>
                    )
                  ) : (
                    <span className="text-amber-700 dark:text-amber-300">
                      Missing: {missingModules.join(', ')}
                    </span>
                  )}
                </td>
                <td className="py-3 pr-2 text-right">
                  <Link
                    href="/tests"
                    className="inline-flex items-center gap-1 text-xs font-medium text-foreground hover:underline"
                  >
                    <span>All Mocks</span>
                    <ArrowRight className="h-3.5 w-3.5 text-muted-foreground" />
                  </Link>
                </td>
              </tr>

              {/* 4 Individual Skill Rows */}
              {modules.map((row) => {
                const isPriority =
                  weakestModule?.module === row.module && (row.gapToTarget ?? 0) > 0;
                const badgeVariant = getModuleStatusVariant(row.averageBand, row.status);

                return (
                  <tr key={row.module} className="hover:bg-surface transition-colors">
                    <td className="py-3 pl-2">
                      <div className="flex items-center gap-2">
                        <span className="font-medium text-foreground">{row.label}</span>
                        {isPriority && (
                          <Badge variant="warning" className="text-[10px] px-1.5 py-0">
                            Highest ROI
                          </Badge>
                        )}
                      </div>
                      <div className="font-mono text-[11px] text-muted-foreground tabular-nums">
                        {row.attemptCount === 0
                          ? 'No attempts recorded'
                          : `${row.recentWindowCount === 1 ? '1 attempt' : `Last ${row.recentWindowCount} of ${row.attemptCount}`}${
                              row.latestRawScore !== null ? ` · Latest: ${row.latestRawScore}/40` : ''
                            }`}
                      </div>
                    </td>

                    <td className="py-3 text-center">
                      <Badge variant={badgeVariant} className="font-mono tabular-nums">
                        {row.averageBand !== null ? row.averageBand.toFixed(1) : 'No tests'}
                      </Badge>
                    </td>

                    <td className="py-3 text-center">
                      <div className="font-mono tabular-nums font-medium text-foreground">
                        {targetBand.toFixed(1)}
                      </div>
                      {row.targetRawScore !== null && (
                        <div className="font-mono tabular-nums text-[10px] text-muted-foreground">
                          Min {row.targetRawScore}/40
                        </div>
                      )}
                    </td>

                    <td className="py-3 pl-4 text-xs">
                      {row.averageBand === null ? (
                        <span className="text-muted-foreground">
                          {row.targetRawScore !== null
                            ? `Score ${row.targetRawScore}+/40 to hit Band ${targetBand.toFixed(1)}`
                            : `Complete ${row.label} assessment to benchmark`}
                        </span>
                      ) : row.gapToTarget === 0 ? (
                        <div className="flex items-center gap-1.5 font-medium text-emerald-600 dark:text-emerald-400">
                          <CheckCircle2 className="h-3.5 w-3.5 shrink-0" />
                          <span>
                            {row.nextModuleMilestone
                              ? `Target met · Next ${row.nextModuleMilestone.toFixed(1)}${
                                  row.nextRawScore !== null ? ` requires ${row.nextRawScore}/40` : ''
                                }`
                              : 'Maximum Band 9.0 achieved'}
                          </span>
                        </div>
                      ) : (
                        <div className="flex items-center gap-1.5 font-medium text-rose-600 dark:text-rose-400">
                          <AlertCircle className="h-3.5 w-3.5 shrink-0" />
                          <span>
                            +{row.gapToTarget?.toFixed(1)} to goal
                            {row.nextModuleMilestone !== null && (
                              <span className="text-muted-foreground font-normal">
                                {' '}
                                &middot; Next {row.nextModuleMilestone.toFixed(1)}
                                {row.nextRawScore !== null ? ` (${row.nextRawScore}/40)` : ''}
                              </span>
                            )}
                          </span>
                        </div>
                      )}
                    </td>

                    <td className="py-3 pr-2 text-right">
                      <Link
                        href={`/tests?module=${row.module}`}
                        className="inline-flex items-center gap-1 text-xs font-medium text-foreground hover:underline"
                      >
                        <span>Practice</span>
                        <ArrowRight className="h-3.5 w-3.5 text-muted-foreground" />
                      </Link>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>
    </Card>
  );
}
