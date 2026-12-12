'use client';

import React, { useState, useSyncExternalStore } from 'react';
import { useRouter } from 'next/navigation';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
} from '@/components/ui/select';
import { ConfirmDialog } from '@/components/ui/confirm-dialog';
import { appToast } from '@/components/ui/toast';
import {
  BookOpen,
  CheckCircle2,
  HelpCircle,
  Sparkles,
  Loader2,
  Trash2,
} from 'lucide-react';
import { ShimmerText } from '@/components/motion/ShimmerText';

const CAMBRIDGE_BOOKS = [19, 18, 17, 16, 15];
const CAMBRIDGE_TESTS = [1, 2, 3, 4];
const MODULES: Array<'Reading' | 'Listening'> = ['Reading', 'Listening'];

const EMPTY_DRAFT: Record<number, string> = {};
const DRAFT_CHANGE_EVENT = 'ielts-cambridge-draft-change';
let cachedDraftKey = '';
let cachedRawJson: string | null = null;
let cachedParsedDraft: Record<number, string> = EMPTY_DRAFT;

function subscribeCambridgeDraft(callback: () => void) {
  const onCustom = () => callback();
  const onStorage = (e: StorageEvent) => {
    if (!e.key || e.key.startsWith('ielts-cambridge-draft-')) {
      callback();
    }
  };
  window.addEventListener(DRAFT_CHANGE_EVENT, onCustom);
  window.addEventListener('storage', onStorage);
  return () => {
    window.removeEventListener(DRAFT_CHANGE_EVENT, onCustom);
    window.removeEventListener('storage', onStorage);
  };
}

function readCambridgeDraftSnapshot(storageKey: string): Record<number, string> {
  try {
    const raw = window.localStorage.getItem(storageKey);
    if (storageKey === cachedDraftKey && raw === cachedRawJson) {
      return cachedParsedDraft;
    }
    cachedDraftKey = storageKey;
    cachedRawJson = raw;
    if (!raw) {
      cachedParsedDraft = EMPTY_DRAFT;
      return cachedParsedDraft;
    }
    const parsed = JSON.parse(raw) as Record<number, string>;
    if (parsed && typeof parsed === 'object' && !Array.isArray(parsed)) {
      cachedParsedDraft = parsed;
      return cachedParsedDraft;
    }
  } catch {
    // ignore storage errors
  }
  cachedParsedDraft = EMPTY_DRAFT;
  return cachedParsedDraft;
}

function writeCambridgeDraft(storageKey: string, next: Record<number, string>) {
  try {
    if (Object.keys(next).length === 0) {
      window.localStorage.removeItem(storageKey);
      cachedDraftKey = storageKey;
      cachedRawJson = null;
      cachedParsedDraft = EMPTY_DRAFT;
    } else {
      const serialized = JSON.stringify(next);
      window.localStorage.setItem(storageKey, serialized);
      cachedDraftKey = storageKey;
      cachedRawJson = serialized;
      cachedParsedDraft = next;
    }
    window.dispatchEvent(new Event(DRAFT_CHANGE_EVENT));
  } catch {
    // ignore storage errors
  }
}

