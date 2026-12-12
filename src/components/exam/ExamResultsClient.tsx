'use client';

import React, { useState, useMemo, useEffect, useRef } from 'react';
import Link from 'next/link';
import type { AIWritingEvaluation, AISpeakingEvaluation, ReadingVariant } from '@/lib/types';
import { getMinimumRawForObjectiveBand, roundIeltsBand } from '@/lib/ielts-scoring';
import { getQuestionTypeLabel, getQuestionTypeTip } from '@/lib/question-types';
import type { ReviewItem, ReviewSource } from '@/lib/test-marking';
import { EvidenceQuote, ReviewSourceDialog } from '@/components/exam/ReviewEvidence';
import { BrandLogo } from '@/components/brand/BrandLogo';
import { ThemeToggle } from '@/components/theme/ThemeToggle';
import { Button, buttonVariants } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Tabs, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { NumberPop } from '@/components/motion/NumberPop';
import { burstConfetti } from '@/components/motion/confetti';
import { DEFAULT_TARGET_BAND, normalizeTargetBand } from '@/lib/ielts-metrics';
import {
  Award,
  CheckCircle2,
  XCircle,
  Lightbulb,
  ArrowLeft,
  ChevronDown,
  ChevronUp,
  BookOpen,
  FileCheck,
  Printer,
  Sparkles,
  AlertTriangle,
} from 'lucide-react';

export interface AttemptRecord {
  id: string;
  test_id: string | null;
  module_type: 'reading' | 'listening' | 'writing' | 'speaking';
  band_score: number | null;
  raw_score: number | null;
  completed_at: string;
  user_answers_json: Record<number, string> | null;
  weakness_breakdown_json: Record<
    string,
    { correct?: number; total?: number; percentage?: number; recommendation?: string }
  > | null;
  ai_feedback_json: AIWritingEvaluation | AISpeakingEvaluation | null;
}

