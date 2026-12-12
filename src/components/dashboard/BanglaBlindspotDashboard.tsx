'use client';

import React, { useEffect } from 'react';
import Link from 'next/link';
import { useAcademyStore, useAcademyHydrated } from '@/store/useAcademyStore';
import { ACADEMY_LESSON_SUMMARIES } from '@/lib/curriculum-summaries';
import { StudentPerformanceMetrics } from '@/lib/ielts-metrics';
import { Card } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { buttonVariants } from '@/components/ui/button';
import { NumberPop } from '@/components/motion/NumberPop';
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
  metrics: StudentPerformanceMetrics;
}

export default function BanglaBlindspotDashboard({
  metrics,
}: BanglaBlindspotDashboardProps) {
  const academyHydrated = useAcademyHydrated();
  const completedLessons = useAcademyStore((state) => state.completedLessons);
  const xp = useAcademyStore((state) => state.xp);
  const streakDays = useAcademyStore((state) => state.streakDays);
  const bestWpm = useAcademyStore((state) => state.bestWpm);
  const bestWpmAccuracy = useAcademyStore((state) => state.bestWpmAccuracy);
  const recordDailyActivity = useAcademyStore((state) => state.recordDailyActivity);

  useEffect(() => {
    if (academyHydrated) {
      recordDailyActivity();
    }
  }, [academyHydrated, recordDailyActivity]);

  const {
    currentOverallBand,
    currentCefr,
    assessedModuleCount,
    isOfficialFourSkill,
    targetBand,
  } = metrics;

  const curriculumBonus = Math.min(completedLessons.length * 0.1, 0.5);

  const nextLesson =
    ACADEMY_LESSON_SUMMARIES.find((l) => !completedLessons.includes(l.id)) ||
    ACADEMY_LESSON_SUMMARIES[0];

  return (
    <div className="grid grid-cols-1 lg:grid-cols-3 gap-4 sm:gap-5">
      {/* Card 1: Synchronized Current Overall Band & Sprint Progress */}
      <Card className="p-5 flex flex-col justify-between space-y-5">
        <div className="flex items-start justify-between gap-2">
          <div>
            <span className="font-mono text-[11px] uppercase tracking-wider text-muted-foreground flex items-center gap-1.5">
              <TrendingUp className="w-3.5 h-3.5 text-emerald-500" />
              {isOfficialFourSkill
                ? 'Estimated 4-Skill Band'
                : assessedModuleCount > 0
                  ? `Provisional (${assessedModuleCount}/4 Skills)`
                  : 'Baseline Unassessed'}
            </span>
            <h3 className="text-base font-semibold tracking-tight text-foreground mt-1">
              Current IELTS Standing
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
              <NumberPop value={currentOverallBand !== null ? currentOverallBand.toFixed(1) : '—'} />
            </span>
          </div>
          <div className="space-y-1 text-xs text-muted-foreground min-w-0">
            <div className="font-medium text-foreground flex items-center gap-1.5 font-mono tabular-nums">
              <Trophy className="w-3.5 h-3.5 text-amber-500 shrink-0" />
              <span>
                Goal {targetBand.toFixed(1)}
                {currentCefr ? ` · CEFR ${currentCefr.code}` : ''}
              </span>
            </div>
            <p className="font-mono tabular-nums text-[11px]">
              {xp} XP &middot; {completedLessons.length}/{ACADEMY_LESSON_SUMMARIES.length} Modules
              {curriculumBonus > 0 ? ` (+${curriculumBonus.toFixed(1)} readiness lift)` : ''}
            </p>
          </div>
        </div>

        <div className="pt-3 border-t border-border flex items-center justify-between text-xs">
          <span className="text-muted-foreground">Next 15-min Sprint</span>
          <Link
            href={`/academy/${nextLesson.id}`}
            className="link-more font-medium text-foreground"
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
                  bestWpm >= 35 && (bestWpmAccuracy === 0 || bestWpmAccuracy >= 95)
                    ? 'font-mono tabular-nums text-emerald-600 dark:text-emerald-400 font-semibold'
                    : 'font-mono tabular-nums text-amber-600 dark:text-amber-400 font-semibold'
                }
              >
                {bestWpm > 0
                  ? `${bestWpm} WPM${bestWpmAccuracy > 0 ? ` · ${bestWpmAccuracy}%` : ''}`
                  : 'Unverified'}
              </span>
            </div>
            <p className="text-muted-foreground leading-relaxed">
              {bestWpm >= 35 && (bestWpmAccuracy === 0 || bestWpmAccuracy >= 95)
                ? 'Meets the 35+ Net WPM & 95%+ accuracy benchmark for 300-word Task 2 essays.'
                : bestWpm >= 35 && bestWpmAccuracy > 0 && bestWpmAccuracy < 95
                  ? `Speed is ${bestWpm} WPM, but accuracy (${bestWpmAccuracy}%) must reach 95%+ in Lesson CD-1.`
                  : 'Target 35+ Net WPM at 95–100% accuracy in Lesson CD-1 to avoid typos and time trouble on Task 2.'}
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