export default function CambridgeGraderPage() {
  const router = useRouter();

  const [book, setBook] = useState<number>(18);
  const [testNum, setTestNum] = useState<number>(1);
  const [moduleType, setModuleType] = useState<'Reading' | 'Listening'>('Reading');
  const [isSubmitting, setIsSubmitting] = useState<boolean>(false);
  const [statusMessage, setStatusMessage] = useState<string | null>(null);
  const [confirmClearOpen, setConfirmClearOpen] = useState<boolean>(false);

  const draftStorageKey = `ielts-cambridge-draft-${book}-${testNum}-${moduleType.toLowerCase()}`;
  const answers = useSyncExternalStore(
    subscribeCambridgeDraft,
    () => readCambridgeDraftSnapshot(draftStorageKey),
    () => EMPTY_DRAFT
  );

  const handleAnswerChange = (qNum: number, value: string) => {
    writeCambridgeDraft(draftStorageKey, {
      ...answers,
      [qNum]: value,
    });
  };

  const handleConfirmClearAll = () => {
    writeCambridgeDraft(draftStorageKey, {});
    setConfirmClearOpen(false);
    appToast.info('Answer sheet cleared', 'All 40 response fields have been reset.');
  };

  const handleGradeAndAnalyze = async () => {
    const filledCount = Object.values(answers).filter((a) => a && a.trim() !== '').length;
    if (filledCount === 0) {
      appToast.warning('No answers entered', 'Please fill in at least one answer before grading.');
      return;
    }

    try {
      setIsSubmitting(true);
      setStatusMessage('Locating official answer key and grading answers...');

      const response = await fetch('/api/grade-objective', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          cambridgeBook: book,
          cambridgeTestNum: testNum,
          moduleType: moduleType.toLowerCase(),
          userAnswers: answers,
        }),
      });

      const result = await response.json();
      if (!response.ok || !result.attemptId || !result.testId) {
        throw new Error(result.error || 'Failed to grade Cambridge test.');
      }

      writeCambridgeDraft(draftStorageKey, {});
      appToast.success('Test graded successfully', 'Opening your Test Report Form...');
      router.push(`/exam/${result.testId}/results/${result.attemptId}`);
    } catch (err: unknown) {
      const message = err instanceof Error ? err.message : 'Failed to grade Cambridge test.';
      appToast.error('Grading Error', message);
      setIsSubmitting(false);
      setStatusMessage(null);
    }
  };

  const answeredCount = Object.values(answers).filter((a) => a && a.trim() !== '').length;
  const progressPct = Math.round((answeredCount / 40) * 100);

  return (
    <div className="mx-auto max-w-6xl space-y-8 pb-12">
      {/* Header */}
      <div className="space-y-2 border-b border-border pb-6">
        <Badge variant="secondary" className="gap-1.5 font-mono uppercase tracking-wider text-[11px]">
          <BookOpen className="h-3 w-3" />
          Cambridge Companion Grader
        </Badge>
        <h1 className="text-2xl sm:text-3xl font-semibold tracking-tight text-foreground">
          Grade Practice from Physical Cambridge Books
        </h1>
        <p className="max-w-3xl text-sm text-muted-foreground">
          Completed a paper test in Cambridge IELTS 15–19? Key in your 40 answers below for instant band conversion, item-by-item review, and question-type weakness analytics.
        </p>
      </div>

      {/* Legal Disclaimer Notice */}
      <Card className="border-amber-500/30 bg-amber-500/5">
        <CardContent className="flex items-start gap-3 p-4">
          <HelpCircle className="mt-0.5 h-4 w-4 shrink-0 text-amber-600 dark:text-amber-400" />
          <p className="text-xs leading-relaxed text-muted-foreground">
            <span className="font-semibold text-foreground">Companion Notice:</span> You need your own physical Cambridge IELTS book (15–19). We never host pirated copyrighted reading passages or audio files—this tool solely grades your objective answer sheet against official keys.
          </p>
        </CardContent>
      </Card>

      {/* Selectors Card */}
      <Card>
        <CardHeader className="pb-4">
          <CardTitle className="text-base">Select Cambridge Paper</CardTitle>
          <CardDescription>
            Choose the book volume, test number, and module matching your answer sheet.
          </CardDescription>
        </CardHeader>
        <CardContent className="pt-0 space-y-5">
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
            <div className="space-y-1.5">
              <label className="block text-[11px] font-medium uppercase tracking-wider text-muted-foreground">
                Cambridge Book
              </label>
              <Select
                value={String(book)}
                onValueChange={(value) => {
                  if (value) setBook(Number(value));
                }}
              >
                <SelectTrigger className="w-full">
                  Cambridge IELTS {book}
                </SelectTrigger>
                <SelectContent>
                  {CAMBRIDGE_BOOKS.map((b) => (
                    <SelectItem key={b} value={String(b)}>
                      Cambridge IELTS {b}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-1.5">
              <label className="block text-[11px] font-medium uppercase tracking-wider text-muted-foreground">
                Test Number
              </label>
              <Select
                value={String(testNum)}
                onValueChange={(value) => {
                  if (value) setTestNum(Number(value));
                }}
              >
                <SelectTrigger className="w-full">Test {testNum}</SelectTrigger>
                <SelectContent>
                  {CAMBRIDGE_TESTS.map((t) => (
                    <SelectItem key={t} value={String(t)}>
                      Test {t}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-1.5">
              <label className="block text-[11px] font-medium uppercase tracking-wider text-muted-foreground">
                Module
              </label>
              <Select
                value={moduleType}
                onValueChange={(value) => {
                  if (value) setModuleType(value as 'Reading' | 'Listening');
                }}
              >
                <SelectTrigger className="w-full">{moduleType}</SelectTrigger>
                <SelectContent>
                  {MODULES.map((m) => (
                    <SelectItem key={m} value={m}>
                      {m}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-3 border-t border-border pt-4 text-xs">
            <div className="flex flex-wrap items-center gap-3 text-muted-foreground">
              <span>
                Selected:{' '}
                <span className="font-medium text-foreground">
                  Cambridge {book} · Test {testNum} ({moduleType})
                </span>
              </span>
              <Badge variant="outline" className="font-mono tabular-nums">
                {answeredCount}/40 ({progressPct}%)
              </Badge>
            </div>

            {answeredCount > 0 && (
              <Button
                type="button"
                variant="ghost"
                size="xs"
                className="gap-1.5 text-destructive hover:text-destructive"
                onClick={() => setConfirmClearOpen(true)}
              >
                <Trash2 className="h-3.5 w-3.5" />
                <span>Clear All</span>
              </Button>
            )}
          </div>
        </CardContent>
      </Card>

      {/* 4x10 Question Inputs Grid */}
      <Card>
        <CardHeader className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between border-b border-border pb-4">
          <div>
            <CardTitle className="flex items-center gap-2 text-base">
              <CheckCircle2 className="h-4 w-4 text-emerald-600 dark:text-emerald-400" />
              <span>Answer Sheet (Questions 1–40)</span>
            </CardTitle>
            <CardDescription className="mt-1">
              Use <kbd className="rounded border border-border bg-muted px-1 py-0.5 font-mono text-[10px] text-foreground">Tab</kbd> to advance rapidly between answer inputs.
            </CardDescription>
          </div>
          <span className="font-mono tabular-nums text-xs text-muted-foreground">
            {answeredCount} of 40 entered
          </span>
        </CardHeader>

        <CardContent className="p-5 sm:p-6 space-y-6">
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {Array.from({ length: 4 }, (_, colIdx) => {
              const startQ = colIdx * 10 + 1;
              const endQ = (colIdx + 1) * 10;

              return (
                <div
                  key={colIdx}
                  className="space-y-3 rounded-lg border border-border bg-surface p-3.5"
                >
                  <div className="border-b border-border pb-1.5 font-mono text-[11px] font-medium uppercase tracking-wider text-muted-foreground">
                    Questions {startQ} – {endQ}
                  </div>

                  <div className="space-y-2">
                    {Array.from({ length: 10 }, (_, rowIdx) => {
                      const qNum = startQ + rowIdx;
                      const val = answers[qNum] || '';
                      const hasValue = val.trim().length > 0;

                      return (
                        <div key={qNum} className="flex items-center gap-2">
                          <span className="w-7 shrink-0 text-right font-mono tabular-nums text-xs text-muted-foreground">
                            {String(qNum).padStart(2, '0')}
                          </span>
                          <input
                            type="text"
                            value={val}
                            onChange={(e) => handleAnswerChange(qNum, e.target.value)}
                            placeholder="Answer"
                            className={`h-8 flex-1 rounded-md border px-2.5 text-xs text-foreground bg-background placeholder:text-muted-foreground/60 transition-colors focus:outline-none focus:ring-1 focus:ring-ring ${
                              hasValue ? 'border-foreground/30 font-medium' : 'border-input'
                            }`}
                          />
                        </div>
                      );
                    })}
                  </div>
                </div>
              );
            })}
          </div>

          <div className="flex flex-col items-center justify-between gap-4 border-t border-border pt-4 sm:flex-row">
            <div className="text-xs text-muted-foreground">
              {statusMessage ? (
                <span className="flex items-center gap-2 font-medium text-foreground">
                  <Loader2 className="h-3.5 w-3.5 animate-spin" />
                  <span>{statusMessage}</span>
                </span>
              ) : (
                <span>Verify spelling, plurals, and strict word limits before scoring.</span>
              )}
            </div>

            <Button
              type="button"
              size="lg"
              loading={isSubmitting}
              disabled={isSubmitting || answeredCount === 0}
              onClick={handleGradeAndAnalyze}
              className="w-full sm:w-auto gap-2"
            >
              {!isSubmitting && <Sparkles className="h-4 w-4" />}
              {isSubmitting ? (
                <ShimmerText>Grading Answers…</ShimmerText>
              ) : (
                <span>Grade &amp; Analyze Performance</span>
              )}
            </Button>
          </div>
        </CardContent>
      </Card>

      {/* Clear All Confirmation Modal */}
      <ConfirmDialog
        open={confirmClearOpen}
        onOpenChange={setConfirmClearOpen}
        title="Clear All Entered Answers?"
        description={`This will erase all ${answeredCount} entered response${answeredCount === 1 ? '' : 's'} for Cambridge ${book} Test ${testNum}. You cannot undo this action.`}
        confirmLabel="Clear Answers"
        cancelLabel="Keep Answers"
        variant="destructive"
        onConfirm={handleConfirmClearAll}
      />
    </div>
  );
}
