'use client';

import React, { useState, useMemo, useEffect } from 'react';
import Link from 'next/link';
import { useParams, useRouter } from 'next/navigation';
import { ACADEMY_LESSONS } from '@/lib/curriculum-data';
import { useAcademyStore, useAcademyHydrated } from '@/store/useAcademyStore';
import { InteractiveLabs } from '@/components/academy/InteractiveLabs';
import { Card } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button, buttonVariants } from '@/components/ui/button';
import { appToast } from '@/components/ui/toast';
import { cn } from 'cn';
import {
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  XCircle,
  AlertTriangle,
  Sparkles,
  Trophy,
  BookOpen,
  ShieldAlert,
  Target,
  FlaskConical,
  Award,
} from 'lucide-react';

const SPRINT_STEPS = [
  { id: 1, label: '1. Snapshot & Interface', shortLabel: 'Snapshot', icon: BookOpen },
  { id: 2, label: '2. Core Concept & Traps', shortLabel: 'Traps', icon: Target },
  { id: 3, label: '3. Interactive Lab', shortLabel: 'Lab', icon: FlaskConical },
  { id: 4, label: '4. Bangla Pitfall Room', shortLabel: 'Bangla L1', icon: ShieldAlert },
  { id: 5, label: '5. Mastery Gate (80%)', shortLabel: 'Mastery', icon: Award },
];

