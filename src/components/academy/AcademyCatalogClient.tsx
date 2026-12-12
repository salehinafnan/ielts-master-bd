'use client';

import React, { useEffect } from 'react';
import Link from 'next/link';
import type { AcademyLessonSummary } from '@/lib/curriculum-summaries';
import { useAcademyStore, useAcademyHydrated } from '@/store/useAcademyStore';
import { Card } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { buttonVariants } from '@/components/ui/button';
import { NumberPop } from '@/components/motion/NumberPop';
import { SuccessCheck } from '@/components/motion/SuccessCheck';
import {
  Flame,
  Trophy,
  Lock,
  Play,
  Clock,
  Sparkles,
  Keyboard,
  ArrowRight,
  GraduationCap,
} from 'lucide-react';

export function AcademyCatalogClient({
  lessons,
}: {
  lessons: AcademyLessonSummary[];
}) {
  const academyHydrated = useAcademyHydrated();
  const completedLessons = useAcademyStore((state) => state.completedLessons);
  const lessonScores = useAcademyStore((state) => state.lessonScores);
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

  return (
    <div className="space-y-6 sm:space-y-8">
      {/* Header & Gamified Stats Bar */}
      <div className="flex flex-col gap-5 lg:flex-row lg:items-end lg:justify-between border-b border-border pb-6">
        <div>
          <Badge variant="outline" className="font-mono text-[11px]">
            <GraduationCap className="h-3 w-3" />
            <span>15 Minutes a Day to Band 7.5+</span>
          </Badge>
          <h1 className="mt-2.5 text-2xl sm:text-3xl font-semibold tracking-[-0.03em] text-foreground">
            Master CD-IELTS Curriculum
          </h1>
          <p className="mt-1.5 text-xs sm:text-sm text-muted-foreground max-w-2xl">
            Bite-sized 5-Step Learning Sprints engineered for Bangladeshi candidates. Pass each lesson&apos;s 80% Mastery Gate to unlock the next module.
          </p>
        </div>

        {/* Streak, XP & WPM Pills */}
        <div className="flex flex-wrap items-center gap-2 shrink-0">
          <div className="inline-flex items-center gap-2 rounded-lg border border-amber-500/20 bg-amber-500/10 px-3 py-1.5 font-mono text-xs font-medium tabular-nums text-amber-700 dark:text-amber-300">
            <Flame className="h-3.5 w-3.5 fill-current" />
            <span className="inline-flex">
              <NumberPop value={streakDays} />
              -Day Streak
            </span>
          </div>

          <div className="inline-flex items-center gap-2 rounded-lg border border-border bg-surface px-3 py-1.5 font-mono text-xs font-medium tabular-nums text-foreground">
            <Trophy className="h-3.5 w-3.5 text-amber-500" />
            <span className="inline-flex gap-1">
              <NumberPop value={xp} />
              XP
            </span>
          </div>

          <div className="inline-flex items-center gap-2 rounded-lg border border-border bg-surface px-3 py-1.5 font-mono text-xs font-medium tabular-nums text-muted-foreground">
            <Keyboard className="h-3.5 w-3.5" />
            <span>
              WPM:{' '}
              {bestWpm > 0
                ? `${bestWpm} / 35${bestWpmAccuracy > 0 ? ` (${bestWpmAccuracy}%)` : ''}`
                : 'Not tested'}
            </span>
          </div>
        </div>
      </div>

      {/* Gated Progression Roadmap */}
      <div className="space-y-3.5">
        {lessons.map((lesson, idx) => {
          const isCompleted = completedLessons.includes(lesson.id);
          const isUnlocked = idx === 0 || completedLessons.includes(lessons[idx - 1].id);
          const score = lessonScores[lesson.id];

          return (
            <Card
              key={lesson.id}
              style={{ '--i': idx } as React.CSSProperties}
              className={
                isCompleted
                  ? 'p-5 sm:p-6 bg-card border-border transition-colors animate-fade-up'
                  : isUnlocked
                    ? 'p-5 sm:p-6 bg-card border-foreground/25 transition-colors animate-fade-up'
                    : 'p-5 sm:p-6 bg-surface border-border opacity-75 animate-fade-up'
              }
            >
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div className="space-y-2 flex-1 min-w-0">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="rounded border border-border bg-muted px-2 py-0.5 font-mono text-[11px] font-medium text-foreground">
                      Lesson {lesson.code}
                    </span>
                    <span className="text-xs font-medium text-muted-foreground">
                      {lesson.moduleTitle}
                    </span>
                    <span className="text-muted-foreground/40 text-xs">&bull;</span>
                    <span className="inline-flex items-center gap-1 font-mono text-[11px] text-muted-foreground tabular-nums">
                      <Clock className="h-3 w-3" /> {lesson.estimatedMinutes}m
                    </span>
                    <span className="inline-flex items-center gap-1 font-mono text-[11px] font-medium text-amber-600 dark:text-amber-400 tabular-nums">
                      <Sparkles className="h-3 w-3" /> +{lesson.xpReward} XP
                    </span>
                  </div>

                  <h2 className="text-base sm:text-lg font-semibold tracking-tight text-foreground">
                    {lesson.title}
                  </h2>

                  <p className="text-xs sm:text-sm text-muted-foreground leading-relaxed">
                    {lesson.subtitle}
                  </p>
                </div>

                <div className="flex items-center gap-2.5 shrink-0 pt-2 sm:pt-0">
                  {isCompleted ? (
                    <div className="flex items-center gap-2 w-full sm:w-auto">
                      <Badge variant="success" className="h-8 px-3 font-mono tabular-nums">
                        <SuccessCheck className="h-3.5 w-3.5" />
                        <span>Passed ({score ?? 100}%)</span>
                      </Badge>
                      <Link
                        href={`/academy/${lesson.id}`}
                        className={buttonVariants({ variant: 'outline', size: 'default' })}
                      >
                        Review
                      </Link>
                    </div>
                  ) : isUnlocked ? (
                    <Link
                      href={`/academy/${lesson.id}`}
                      className={buttonVariants({
                        variant: 'default',
                        size: 'lg',
                        className: 'w-full sm:w-auto',
                      })}
                    >
                      <Play className="h-3.5 w-3.5 fill-current" />
                      <span>Start 5-Step Sprint</span>
                      <ArrowRight className="h-4 w-4" />
                    </Link>
                  ) : (
                    <div className="w-full sm:w-auto inline-flex items-center justify-center gap-2 rounded-lg border border-border bg-muted px-3.5 py-2 text-xs font-medium text-muted-foreground">
                      <Lock className="h-3.5 w-3.5" />
                      <span>Pass {lessons[idx - 1].code} to Unlock</span>
                    </div>
                  )}
                </div>
              </div>
            </Card>
          );
        })}
      </div>
    </div>
  );
}
