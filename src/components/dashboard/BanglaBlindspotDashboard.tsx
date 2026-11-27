'use client';

import React, { useEffect } from 'react';
import Link from 'next/link';
import { useAcademyStore } from '@/store/useAcademyStore';
import { ACADEMY_LESSONS } from '@/lib/curriculum-data';
import { Card } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { buttonVariants } from '@/components/ui/button';
import {
  Flame,
  Trophy,
  Keyboard,
  ShieldAlert,
  ArrowRight,
  TrendingUp,
  CheckCircle2,
  Sparkles,
} from 'lucide-react';

interface BanglaBlindspotDashboardProps {
  recentBandAverage: number | null;
}

export default function BanglaBlindspotDashboard({
  recentBandAverage,
}: BanglaBlindspotDashboardProps) {
  const completedLessons = useAcademyStore((state) => state.completedLessons);
  const xp = useAcademyStore((state) => state.xp);
  const streakDays = useAcademyStore((state) => state.streakDays);
  const bestWpm = useAcademyStore((state) => state.bestWpm);
  const recordDailyActivity = useAcademyStore((state) => state.recordDailyActivity);

  useEffect(() => {
    recordDailyActivity();
  }, [recordDailyActivity]);

  // Calculate dynamic predicted band: base from recent test attempts (or 6.0 baseline) + 0.1 per completed mastery module (up to +0.5)
  const baseBand = recentBandAverage ?? 6.0;
  const curriculumBonus = Math.min(completedLessons.length * 0.1, 0.5);
  const rawEstimate = Math.min(9.0, baseBand + curriculumBonus);
  const predictedBand = Math.round(rawEstimate * 2) / 2;

  const nextLesson =
    ACADEMY_LESSONS.find((l) => !completedLessons.includes(l.id)) || ACADEMY_LESSONS[0];

  return (
    <div className="grid grid-cols-1 lg:grid-cols-3 gap-4 sm:gap-5">
      {/* Card 1: Dynamic Predicted Band & 15-Min Streak */}
      <Card className="p-5 flex flex-col justify-between space-y-5">
        <div className="flex items-start justify-between gap-2">
          <div>
            <span className="font-mono text-[11px] uppercase tracking-wider text-muted-foreground flex items-center gap-1.5">
              <TrendingUp className="w-3.5 h-3.5 text-emerald-500" />
              Dynamic Band Estimator
            </span>
            <h3 className="text-base font-semibold tracking-tight text-foreground mt-1">
              Predicted IELTS Band
            </h3>
          </div>
          <Badge variant="warning" className="font-mono tabular-nums">
            <Flame className="w-3 h-3 fill-current" />
            <span>{streakDays}d Streak</span>
          </Badge>
        </div>

        <div className="flex items-center gap-4">
          <div className="flex h-16 w-16 shrink-0 flex-col items-center justify-center rounded-xl bg-primary text-primary-foreground">
            <span className="font-mono text-[9px] uppercase tracking-wider opacity-75">Band</span>
            <span className="font-mono text-2xl font-semibold tabular-nums leading-none mt-0.5">
              {predictedBand.toFixed(1)}
            </span>
          </div>
          <div className="space-y-1 text-xs text-muted-foreground">
            <div className="font-medium text-foreground flex items-center gap-1.5 font-mono tabular-nums">
              <Trophy className="w-3.5 h-3.5 text-amber-500" />
              <span>{xp} Band Mastery XP</span>
            </div>
            <p className="font-mono tabular-nums text-[11px]">
              {completedLessons.length} / {ACADEMY_LESSONS.length} Master Modules done
            </p>
          </div>
        </div>

        <div className="pt-3 border-t border-border flex items-center justify-between text-xs">
          <span className="text-muted-foreground">Next 15-min Sprint</span>
          <Link
            href={`/academy/${nextLesson.id}`}
            className="font-medium text-foreground hover:underline inline-flex items-center gap-1"
          >
            <span>Lesson {nextLesson.code}</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </Link>
        </div>
      </Card>

      {/* Card 2: Personalized Bangla L1 Blindspot Profile */}
      <Card className="lg:col-span-2 p-5 flex flex-col justify-between space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border border-border bg-muted text-foreground">
              <ShieldAlert className="h-4 w-4 text-amber-600 dark:text-amber-400" />
            </div>
            <div>
              <h3 className="text-base font-semibold tracking-tight text-foreground">
                Bangla L1 Blindspot Radar
              </h3>
              <p className="text-xs text-muted-foreground">
                Targeted diagnostics calibrated for Bangladeshi CD-IELTS candidates
              </p>
            </div>
          </div>

          <Link
            href="/academy"
            className={buttonVariants({ variant: 'default', size: 'sm' })}
          >
            <Sparkles className="w-3.5 h-3.5" />
            <span>Open Curriculum</span>
          </Link>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs">
          <div className="p-3.5 rounded-lg border border-border bg-surface space-y-1.5">
            <div className="flex items-center justify-between gap-2 font-medium text-foreground">
              <span className="flex items-center gap-1.5">
                <Keyboard className="w-3.5 h-3.5 text-muted-foreground" />
                <span>Typing Speed</span>
              </span>
              <span
                className={
                  bestWpm >= 35
                    ? 'font-mono tabular-nums text-emerald-600 dark:text-emerald-400 font-semibold'
                    : 'font-mono tabular-nums text-amber-600 dark:text-amber-400 font-semibold'
                }
              >
                {bestWpm > 0 ? `${bestWpm} WPM` : 'Unverified'}
              </span>
            </div>
            <p className="text-muted-foreground leading-relaxed">
              {bestWpm >= 35
                ? 'Meets the 35+ WPM benchmark for 300-word Task 2 essays.'
                : 'Target 35+ WPM in Lesson CD-1 to avoid running out of time on Task 2.'}
            </p>
          </div>

          <div className="p-3.5 rounded-lg border border-border bg-surface space-y-1.5">
            <div className="flex items-center justify-between gap-2 font-medium text-foreground">
              <span>Zero-Article &amp; Prep</span>
              {completedLessons.includes('bg-1') ? (
                <CheckCircle2 className="w-4 h-4 text-emerald-500 shrink-0" />
              ) : (
                <span className="font-mono text-[11px] text-rose-600 dark:text-rose-400">
                  Action Needed
                </span>
              )}
            </div>
            <p className="text-muted-foreground leading-relaxed">
              Eliminate bare singular nouns and Bangla &ldquo;-এ / -তে&rdquo; (in/on/at) confusion in Guide BG-1.
            </p>
          </div>

          <div className="p-3.5 rounded-lg border border-border bg-surface space-y-1.5">
            <div className="flex items-center justify-between gap-2 font-medium text-foreground">
              <span>Double Consonants</span>
              {completedLessons.includes('l-3') ? (
                <CheckCircle2 className="w-4 h-4 text-emerald-500 shrink-0" />
              ) : (
                <span className="font-mono text-[11px] text-amber-600 dark:text-amber-400">
                  Drill Pending
                </span>
              )}
            </div>
            <p className="text-muted-foreground leading-relaxed">
              Master the Top 10 misspelled Listening words (Accommodation, Millennium) in Lesson L-3.
            </p>
          </div>
        </div>
      </Card>
    </div>
  );
}