function AcademyLessonSprintContent() {
  const params = useParams();
  const router = useRouter();
  const lessonId = params?.lessonId as string;

  const lessonIndex = useMemo(
    () => ACADEMY_LESSONS.findIndex((l) => l.id === lessonId),
    [lessonId]
  );
  const lesson = ACADEMY_LESSONS[lessonIndex];
  const nextLesson = ACADEMY_LESSONS[lessonIndex + 1] || null;

  const academyHydrated = useAcademyHydrated();
  const completedLessons = useAcademyStore((state) => state.completedLessons);
  const markStepReached = useAcademyStore((state) => state.markStepReached);
  const completeLesson = useAcademyStore((state) => state.completeLesson);

  const [activeStep, setActiveStep] = useState<number>(1);
  const [selectedAnswers, setSelectedAnswers] = useState<Record<string, number>>({});
  const [quizSubmitted, setQuizSubmitted] = useState<boolean>(false);

  useEffect(() => {
    if (academyHydrated && lesson) {
      markStepReached(lesson.id, activeStep);
    }
  }, [academyHydrated, lesson, activeStep, markStepReached]);

  if (!lesson) {
    return (
      <div className="py-16 text-center space-y-4">
        <h2 className="text-xl font-semibold tracking-tight text-foreground">
          Lesson Not Found
        </h2>
        <Link href="/academy" className={buttonVariants({ variant: 'default', size: 'sm' })}>
          Back to Academy
        </Link>
      </div>
    );
  }

  const handleStepChange = (step: number) => {
    setActiveStep(step);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const totalQuestions = lesson.masteryGate.questions.length;
  const correctCount = lesson.masteryGate.questions.reduce((acc, q) => {
    return acc + (selectedAnswers[q.id] === q.correctIndex ? 1 : 0);
  }, 0);
  const scorePercent =
    totalQuestions > 0 ? Math.round((correctCount / totalQuestions) * 100) : 100;
  const passedGate = quizSubmitted && scorePercent >= lesson.masteryGate.passingScorePercent;

  const handleGradeMasteryGate = () => {
    if (Object.keys(selectedAnswers).length < totalQuestions) {
      appToast.warning(
        'Incomplete Mastery Gate',
        'Please answer all questions before submitting.'
      );
      return;
    }
    setQuizSubmitted(true);
    if (scorePercent >= lesson.masteryGate.passingScorePercent) {
      completeLesson(lesson.id, scorePercent, lesson.xpReward);
    }
  };

  return (
    <div className="space-y-6 pb-12">
      {/* Top Breadcrumb & Title */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3 border-b border-border pb-5">
        <div className="space-y-1.5">
          <Link
            href="/academy"
            className="inline-flex items-center gap-1.5 text-xs font-medium text-muted-foreground hover:text-foreground transition-colors"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            <span>Back to Master Curriculum</span>
          </Link>
          <div className="flex flex-wrap items-center gap-2.5 pt-1">
            <span className="rounded border border-border bg-muted px-2 py-0.5 font-mono text-xs font-medium text-foreground">
              {lesson.code}
            </span>
            <h1 className="text-xl sm:text-2xl font-semibold tracking-[-0.02em] text-foreground">
              {lesson.title}
            </h1>
          </div>
        </div>

        <Badge variant="warning" className="self-start sm:self-auto font-mono tabular-nums h-7 px-3">
          <Sparkles className="h-3.5 w-3.5" />
          <span>+{lesson.xpReward} XP Sprint</span>
        </Badge>
      </div>

      {/* Mobile Horizontal Step Bar */}
      <div className="lg:hidden flex items-center gap-1.5 overflow-x-auto pb-1">
        {SPRINT_STEPS.map((s) => {
          const isCurrent = activeStep === s.id;
          const isDone = activeStep > s.id || completedLessons.includes(lesson.id);
          return (
            <button
              key={s.id}
              type="button"
              onClick={() => handleStepChange(s.id)}
              className={cn(
                'px-3 py-1.5 rounded-lg text-xs font-medium whitespace-nowrap flex items-center gap-1.5 border transition-colors cursor-pointer',
                isCurrent
                  ? 'bg-primary text-primary-foreground border-primary'
                  : isDone
                    ? 'bg-emerald-500/10 text-emerald-700 border-emerald-500/20 dark:text-emerald-300'
                    : 'bg-surface text-muted-foreground border-border hover:text-foreground'
              )}
            >
              <span className="font-mono">{s.id}.</span>
              <span>{s.shortLabel}</span>
            </button>
          );
        })}
      </div>

      {/* Main Layout: Left Sticky Progress Sidebar + Right Dynamic Workspace */}
      <div className="flex flex-col lg:flex-row gap-6 items-start">
        {/* Left Sticky Step Sidebar (Desktop) */}
        <aside className="hidden lg:block w-60 shrink-0 rounded-xl border border-border bg-surface p-4 sticky top-20 space-y-4">
          <div>
            <div className="font-mono text-[11px] uppercase tracking-wider text-muted-foreground">
              {lesson.moduleTitle}
            </div>
            <div className="text-xs font-medium text-foreground mt-0.5">
              5-Step Learning Sprint
            </div>
          </div>

          <nav className="space-y-1.5">
            {SPRINT_STEPS.map((s) => {
              const isCurrent = activeStep === s.id;
              const isDone = activeStep > s.id || completedLessons.includes(lesson.id);
              return (
                <button
                  key={s.id}
                  type="button"
                  onClick={() => handleStepChange(s.id)}
                  className={cn(
                    'w-full flex items-center gap-2.5 rounded-lg px-2.5 py-2 text-left text-xs transition-colors cursor-pointer border',
                    isCurrent
                      ? 'bg-background text-foreground border-border font-medium'
                      : isDone
                        ? 'text-emerald-700 dark:text-emerald-400 border-transparent hover:bg-muted/60 font-medium'
                        : 'text-muted-foreground border-transparent hover:bg-muted/60 hover:text-foreground'
                  )}
                >
                  <span
                    className={cn(
                      'w-5 h-5 rounded-full flex items-center justify-center font-mono text-[10px] font-medium shrink-0',
                      isCurrent
                        ? 'bg-primary text-primary-foreground'
                        : isDone
                          ? 'bg-emerald-500/15 text-emerald-700 dark:text-emerald-300'
                          : 'bg-muted text-muted-foreground'
                    )}
                  >
                    {isDone && !isCurrent ? '✓' : s.id}
                  </span>
                  <span className="truncate">{s.label.replace(/^\d+\.\s*/, '')}</span>
                </button>
              );
            })}
          </nav>
        </aside>

        {/* Right Dynamic Workspace Card */}
        <Card className="flex-1 w-full p-5 sm:p-8 space-y-6">
          {/* ================= STEP 1: SNAPSHOT & INTERFACE ================= */}
          {activeStep === 1 && (
            <div className="space-y-6">
              <div>
                <Badge variant="info" className="font-mono">
                  Step 1 of 5 &bull; Snapshot &amp; CD-IELTS Mechanics
                </Badge>
                <h2 className="mt-3 text-xl sm:text-2xl font-semibold tracking-[-0.02em] text-foreground">
                  {lesson.snapshot.moduleName}
                </h2>
                <p className="mt-2 text-xs sm:text-sm text-muted-foreground leading-relaxed">
                  {lesson.snapshot.mechanicsSummary}
                </p>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="p-4 rounded-lg bg-surface border border-border space-y-1.5">
                  <span className="font-mono text-[10px] uppercase tracking-wider text-muted-foreground block">
                    Band Score Impact
                  </span>
                  <p className="text-xs sm:text-sm text-foreground font-medium">
                    {lesson.snapshot.targetAudienceOrImpact}
                  </p>
                </div>
                <div className="p-4 rounded-lg bg-surface border border-border space-y-1.5">
                  <span className="font-mono text-[10px] uppercase tracking-wider text-emerald-600 dark:text-emerald-400 block">
                    Core Objective
                  </span>
                  <p className="text-xs sm:text-sm text-foreground font-medium">
                    {lesson.snapshot.coreObjective}
                  </p>
                </div>
              </div>

              {lesson.snapshot.comparisonTable && (
                <div className="overflow-x-auto rounded-lg border border-border">
                  <table className="w-full text-left text-xs">
                    <thead>
                      <tr className="bg-surface border-b border-border font-mono text-[11px] uppercase tracking-wider text-muted-foreground">
                        {lesson.snapshot.comparisonTable.headers.map((h, i) => (
                          <th key={i} className="p-3 font-medium">
                            {h}
                          </th>
                        ))}
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-border">
                      {lesson.snapshot.comparisonTable.rows.map((row, rIdx) => (
                        <tr key={rIdx} className="hover:bg-surface/80 transition-colors">
                          <td className="p-3 font-medium text-foreground">{row[0]}</td>
                          <td className="p-3 text-muted-foreground">{row[1]}</td>
                          <td className="p-3 font-medium text-foreground">{row[2]}</td>
                          <td className="p-3 text-muted-foreground">{row[3]}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}

              <div className="space-y-3">
                <h3 className="font-mono text-xs uppercase tracking-wider text-muted-foreground">
                  Step-by-Step Attack Strategy
                </h3>
                <div className="grid grid-cols-1 gap-2.5">
                  {lesson.snapshot.ergonomicsSteps.map((step, idx) => (
                    <div
                      key={idx}
                      className="p-4 rounded-lg border border-border bg-surface space-y-1"
                    >
                      <div className="text-xs sm:text-sm font-medium text-foreground">
                        {step.title}
                      </div>
                      <p className="text-xs text-muted-foreground leading-relaxed">
                        {step.detail}
                      </p>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}

          {/* ================= STEP 2: CORE CONCEPT & TRAPS ================= */}
          {activeStep === 2 && (
            <div className="space-y-6">
              <div>
                <Badge variant="warning" className="font-mono">
                  Step 2 of 5 &bull; Core Concept &amp; Examiner Trap Analysis
                </Badge>
                <h2 className="mt-3 text-xl sm:text-2xl font-semibold tracking-[-0.02em] text-foreground">
                  Deconstructing the Traps
                </h2>
                <p className="mt-2 text-xs sm:text-sm text-muted-foreground leading-relaxed">
                  {lesson.conceptsAndTraps.intro}
                </p>
              </div>

              <div className="space-y-3">
                {lesson.conceptsAndTraps.traps.map((trap, idx) => (
                  <div
                    key={idx}
                    className="p-4 sm:p-5 rounded-lg border border-border bg-surface space-y-2"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <h3 className="text-sm sm:text-base font-semibold text-foreground">
                        {trap.title}
                      </h3>
                      <Badge variant="destructive" className="shrink-0">
                        {trap.badge}
                      </Badge>
                    </div>
                    <p className="text-xs sm:text-sm text-muted-foreground leading-relaxed">
                      {trap.problem}
                    </p>
                    <div className="pt-1 text-xs font-medium text-emerald-600 dark:text-emerald-400">
                      ✓ Band 9 Fix: {trap.takeaway}
                    </div>
                  </div>
                ))}
              </div>

              <div className="space-y-3 pt-2">
                <h3 className="font-mono text-xs uppercase tracking-wider text-muted-foreground">
                  The Execution Algorithm
                </h3>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                  {lesson.conceptsAndTraps.strategySteps.map((st, idx) => (
                    <div
                      key={idx}
                      className="p-4 rounded-lg border border-border bg-surface space-y-1.5"
                    >
                      <span className="font-mono text-[10px] uppercase tracking-wider text-muted-foreground">
                        {st.step}
                      </span>
                      <div className="text-xs sm:text-sm font-medium text-foreground">
                        {st.title}
                      </div>
                      <p className="text-xs text-muted-foreground leading-relaxed">
                        {st.description}
                      </p>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}

          {/* ================= STEP 3: INTERACTIVE LAB ================= */}
          {activeStep === 3 && (
            <div className="space-y-6">
              <div>
                <Badge variant="secondary" className="font-mono">
                  Step 3 of 5 &bull; Hands-On Interactive Lab
                </Badge>
                <h2 className="mt-3 text-xl sm:text-2xl font-semibold tracking-[-0.02em] text-foreground">
                  {lesson.interactiveLab.title}
                </h2>
                <p className="mt-1.5 text-xs sm:text-sm text-muted-foreground">
                  {lesson.interactiveLab.instructions}
                </p>
              </div>

              <InteractiveLabs labType={lesson.interactiveLab.type} />
            </div>
          )}

          {/* ================= STEP 4: BANGLA PITFALL ROOM ================= */}
          {activeStep === 4 && (
            <div className="space-y-6">
              <div>
                <Badge variant="destructive" className="font-mono">
                  Step 4 of 5 &bull; Bangladesh L1 Interference Alert
                </Badge>
                <h2 className="mt-3 text-xl sm:text-2xl font-semibold tracking-[-0.02em] text-foreground">
                  {lesson.banglaPitfall.alertTitle}
                </h2>
              </div>

              <div className="rounded-xl border border-amber-500/20 bg-amber-500/5 p-5 space-y-3.5 text-xs sm:text-sm">
                <div>
                  <span className="font-mono text-[11px] uppercase tracking-wider text-amber-700 dark:text-amber-300 block">
                    The Bangla L1 Root Cause
                  </span>
                  <p className="text-foreground mt-1 leading-relaxed">
                    {lesson.banglaPitfall.rootProblem}
                  </p>
                </div>
                <div>
                  <span className="font-mono text-[11px] uppercase tracking-wider text-rose-600 dark:text-rose-400 block">
                    Score Consequence
                  </span>
                  <p className="text-foreground mt-1 leading-relaxed">
                    {lesson.banglaPitfall.consequence}
                  </p>
                </div>
                <div>
                  <span className="font-mono text-[11px] uppercase tracking-wider text-emerald-600 dark:text-emerald-400 block">
                    The Band 9 Remedy
                  </span>
                  <p className="text-foreground mt-1 font-medium leading-relaxed">
                    {lesson.banglaPitfall.fixSummary}
                  </p>
                </div>
              </div>

              <div className="overflow-x-auto rounded-lg border border-border">
                <table className="w-full text-left text-xs">
                  <thead>
                    <tr className="bg-surface border-b border-border font-mono text-[11px] uppercase tracking-wider text-muted-foreground">
                      <th className="p-3 font-medium">Bangladeshi Student Error / Trap</th>
                      <th className="p-3 font-medium">Why Examiners Penalize It</th>
                      <th className="p-3 font-medium">Band 8.5+ Natural Replacement</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-border">
                    {lesson.banglaPitfall.comparisons.map((row, idx) => (
                      <tr key={idx}>
                        <td className="p-3 font-medium text-rose-600 dark:text-rose-400">
                          {row.wrongOrTrap}
                        </td>
                        <td className="p-3 text-muted-foreground">{row.whyOrContext}</td>
                        <td className="p-3 font-medium text-emerald-600 dark:text-emerald-400">
                          {row.band9Fix}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {/* ================= STEP 5: MASTERY GATE (80% DRILL) ================= */}
          {activeStep === 5 && (
            <div className="space-y-6">
              <div>
                <Badge variant="success" className="font-mono tabular-nums">
                  Step 5 of 5 &bull; Mastery Gate (Pass {lesson.masteryGate.passingScorePercent}% to Unlock Next Module)
                </Badge>
                <h2 className="mt-3 text-xl sm:text-2xl font-semibold tracking-[-0.02em] text-foreground">
                  Exit Diagnostic Micro-Drill
                </h2>
              </div>

              <div className="space-y-4">
                {lesson.masteryGate.questions.map((q, qIdx) => {
                  const chosen = selectedAnswers[q.id];
                  return (
                    <div
                      key={q.id}
                      className="p-4 sm:p-5 rounded-xl border border-border bg-surface space-y-3"
                    >
                      <div className="text-xs sm:text-sm font-medium text-foreground leading-relaxed">
                        <span className="font-mono text-muted-foreground mr-1.5">Q{qIdx + 1}.</span>
                        {q.question}
                      </div>

                      <div className="space-y-2">
                        {q.options.map((opt, oIdx) => {
                          const isSelected = chosen === oIdx;
                          const isCorrectOption = q.correctIndex === oIdx;

                          let btnStyle =
                            'border-border bg-background text-muted-foreground hover:bg-muted/60 hover:text-foreground';
                          if (quizSubmitted) {
                            if (isCorrectOption) {
                              btnStyle =
                                'border-emerald-500/40 bg-emerald-500/10 text-emerald-700 dark:text-emerald-300 font-medium';
                            } else if (isSelected && !isCorrectOption) {
                              btnStyle =
                                'border-rose-500/40 bg-rose-500/10 text-rose-700 dark:text-rose-300';
                            }
                          } else if (isSelected) {
                            btnStyle =
                              'border-foreground bg-muted text-foreground font-medium';
                          }

                          return (
                            <button
                              key={oIdx}
                              type="button"
                              onClick={() => {
                                if (!quizSubmitted) {
                                  setSelectedAnswers((p) => ({ ...p, [q.id]: oIdx }));
                                }
                              }}
                              className={cn(
                                'w-full text-left p-3 rounded-lg border text-xs sm:text-sm transition-colors flex items-center justify-between gap-2 cursor-pointer',
                                btnStyle
                              )}
                            >
                              <span>{opt}</span>
                              {quizSubmitted && isCorrectOption && (
                                <CheckCircle2 className="w-4 h-4 text-emerald-500 shrink-0" />
                              )}
                              {quizSubmitted && isSelected && !isCorrectOption && (
                                <XCircle className="w-4 h-4 text-rose-500 shrink-0" />
                              )}
                            </button>
                          );
                        })}
                      </div>

                      {quizSubmitted && (
                        <div className="p-3 rounded-lg border border-border bg-background text-xs text-muted-foreground leading-relaxed">
                          <strong className="text-foreground">Examiner Diagnostic:</strong>{' '}
                          {q.explanation}
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>

              {!quizSubmitted ? (
                <Button
                  type="button"
                  size="lg"
                  onClick={handleGradeMasteryGate}
                  className="w-full"
                >
                  Submit Mastery Gate Answers
                </Button>
              ) : (
                <div
                  className={cn(
                    'p-5 rounded-xl border flex flex-col sm:flex-row items-center justify-between gap-4',
                    passedGate
                      ? 'border-emerald-500/30 bg-emerald-500/10'
                      : 'border-rose-500/30 bg-rose-500/10'
                  )}
                >
                  <div className="space-y-1 text-center sm:text-left">
                    <div className="flex items-center justify-center sm:justify-start gap-2">
                      {passedGate ? (
                        <Trophy className="w-5 h-5 text-emerald-600 dark:text-emerald-400" />
                      ) : (
                        <AlertTriangle className="w-5 h-5 text-rose-600 dark:text-rose-400" />
                      )}
                      <h3 className="text-base font-semibold text-foreground font-mono tabular-nums">
                        {passedGate
                          ? `Lesson Complete! +${lesson.xpReward} Band Mastery XP`
                          : `Score: ${scorePercent}% (Requires ${lesson.masteryGate.passingScorePercent}% to Pass)`}
                      </h3>
                    </div>
                    <p className="text-xs text-muted-foreground">
                      {passedGate
                        ? `You answered ${correctCount}/${totalQuestions} correctly (${scorePercent}%). Next curriculum module is now unlocked!`
                        : 'Review the examiner diagnostics above and retry the Mastery Gate.'}
                    </p>
                  </div>

                  {passedGate ? (
                    nextLesson ? (
                      <Button
                        type="button"
                        onClick={() => router.push(`/academy/${nextLesson.id}`)}
                        className="shrink-0"
                      >
                        <span>Next: Lesson {nextLesson.code}</span>
                        <ArrowRight className="w-4 h-4" />
                      </Button>
                    ) : (
                      <Button
                        type="button"
                        onClick={() => router.push('/academy')}
                        className="shrink-0"
                      >
                        Finish Curriculum
                      </Button>
                    )
                  ) : (
                    <Button
                      type="button"
                      variant="destructive"
                      onClick={() => {
                        setQuizSubmitted(false);
                        setSelectedAnswers({});
                      }}
                      className="shrink-0"
                    >
                      Retry Mastery Gate
                    </Button>
                  )}
                </div>
              )}
            </div>
          )}

          {/* Bottom Step Navigation Footer */}
          <div className="flex items-center justify-between pt-6 border-t border-border">
            <Button
              type="button"
              variant="ghost"
              size="sm"
              disabled={activeStep <= 1}
              onClick={() => handleStepChange(activeStep - 1)}
            >
              &larr; Previous Step
            </Button>

            {activeStep < 5 && (
              <Button
                type="button"
                variant="default"
                size="default"
                onClick={() => handleStepChange(activeStep + 1)}
              >
                <span>Next: {SPRINT_STEPS[activeStep].shortLabel}</span>
                <ArrowRight className="w-4 h-4" />
              </Button>
            )}
          </div>
        </Card>
      </div>
    </div>
  );
}

export default function AcademyLessonSprintPage() {
  return (
    <React.Suspense
      fallback={
        <div className="py-16 text-center text-xs font-mono text-muted-foreground">
          Loading lesson...
        </div>
      }
    >
      <AcademyLessonSprintContent />
    </React.Suspense>
  );
}