export function ExamResultsClient({
  attempt,
  testTitle,
  reviewItems,
  reviewSources = [],
  readingVariant = 'academic',
  answerKeyWithdrawn = false,
}: {
  attempt: AttemptRecord;
  testTitle: string | null;
  /** Reading/Listening answer review, marked on the server. */
  reviewItems: ReviewItem[];
  /** Passages or Listening scripts, for showing where each answer is. */
  reviewSources?: ReviewSource[];
  readingVariant?: ReadingVariant;
  /** The key this attempt was graded against has been withdrawn as unverified. */
  answerKeyWithdrawn?: boolean;
}) {
  const [filterMode, setFilterMode] = useState<'all' | 'incorrect' | 'correct'>('all');
  const [expandedQuestions, setExpandedQuestions] = useState<Record<number, boolean>>({});
  const [viewing, setViewing] = useState<{ source: ReviewSource; evidence?: string; questionNumber: number } | null>(
    null
  );

  const weaknessBreakdown = useMemo(
    () => attempt.weakness_breakdown_json || {},
    [attempt]
  );

  const worstCategories = useMemo(() => {
    const entries = Object.entries(weaknessBreakdown).map(([cat, data]) => ({
      category: cat,
      percentage: Number(data?.percentage || 0),
      recommendation: data?.recommendation || '',
    }));
    entries.sort((a, b) => a.percentage - b.percentage);
    return entries.slice(0, 2);
  }, [weaknessBreakdown]);

  const toggleExpand = (qNum: number) => {
    setExpandedQuestions((prev) => ({
      ...prev,
      [qNum]: !prev[qNum],
    }));
  };

  const band = roundIeltsBand(Number(attempt.band_score || 0));
  const bandRef = useRef<HTMLDivElement>(null);

  // One celebratory burst the first time a result meets the student's target band.
  useEffect(() => {
    if (answerKeyWithdrawn || attempt.band_score === null) return;
    try {
      const key = `ielts-celebrated:${attempt.id}`;
      if (window.localStorage.getItem(key)) return;
      const target = normalizeTargetBand(
        window.localStorage.getItem('ielts-target-band') ?? DEFAULT_TARGET_BAND
      );
      if (band < target) return;
      const t = window.setTimeout(() => {
        window.localStorage.setItem(key, '1');
        const r = bandRef.current?.getBoundingClientRect();
        burstConfetti(r ? { x: r.left + r.width / 2, y: r.top + r.height / 2 } : undefined);
      }, 450);
      return () => window.clearTimeout(t);
    } catch {
      // storage unavailable: skip the celebration
    }
  }, [attempt.id, attempt.band_score, band, answerKeyWithdrawn]);
  const isObjective = attempt.module_type === 'reading' || attempt.module_type === 'listening';
  const nextObjBand = band < 9.0 ? Math.round(Math.min(9.0, band + 0.5) * 10) / 10 : null;
  const nextObjRaw =
    isObjective && nextObjBand !== null
      ? getMinimumRawForObjectiveBand(
          attempt.module_type as 'reading' | 'listening',
          nextObjBand,
          readingVariant
        )
      : null;

  let bandToneClass =
    'border-rose-500/40 bg-rose-500/10 text-rose-700 dark:text-rose-300 print:border-neutral-800 print:text-neutral-900 print:bg-neutral-100';
  if (band >= 7.0) {
    bandToneClass =
      'border-emerald-500/40 bg-emerald-500/10 text-emerald-700 dark:text-emerald-300 print:border-neutral-800 print:text-neutral-900 print:bg-neutral-100';
  } else if (band >= 5.5) {
    bandToneClass =
      'border-amber-500/40 bg-amber-500/10 text-amber-700 dark:text-amber-300 print:border-neutral-800 print:text-neutral-900 print:bg-neutral-100';
  }

  const aiWriting =
    attempt.module_type === 'writing' && attempt.ai_feedback_json
      ? (attempt.ai_feedback_json as AIWritingEvaluation)
      : null;

  // Task 1 is marked on Task Achievement, Task 2 on Task Response.
  const writingTaskNumber =
    attempt.module_type === 'writing'
      ? Number((attempt.user_answers_json as { taskNumber?: unknown } | null)?.taskNumber)
      : null;
  const taskCriterionLabel = writingTaskNumber === 1 ? 'Task Achievement' : 'Task Response';

  const aiSpeaking =
    attempt.module_type === 'speaking' && attempt.ai_feedback_json
      ? (attempt.ai_feedback_json as AISpeakingEvaluation)
      : null;

  const completedDate = new Date(attempt.completed_at);

  return (
    <div className="min-h-screen bg-background text-foreground print:bg-white print:text-black">
      {/* Top Interactive Navigation (Hidden on Print) */}
      <header className="sticky top-0 z-30 border-b border-border bg-background/85 backdrop-blur-md print:hidden">
        <div className="mx-auto flex h-14 max-w-5xl items-center justify-between gap-3 px-4 sm:px-6 lg:px-8">
          <div className="flex items-center gap-3 min-w-0">
            <Link
              href="/dashboard"
              className={buttonVariants({ variant: 'ghost', size: 'sm', className: 'gap-1.5 px-2' })}
            >
              <ArrowLeft className="h-4 w-4" />
              <span className="hidden sm:inline">Dashboard</span>
            </Link>
            <span className="h-4 w-px bg-border" aria-hidden="true" />
            <BrandLogo variant="compact" />
            <span className="hidden md:inline truncate text-xs text-muted-foreground font-medium">
              {testTitle || `${attempt.module_type.toUpperCase()} Mock Assessment`}
            </span>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <Button
              type="button"
              variant="outline"
              size="sm"
              className="gap-1.5"
              onClick={() => window.print()}
            >
              <Printer className="h-3.5 w-3.5" />
              <span>Print Report</span>
            </Button>
            <ThemeToggle variant="icon" />
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-5xl space-y-6 px-4 py-8 sm:px-6 lg:px-8 print:max-w-none print:px-0 print:py-2">
        {/* Print-only practice report masthead */}
        <div className="hidden print:flex items-center justify-between border-b-2 border-neutral-900 pb-4 mb-4">
          <div>
            <div className="text-base font-bold tracking-tight text-neutral-900">
              IELTS MASTER BD — PRACTICE SCORE REPORT (NOT AN OFFICIAL IELTS RESULT)
            </div>
            <div className="text-xs text-neutral-600 font-mono">
              Ref: {attempt.id.slice(0, 8).toUpperCase()} · Module: {attempt.module_type.toUpperCase()}
            </div>
          </div>
          <div className="text-right text-xs font-mono text-neutral-700">
            <div>Date: {completedDate.toLocaleDateString()}</div>
            <div>Time: {completedDate.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</div>
          </div>
        </div>

        {answerKeyWithdrawn && (
          <div
            role="alert"
            className="flex items-start gap-3 rounded-lg border border-amber-500/40 bg-amber-500/10 p-4 text-sm text-amber-900 dark:text-amber-200 print:border-neutral-400 print:text-neutral-900"
          >
            <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0" />
            <p className="leading-relaxed">
              <strong>This score isn&apos;t reliable.</strong> The answer key it was marked against
              was withdrawn because it hadn&apos;t been checked against the printed book. The score
              is left out of your dashboard band and weakness analysis.
            </p>
          </div>
        )}

        {/* SCORE HERO CARD */}
        <Card className="print:border-neutral-300 print:shadow-none print:break-inside-avoid">
          <CardContent className="flex flex-col items-center justify-between gap-6 p-6 sm:p-8 md:flex-row">
            <div className="space-y-2 text-center md:text-left">
              <Badge variant="outline" className="gap-1.5 font-mono uppercase tracking-wider text-[11px] print:border-neutral-400">
                <Award className="h-3 w-3" />
                <span>IELTS {attempt.module_type.toUpperCase()} Assessment Report</span>
              </Badge>
              <h1 className="text-2xl sm:text-3xl font-semibold tracking-tight text-foreground print:text-black">
                {testTitle || 'Practice Test Score'}
              </h1>
              <p className="font-mono text-xs text-muted-foreground print:text-neutral-600">
                Completed on {completedDate.toLocaleDateString()} at{' '}
                {completedDate.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
              </p>
            </div>

            <div className="flex items-stretch gap-3 shrink-0">
              <div
                ref={bandRef}
                className={`flex min-w-[120px] flex-col items-center justify-center rounded-xl border px-5 py-4 ${bandToneClass}`}
              >
                <span className="font-mono text-[10px] font-semibold uppercase tracking-wider opacity-80">
                  Band Score
                </span>
                <NumberPop
                  value={band.toFixed(1)}
                  delay={150}
                  className="mt-1 font-mono text-4xl sm:text-5xl font-semibold tracking-tight"
                />
              </div>

              {attempt.raw_score !== null && attempt.raw_score !== undefined && (
                <div className="flex min-w-[112px] flex-col items-center justify-center rounded-xl border border-border bg-surface px-5 py-4 print:border-neutral-300 print:bg-neutral-50">
                  <span className="font-mono text-[10px] font-semibold uppercase tracking-wider text-muted-foreground print:text-neutral-600">
                    Raw Score
                  </span>
                  <span className="mt-1 font-mono tabular-nums text-3xl sm:text-4xl font-semibold tracking-tight text-foreground print:text-black">
                    <NumberPop value={attempt.raw_score} delay={300} />
                    <span className="text-sm font-normal text-muted-foreground">
                      /{reviewItems.length || 40}
                    </span>
                  </span>
                  {nextObjBand !== null && nextObjRaw !== null && nextObjRaw > Number(attempt.raw_score) && (
                    <span className="mt-1 font-mono tabular-nums text-[10px] text-muted-foreground print:hidden">
                      Next {nextObjBand.toFixed(1)}: {nextObjRaw}/40
                    </span>
                  )}
                </div>
              )}
            </div>
          </CardContent>
        </Card>

        {/* AI WRITING EVALUATION VIEW */}
        {aiWriting && (
          <div className="space-y-6">
            <div className="grid grid-cols-2 gap-4 md:grid-cols-4">
              {(
                [
                  { label: taskCriterionLabel, metric: aiWriting.taskResponse },
                  { label: 'Coherence & Cohesion', metric: aiWriting.coherenceCohesion },
                  { label: 'Lexical Resource', metric: aiWriting.lexicalResource },
                  { label: 'Grammatical Range', metric: aiWriting.grammaticalRange },
                ] as const
              ).map((item) => (
                <Card key={item.label} className="print:border-neutral-300 print:shadow-none print:break-inside-avoid">
                  <CardContent className="p-4 space-y-2">
                    <span className="block font-mono text-[10px] font-semibold uppercase tracking-wider text-muted-foreground">
                      {item.label}
                    </span>
                    <div className="font-mono tabular-nums text-2xl font-semibold text-foreground print:text-black">
                      {item.metric?.band?.toFixed(1) || 'N/A'}
                    </div>
                    <p className="text-xs text-muted-foreground leading-relaxed">
                      {item.metric?.feedback}
                    </p>
                  </CardContent>
                </Card>
              ))}
            </div>

            {aiWriting.sentenceCorrections && aiWriting.sentenceCorrections.length > 0 && (
              <Card className="print:border-neutral-300 print:shadow-none">
                <CardHeader className="border-b border-border pb-4">
                  <CardTitle className="flex items-center gap-2 text-base">
                    <FileCheck className="h-4 w-4 text-emerald-600 dark:text-emerald-400" />
                    <span>Sentence Corrections (Diff View)</span>
                  </CardTitle>
                  <CardDescription>
                    Line-by-line examiner revisions comparing original phrasing against Band 8+ accuracy.
                  </CardDescription>
                </CardHeader>
                <CardContent className="space-y-3 p-5">
                  {aiWriting.sentenceCorrections.map((sc, idx) => (
                    <div
                      key={idx}
                      className="overflow-hidden rounded-lg border border-border bg-surface text-xs print:border-neutral-300 print:break-inside-avoid"
                    >
                      <div className="flex items-start gap-2.5 border-l-2 border-l-rose-500 bg-rose-500/10 px-3.5 py-2 font-mono text-rose-800 dark:text-rose-300 print:bg-neutral-50 print:text-neutral-700">
                        <span className="select-none font-bold text-rose-600 dark:text-rose-400">-</span>
                        <span className="leading-relaxed">{sc.original}</span>
                      </div>
                      <div className="flex items-start gap-2.5 border-l-2 border-l-emerald-500 bg-emerald-500/10 px-3.5 py-2 font-mono text-emerald-800 dark:text-emerald-300 print:bg-white print:text-black">
                        <span className="select-none font-bold text-emerald-600 dark:text-emerald-400">+</span>
                        <span className="leading-relaxed">{sc.corrected}</span>
                      </div>
                      <div className="border-t border-border bg-card px-3.5 py-2 text-xs text-muted-foreground">
                        <span className="font-mono font-semibold text-foreground">Reason: </span>
                        {sc.reason}
                      </div>
                    </div>
                  ))}
                </CardContent>
              </Card>
            )}

            {aiWriting.vocabularyUpgrades && aiWriting.vocabularyUpgrades.length > 0 && (
              <Card className="print:border-neutral-300 print:shadow-none print:break-inside-avoid">
                <CardHeader className="border-b border-border pb-4">
                  <CardTitle className="flex items-center gap-2 text-base">
                    <Sparkles className="h-4 w-4 text-foreground" />
                    <span>Lexical Resource Upgrades</span>
                  </CardTitle>
                </CardHeader>
                <CardContent className="grid grid-cols-1 gap-3 p-5 sm:grid-cols-2">
                  {aiWriting.vocabularyUpgrades.map((vu, idx) => (
                    <div key={idx} className="rounded-lg border border-border bg-surface p-3 text-xs space-y-1">
                      <div className="flex items-center gap-2 font-mono">
                        <span className="text-rose-600 dark:text-rose-400 line-through">{vu.basicWord}</span>
                        <span className="text-muted-foreground">&rarr;</span>
                        <span className="font-semibold text-emerald-600 dark:text-emerald-400">{vu.band8Alternative}</span>
                      </div>
                      <p className="text-muted-foreground italic">{vu.contextExample}</p>
                    </div>
                  ))}
                </CardContent>
              </Card>
            )}

            {aiWriting.modelBand8Essay && (
              <Card className="print:border-neutral-300 print:shadow-none">
                <CardHeader className="border-b border-border pb-4">
                  <CardTitle className="flex items-center gap-2 text-base">
                    <BookOpen className="h-4 w-4 text-foreground" />
                    <span>Band 8.0+ Model Answer</span>
                  </CardTitle>
                </CardHeader>
                <CardContent className="p-5">
                  <div className="whitespace-pre-wrap rounded-lg border border-border bg-surface p-4 text-sm leading-relaxed text-foreground print:bg-white print:text-black">
                    {aiWriting.modelBand8Essay}
                  </div>
                </CardContent>
              </Card>
            )}
          </div>
        )}

        {/* AI SPEAKING EVALUATION VIEW */}
        {aiSpeaking && (
          <div className="space-y-6">
            <div className="grid grid-cols-2 gap-4 md:grid-cols-4">
              {(
                [
                  { label: 'Fluency & Coherence', metric: aiSpeaking.fluencyCoherence },
                  { label: 'Lexical Resource', metric: aiSpeaking.lexicalResource },
                  { label: 'Grammatical Range', metric: aiSpeaking.grammaticalRange },
                  { label: 'Pronunciation', metric: aiSpeaking.pronunciation },
                ] as const
              ).map((item) => (
                <Card key={item.label} className="print:border-neutral-300 print:shadow-none print:break-inside-avoid">
                  <CardContent className="p-4 space-y-2">
                    <span className="block font-mono text-[10px] font-semibold uppercase tracking-wider text-muted-foreground">
                      {item.label}
                    </span>
                    <div className="font-mono tabular-nums text-2xl font-semibold text-foreground print:text-black">
                      {item.metric?.band?.toFixed(1) || 'N/A'}
                    </div>
                    <p className="text-xs text-muted-foreground leading-relaxed">
                      {item.metric?.feedback}
                    </p>
                  </CardContent>
                </Card>
              ))}
            </div>

            {aiSpeaking.fillerWordsDetected && aiSpeaking.fillerWordsDetected.length > 0 && (
              <Card className="print:border-neutral-300 print:shadow-none print:break-inside-avoid">
                <CardContent className="p-5 space-y-2.5">
                  <h4 className="font-mono text-xs font-semibold uppercase tracking-wider text-amber-600 dark:text-amber-400">
                    Filler Words Detected
                  </h4>
                  <div className="flex flex-wrap gap-2">
                    {aiSpeaking.fillerWordsDetected.map((w, idx) => (
                      <Badge key={idx} variant="warning" className="font-mono">
                        {w}
                      </Badge>
                    ))}
                  </div>
                </CardContent>
              </Card>
            )}

            {aiSpeaking.modelAnswerExcerpt && (
              <Card className="print:border-neutral-300 print:shadow-none">
                <CardHeader className="border-b border-border pb-4">
                  <CardTitle className="flex items-center gap-2 text-base">
                    <BookOpen className="h-4 w-4 text-foreground" />
                    <span>Band 8.5+ Spoken Model Excerpt</span>
                  </CardTitle>
                </CardHeader>
                <CardContent className="p-5">
                  <div className="whitespace-pre-wrap rounded-lg border border-border bg-surface p-4 text-sm leading-relaxed text-foreground">
                    {aiSpeaking.modelAnswerExcerpt}
                  </div>
                </CardContent>
              </Card>
            )}
          </div>
        )}

        {/* WEAKNESS BREAKDOWN */}
        {Object.keys(weaknessBreakdown).length > 0 && (
          <Card className="print:border-neutral-300 print:shadow-none print:break-inside-avoid">
            <CardHeader className="border-b border-border pb-4">
              <CardTitle className="flex items-center gap-2 text-base">
                <Award className="h-4 w-4 text-foreground" />
                <span>Question Category Accuracy Breakdown</span>
              </CardTitle>
              <CardDescription>
                Accuracy grouped by IELTS question type.
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-5 p-6">
              {Object.entries(weaknessBreakdown).map(([category, info]) => {
                const pct = Number(info?.percentage || 0);
                let barColor = 'bg-rose-500';
                let textColor = 'text-rose-600 dark:text-rose-400';
                if (pct >= 80) {
                  barColor = 'bg-emerald-500';
                  textColor = 'text-emerald-600 dark:text-emerald-400';
                } else if (pct >= 60) {
                  barColor = 'bg-amber-500';
                  textColor = 'text-amber-600 dark:text-amber-400';
                }

                return (
                  <div key={category} className="space-y-2">
                    <div className="flex items-center justify-between text-xs font-medium">
                      <span className="font-mono uppercase tracking-wider text-foreground">
                        {category}{' '}
                        <span className="tabular-nums text-muted-foreground">
                          ({info?.correct || 0}/{info?.total || 0})
                        </span>
                      </span>
                      <span className={`font-mono tabular-nums font-semibold ${textColor}`}>
                        {pct}% Accuracy
                      </span>
                    </div>

                    <div className="h-2 w-full overflow-hidden rounded-full bg-muted print:border print:border-neutral-300">
                      <div
                        className={`${barColor} h-2 rounded-full transition-all duration-500 print:bg-neutral-800`}
                        style={{ width: `${pct}%` }}
                      />
                    </div>

                    {info?.recommendation && (
                      <p className="text-xs italic text-muted-foreground">{info.recommendation}</p>
                    )}
                  </div>
                );
              })}
            </CardContent>
          </Card>
        )}

        {/* HOW TO IMPROVE STUDY GUIDE */}
        {worstCategories.length > 0 && (
          <Card className="print:border-neutral-300 print:shadow-none print:break-inside-avoid">
            <CardHeader className="border-b border-border pb-4">
              <CardTitle className="flex items-center gap-2 text-base">
                <Lightbulb className="h-4 w-4 text-amber-600 dark:text-amber-400" />
                <span>Targeted Study Guide: Priority Focus Areas</span>
              </CardTitle>
              <CardDescription>
                Highest-impact question types where targeted drills will lift your band fastest.
              </CardDescription>
            </CardHeader>
            <CardContent className="grid grid-cols-1 gap-4 p-6 md:grid-cols-2">
              {worstCategories.map((item) => (
                <div
                  key={item.category}
                  className="space-y-2 rounded-lg border border-border bg-surface p-4"
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-xs font-semibold text-foreground">
                      {getQuestionTypeLabel(item.category)}
                    </span>
                    <Badge variant="destructive" className="font-mono tabular-nums">
                      {item.percentage}% accuracy
                    </Badge>
                  </div>
                  <p className="text-xs leading-relaxed text-muted-foreground">
                    {getQuestionTypeTip(item.category)}
                  </p>
                </div>
              ))}
            </CardContent>
          </Card>
        )}

        {/* FULL QUESTION REVIEW TABLE */}
        {reviewItems.length > 0 && (
          <Card className="print:border-neutral-300 print:shadow-none">
            <CardHeader className="flex flex-col gap-4 border-b border-border pb-4 sm:flex-row sm:items-center sm:justify-between">
              <div>
                <CardTitle className="flex items-center gap-2 text-base">
                  <CheckCircle2 className="h-4 w-4 text-emerald-600 dark:text-emerald-400" />
                  <span>Comprehensive Question Analysis</span>
                </CardTitle>
                <CardDescription>
                  Compare your submitted answers against acceptable keys and explanations.
                </CardDescription>
              </div>

              <div className="print:hidden">
                <Tabs
                  value={filterMode}
                  onValueChange={(value) =>
                    setFilterMode(value as 'all' | 'incorrect' | 'correct')
                  }
                >
                  <TabsList>
                    <TabsTrigger value="all" className="font-mono tabular-nums">
                      All ({reviewItems.length})
                    </TabsTrigger>
                    <TabsTrigger value="incorrect">Incorrect</TabsTrigger>
                    <TabsTrigger value="correct">Correct</TabsTrigger>
                  </TabsList>
                </Tabs>
              </div>
            </CardHeader>

            <CardContent className="space-y-3 p-5 sm:p-6">
              {reviewItems
                .filter((q) => {
                  if (filterMode === 'incorrect') return !q.isCorrect;
                  if (filterMode === 'correct') return q.isCorrect;
                  return true;
                })
                .map((q) => {
                  const uAns = q.userAnswer;
                  const isCorrect = q.isCorrect;
                  const isExpanded = Boolean(expandedQuestions[q.questionNumber]);

                  return (
                    <div
                      key={q.questionNumber}
                      className={`overflow-hidden rounded-lg border transition-colors print:break-inside-avoid ${
                        isCorrect
                          ? 'border-border bg-surface/50'
                          : 'border-rose-500/30 bg-rose-500/5'
                      }`}
                    >
                      <button
                        type="button"
                        onClick={() => toggleExpand(q.questionNumber)}
                        aria-expanded={isExpanded}
                        className="flex w-full items-center justify-between gap-3 p-4 text-left hover:bg-accent/50 transition-colors"
                      >
                        <div className="flex min-w-0 items-center gap-3">
                          <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-md border border-border bg-card font-mono tabular-nums text-xs font-semibold text-foreground">
                            {q.questionNumber}
                          </span>
                          <Badge variant="outline" className="hidden shrink-0 text-[10px] sm:inline-flex">
                            {getQuestionTypeLabel(q.category)}
                          </Badge>
                          <p className="truncate text-xs sm:text-sm text-foreground">
                            {q.prompt}
                          </p>
                        </div>

                        <div className="flex shrink-0 items-center gap-2.5">
                          {isCorrect ? (
                            <Badge variant="success" className="gap-1">
                              <CheckCircle2 className="h-3 w-3" />
                              <span>Correct</span>
                            </Badge>
                          ) : (
                            <Badge variant="destructive" className="gap-1">
                              <XCircle className="h-3 w-3" />
                              <span>Incorrect</span>
                            </Badge>
                          )}
                          {isExpanded ? (
                            <ChevronUp className="h-4 w-4 text-muted-foreground print:hidden" />
                          ) : (
                            <ChevronDown className="h-4 w-4 text-muted-foreground print:hidden" />
                          )}
                        </div>
                      </button>

                      {isExpanded && (
                        <div className="space-y-3 border-t border-border bg-card px-4 pb-4 pt-3 text-xs">
                          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                            <div className="rounded-lg border border-border bg-surface p-3">
                              <span className="mb-1 block font-mono text-[11px] font-medium uppercase tracking-wider text-muted-foreground">
                                Your Answer
                              </span>
                              <span
                                className={
                                  uAns
                                    ? isCorrect
                                      ? 'font-mono font-semibold text-emerald-600 dark:text-emerald-400'
                                      : 'font-mono font-semibold text-rose-600 dark:text-rose-400'
                                    : 'italic text-muted-foreground'
                                }
                              >
                                {uAns || '(Blank / Not answered)'}
                              </span>
                            </div>

                            <div className="rounded-lg border border-border bg-surface p-3">
                              <span className="mb-1 block font-mono text-[11px] font-medium uppercase tracking-wider text-muted-foreground">
                                Acceptable Answer(s)
                              </span>
                              <span className="font-mono font-semibold text-emerald-600 dark:text-emerald-400">
                                {q.correctAnswerText || 'N/A'}
                              </span>
                            </div>
                          </div>

                          {q.wordLimit && (
                            <p
                              className={
                                q.overWordLimit
                                  ? 'rounded-lg border border-amber-500/40 bg-amber-500/10 p-3 leading-relaxed text-amber-800 dark:text-amber-300'
                                  : 'leading-relaxed text-muted-foreground'
                              }
                            >
                              {q.overWordLimit
                                ? `Your answer has the right words but is longer than the limit (${q.wordLimit}), so it is marked wrong, as in the real test.`
                                : `Word limit: ${q.wordLimit}.`}
                            </p>
                          )}

                          {q.evidence && (
                            <EvidenceQuote
                              evidence={q.evidence}
                              source={reviewSources.find((s) => s.sectionNumber === q.sectionNumber)}
                              onShow={() => {
                                const source = reviewSources.find((s) => s.sectionNumber === q.sectionNumber);
                                if (source) setViewing({ source, evidence: q.evidence, questionNumber: q.questionNumber });
                              }}
                            />
                          )}

                          {q.explanation && (
                            <div className="rounded-lg border border-border bg-surface p-3">
                              <span className="mb-1 block font-mono text-[11px] font-medium uppercase tracking-wider text-foreground">
                                Explanation &amp; Reference
                              </span>
                              <p className="whitespace-pre-line leading-relaxed text-muted-foreground">
                                {q.explanation}
                              </p>
                            </div>
                          )}
                        </div>
                      )}
                    </div>
                  );
                })}
            </CardContent>
          </Card>
        )}

        <ReviewSourceDialog
          source={viewing?.source ?? null}
          evidence={viewing?.evidence}
          questionNumber={viewing?.questionNumber}
          onClose={() => setViewing(null)}
        />
      </main>
    </div>
  );
}
