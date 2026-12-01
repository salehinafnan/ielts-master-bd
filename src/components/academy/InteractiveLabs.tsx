'use client';

import React, { useState, useRef, useEffect, useMemo, useSyncExternalStore } from 'react';
import {
  InteractiveLabType,
  TOP_10_LETHAL_SPELLINGS,
} from '@/lib/curriculum-data';
import { BANNED_CLICHES_DICTIONARY } from '@/lib/banned-cliches';
import {
  SAMPLE_WPM_SENTENCE,
  TYPING_TARGET_WPM,
  TYPING_TARGET_ACCURACY,
  MIN_VALID_PB_ACCURACY,
  WPM_STABILIZATION_MS,
  MAX_EXTRA_CHARS_PER_WORD,
  KeystrokeTallies,
  WordEvaluation,
  sanitizeTypingInput,
  isWordAtExtraCharLimit,
  extractTypedKeystrokeDelta,
  isTypingBenchmarkComplete,
  computeTypingMetrics,
} from '@/lib/typing-metrics';
import { useAcademyStore, useAcademyHydrated } from '@/store/useAcademyStore';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { appToast } from '@/components/ui/toast';
import { cn } from 'cn';
import {
  CheckCircle2,
  XCircle,
  Sparkles,
  Volume2,
  Keyboard,
  Copy,
  Eye,
  AlertTriangle,
  Mic,
  Square,
  RotateCcw,
  Target,
} from 'lucide-react';

interface InteractiveLabsProps {
  labType: InteractiveLabType;
}

const TARGET_WPM_WORDS = SAMPLE_WPM_SENTENCE.split(' ');

export function InteractiveLabs({ labType }: InteractiveLabsProps) {
  switch (labType) {
    case 'cd1-copy-paste':
      return <Cd1CopyPasteAndWpmLab />;
    case 'l3-audio-sync':
      return <L3AudioSyncAndSpellingLab />;
    case 'r5-tfng-split':
      return <R5TfngSplitScreenLab />;
    case 'wt1-report-lab':
      return <Wt1ReportDeconstructorLab />;
    case 'wt2-examiner-vision':
      return <Wt2ExaminerVisionAndClicheLab />;
    case 's1-phonetic-mirror':
      return <S1PhoneticMirrorAndAreaLab />;
    case 'bg1-article-fixer':
    case 'bg2-preposition-pyramid':
    default:
      return <Bg1ArticleAndPrepositionLab />;
  }
}

let wpmClockMs = 0;
let wpmClockTimer: number | null = null;
const wpmClockListeners = new Set<() => void>();

function subscribeWpmClock(callback: () => void) {
  if (wpmClockListeners.size === 0) {
    wpmClockMs = Date.now();
    wpmClockTimer = window.setInterval(() => {
      wpmClockMs = Date.now();
      wpmClockListeners.forEach((listener) => listener());
    }, 250);
  }
  wpmClockListeners.add(callback);
  return () => {
    wpmClockListeners.delete(callback);
    if (wpmClockListeners.size === 0 && wpmClockTimer !== null) {
      window.clearInterval(wpmClockTimer);
      wpmClockTimer = null;
    }
  };
}

function subscribeWpmIdle() {
  return () => {};
}

function getWpmClockSnapshot() {
  return wpmClockMs;
}

function getWpmClockServerSnapshot() {
  return 0;
}

function computeLiveSpeedMetrics(params: {
  startTime: number | null;
  endTime: number | null;
  nowMs: number;
  hasTyped: boolean;
  isComplete: boolean;
  correctWordChars: number;
  rawChars: number;
}) {
  const { startTime, endTime, nowMs, hasTyped, isComplete, correctWordChars, rawChars } = params;
  if (startTime === null) {
    return { elapsedMs: 0, hasStabilizedWpm: false, netWpm: 0, rawWpm: 0 };
  }
  const effectiveEnd = endTime ?? (nowMs > 0 ? nowMs : startTime);
  const elapsedMs = Math.max(0, effectiveEnd - startTime);
  const hasStabilizedWpm = hasTyped && (isComplete || elapsedMs >= WPM_STABILIZATION_MS);

  let netWpm = 0;
  let rawWpm = 0;
  if (hasStabilizedWpm && elapsedMs > 0) {
    const minutes = Math.max(elapsedMs, 250) / 60000;
    rawWpm = Math.round(rawChars / 5 / minutes);
    netWpm = Math.min(Math.round(correctWordChars / 5 / minutes), rawWpm);
  }

  return { elapsedMs, hasStabilizedWpm, netWpm, rawWpm };
}

const CopyPasteSplitDrill = React.memo(function CopyPasteSplitDrill() {
  const [blank1, setBlank1] = useState('');
  const [blank2, setBlank2] = useState('');
  const b1Correct = blank1.trim().toLowerCase() === 'photosynthesis';
  const b2Correct = blank2.trim().toLowerCase() === 'infrastructure';

  return (
    <div className="rounded-xl border border-border overflow-hidden">
      <div className="border-b border-border bg-muted px-4 py-2.5 text-xs font-medium flex items-center justify-between gap-2">
        <span className="flex items-center gap-2 text-foreground">
          <Copy className="w-3.5 h-3.5 text-muted-foreground" />
          <span>Part A: Split-Screen Ctrl+C / Ctrl+V Accuracy Drill</span>
        </span>
        <span className="font-mono text-[11px] text-muted-foreground">
          Double-click bold words to copy
        </span>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 divide-y md:divide-y-0 md:divide-x divide-border bg-card">
        <div className="p-4 space-y-2 text-xs sm:text-sm text-foreground leading-relaxed select-text">
          <div className="font-mono text-[10px] uppercase tracking-wider text-muted-foreground">
            Simulated Reading Passage (Left Pane)
          </div>
          <p className="text-muted-foreground">
            Botanical researchers confirmed that artificial LED arrays accelerate{' '}
            <strong className="text-foreground underline decoration-dotted cursor-pointer font-semibold">
              photosynthesis
            </strong>{' '}
            in vertical urban farms while reducing municipal water{' '}
            <strong className="text-foreground underline decoration-dotted cursor-pointer font-semibold">
              infrastructure
            </strong>{' '}
            demands by nearly forty percent.
          </p>
        </div>

        <div className="p-4 space-y-3 bg-surface text-xs">
          <div className="font-mono text-[10px] uppercase tracking-wider text-muted-foreground">
            Question Input Boxes (Right Pane)
          </div>

          <div className="space-y-1.5">
            <label className="font-medium text-foreground block">
              1. LED arrays accelerate ____________ in vertical farms.
            </label>
            <div className="flex items-center gap-2">
              <input
                type="text"
                value={blank1}
                onChange={(e) => setBlank1(e.target.value)}
                placeholder="Paste or type exact word..."
                className="flex-1 rounded-lg border border-border bg-background px-3 py-1.5 text-xs text-foreground placeholder:text-muted-foreground focus:border-foreground focus:outline-none"
              />
              {blank1 &&
                (b1Correct ? (
                  <CheckCircle2 className="w-4 h-4 text-emerald-500 shrink-0" />
                ) : (
                  <XCircle className="w-4 h-4 text-rose-500 shrink-0" />
                ))}
            </div>
          </div>

          <div className="space-y-1.5">
            <label className="font-medium text-foreground block">
              2. Reduces municipal water ____________ demands.
            </label>
            <div className="flex items-center gap-2">
              <input
                type="text"
                value={blank2}
                onChange={(e) => setBlank2(e.target.value)}
                placeholder="Paste or type exact word..."
                className="flex-1 rounded-lg border border-border bg-background px-3 py-1.5 text-xs text-foreground placeholder:text-muted-foreground focus:border-foreground focus:outline-none"
              />
              {blank2 &&
                (b2Correct ? (
                  <CheckCircle2 className="w-4 h-4 text-emerald-500 shrink-0" />
                ) : (
                  <XCircle className="w-4 h-4 text-rose-500 shrink-0" />
                ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
});

const WpmWordsCanvas = React.memo(function WpmWordsCanvas({
  words,
  typedText,
  isFocused,
}: {
  words: WordEvaluation[];
  typedText: string;
  isFocused: boolean;
}) {
  return (
    <div
      lang="en"
      className="font-mono text-sm sm:text-[15px] leading-[2.05] tracking-[0.01em] text-left [word-spacing:-0.08em] max-w-full break-normal"
    >
      {words.map((word, wordIdx) => {
        const wordHasError = word.isCompleted && !word.isExactMatch;
        const isLastWord = wordIdx === words.length - 1;
        const extraCharsList = word.extraChars ? word.extraChars.split('') : [];

        return (
          <React.Fragment key={word.index}>
            <span
              className={cn(
                'inline',
                wordHasError && 'underline decoration-rose-500 decoration-2 underline-offset-4'
              )}
            >
              <span className="inline whitespace-nowrap">
                {word.target.split('').map((expectedChar, charIdx) => {
                  const hasTypedChar = charIdx < word.typed.length;
                  const typedChar = word.typed[charIdx];
                  const isCorrect = hasTypedChar && typedChar === expectedChar;
                  const isCaretBeforeChar =
                    word.isActive &&
                    word.extraChars.length === 0 &&
                    (word.typed.length === charIdx ||
                      (typedText === '' && word.index === 0 && charIdx === 0));
                  const isCaretAfterTargetEnd =
                    word.isActive &&
                    word.extraChars.length === 0 &&
                    word.typed.length === word.target.length &&
                    charIdx === word.target.length - 1;

                  return (
                    <span
                      key={charIdx}
                      className={cn(
                        'relative',
                        !hasTypedChar && 'text-muted-foreground/75',
                        hasTypedChar && isCorrect && 'text-emerald-600 dark:text-emerald-400',
                        hasTypedChar &&
                          !isCorrect &&
                          'text-rose-600 dark:text-rose-400 bg-rose-500/15 rounded-[2px]',
                        isCaretBeforeChar &&
                          (isFocused
                            ? 'before:content-[""] before:absolute before:-left-[1px] before:top-[2px] before:bottom-[2px] before:w-[2px] before:bg-foreground before:animate-pulse'
                            : 'before:content-[""] before:absolute before:-left-[1px] before:top-[2px] before:bottom-[2px] before:w-[2px] before:bg-muted-foreground/60'),
                        isCaretAfterTargetEnd &&
                          (isFocused
                            ? 'after:content-[""] after:absolute after:-right-[1px] after:top-[2px] after:bottom-[2px] after:w-[2px] after:bg-foreground after:animate-pulse'
                            : 'after:content-[""] after:absolute after:-right-[1px] after:top-[2px] after:bottom-[2px] after:w-[2px] after:bg-muted-foreground/60')
                      )}
                    >
                      {expectedChar}
                    </span>
                  );
                })}
              </span>
              {extraCharsList.length > 0 && (
                <span className="inline whitespace-normal break-all">
                  {extraCharsList.map((extraChar, extraIdx) => {
                    const isCaretAtExtraEnd =
                      word.isActive && extraIdx === extraCharsList.length - 1;
                    return (
                      <React.Fragment key={`extra-${extraIdx}`}>
                        <wbr />
                        <span
                          className={cn(
                            'relative inline text-rose-600 dark:text-rose-400 bg-rose-500/20 rounded-[2px]',
                            isCaretAtExtraEnd &&
                              (isFocused
                                ? 'after:content-[""] after:absolute after:-right-[1px] after:top-[2px] after:bottom-[2px] after:w-[2px] after:bg-foreground after:animate-pulse'
                                : 'after:content-[""] after:absolute after:-right-[1px] after:top-[2px] after:bottom-[2px] after:w-[2px] after:bg-muted-foreground/60')
                          )}
                        >
                          {extraChar}
                        </span>
                      </React.Fragment>
                    );
                  })}
                </span>
              )}
            </span>
            {!isLastWord && ' '}
          </React.Fragment>
        );
      })}
    </div>
  );
});

const WpmLiveHeaderBadges = React.memo(function WpmLiveHeaderBadges({
  isRunning,
  startTime,
  endTime,
  hasStarted,
  isComplete,
  correctWordChars,
  rawChars,
  accuracy,
  bestWpm,
  bestWpmAccuracy,
}: {
  isRunning: boolean;
  startTime: number | null;
  endTime: number | null;
  hasStarted: boolean;
  isComplete: boolean;
  correctWordChars: number;
  rawChars: number;
  accuracy: number;
  bestWpm: number;
  bestWpmAccuracy: number;
}) {
  const nowMs = useSyncExternalStore(
    isRunning ? subscribeWpmClock : subscribeWpmIdle,
    getWpmClockSnapshot,
    getWpmClockServerSnapshot
  );

  const live = computeLiveSpeedMetrics({
    startTime,
    endTime,
    nowMs,
    hasTyped: hasStarted,
    isComplete,
    correctWordChars,
    rawChars,
  });

  return (
    <div className="flex flex-wrap items-center gap-2">
      <Badge
        variant={
          !hasStarted || !live.hasStabilizedWpm
            ? 'outline'
            : live.netWpm >= TYPING_TARGET_WPM && accuracy >= TYPING_TARGET_ACCURACY
              ? 'success'
              : 'warning'
        }
        className="font-mono tabular-nums"
      >
        {isComplete ? 'Net WPM' : 'Live Net WPM'}:{' '}
        {hasStarted && live.hasStabilizedWpm ? live.netWpm : '—'}
      </Badge>
      <Badge
        variant={
          !hasStarted
            ? 'outline'
            : accuracy >= TYPING_TARGET_ACCURACY
              ? 'success'
              : accuracy >= MIN_VALID_PB_ACCURACY
                ? 'warning'
                : 'destructive'
        }
        className="font-mono tabular-nums"
      >
        Accuracy: {hasStarted ? `${accuracy}%` : '—'}
      </Badge>
      {bestWpm > 0 && (
        <span className="font-mono tabular-nums text-xs text-muted-foreground">
          Best: {bestWpm} WPM{bestWpmAccuracy > 0 ? ` (${bestWpmAccuracy}%)` : ''}
        </span>
      )}
    </div>
  );
});

const WpmBreakdownStrip = React.memo(function WpmBreakdownStrip({
  isRunning,
  startTime,
  endTime,
  hasStarted,
  isComplete,
  correctWordChars,
  rawChars,
  accuracy,
  incorrectWords,
  totalTargetWords,
}: {
  isRunning: boolean;
  startTime: number | null;
  endTime: number | null;
  hasStarted: boolean;
  isComplete: boolean;
  correctWordChars: number;
  rawChars: number;
  accuracy: number;
  incorrectWords: number;
  totalTargetWords: number;
}) {
  const nowMs = useSyncExternalStore(
    isRunning ? subscribeWpmClock : subscribeWpmIdle,
    getWpmClockSnapshot,
    getWpmClockServerSnapshot
  );

  const live = computeLiveSpeedMetrics({
    startTime,
    endTime,
    nowMs,
    hasTyped: hasStarted,
    isComplete,
    correctWordChars,
    rawChars,
  });

  return (
    <div className="grid grid-cols-2 sm:grid-cols-5 gap-2.5 text-xs">
      <div className="rounded-lg border border-border bg-background px-3 py-2">
        <div className="font-mono text-[10px] uppercase tracking-wider text-muted-foreground">
          Net WPM
        </div>
        <div className="font-mono text-sm font-semibold tabular-nums text-foreground mt-0.5">
          {hasStarted && live.hasStabilizedWpm ? live.netWpm : '—'}
        </div>
      </div>
      <div className="rounded-lg border border-border bg-background px-3 py-2">
        <div className="font-mono text-[10px] uppercase tracking-wider text-muted-foreground">
          Raw WPM
        </div>
        <div className="font-mono text-sm font-semibold tabular-nums text-muted-foreground mt-0.5">
          {hasStarted && live.hasStabilizedWpm ? live.rawWpm : '—'}
        </div>
      </div>
      <div className="rounded-lg border border-border bg-background px-3 py-2">
        <div className="font-mono text-[10px] uppercase tracking-wider text-muted-foreground">
          Accuracy
        </div>
        <div
          className={cn(
            'font-mono text-sm font-semibold tabular-nums mt-0.5',
            !hasStarted
              ? 'text-muted-foreground'
              : accuracy >= TYPING_TARGET_ACCURACY
                ? 'text-emerald-600 dark:text-emerald-400'
                : accuracy >= MIN_VALID_PB_ACCURACY
                  ? 'text-amber-600 dark:text-amber-400'
                  : 'text-rose-600 dark:text-rose-400'
          )}
        >
          {hasStarted ? `${accuracy}%` : '—'}
        </div>
      </div>
      <div className="rounded-lg border border-border bg-background px-3 py-2">
        <div className="font-mono text-[10px] uppercase tracking-wider text-muted-foreground">
          Wrong Words
        </div>
        <div
          className={cn(
            'font-mono text-sm font-semibold tabular-nums mt-0.5',
            !hasStarted
              ? 'text-muted-foreground'
              : incorrectWords === 0
                ? 'text-foreground'
                : 'text-rose-600 dark:text-rose-400'
          )}
        >
          {hasStarted ? `${incorrectWords} / ${totalTargetWords}` : `0 / ${totalTargetWords}`}
        </div>
      </div>
      <div className="rounded-lg border border-border bg-background px-3 py-2">
        <div className="font-mono text-[10px] uppercase tracking-wider text-muted-foreground">
          Time
        </div>
        <div className="font-mono text-sm font-semibold tabular-nums text-foreground mt-0.5">
          {(live.elapsedMs / 1000).toFixed(1)}s
        </div>
      </div>
    </div>
  );
});

/* 1. CD-1 LAB: Copy-Paste Split Screen + Typing Speed (WPM) Benchmark */
function Cd1CopyPasteAndWpmLab() {
  useAcademyHydrated();
  const updateWpm = useAcademyStore((state) => state.updateWpm);
  const bestWpm = useAcademyStore((state) => state.bestWpm);
  const bestWpmAccuracy = useAcademyStore((state) => state.bestWpmAccuracy);

  // Monkeytype/Keybr-style WPM & accuracy benchmark state
  const typingInputRef = useRef<HTMLTextAreaElement | null>(null);
  const [typedText, setTypedText] = useState('');
  const [startTime, setStartTime] = useState<number | null>(null);
  const [endTime, setEndTime] = useState<number | null>(null);
  const [keystrokes, setKeystrokes] = useState<KeystrokeTallies>({ correct: 0, incorrect: 0 });
  const [hasRecordedCurrentRun, setHasRecordedCurrentRun] = useState(false);
  const [isFocused, setIsFocused] = useState(false);

  const isRunning = startTime !== null && endTime === null;

  const finalElapsedMs = useMemo(() => {
    if (startTime === null || endTime === null) return 0;
    return Math.max(250, endTime - startTime);
  }, [startTime, endTime]);

  const metrics = useMemo(
    () =>
      computeTypingMetrics({
        targetText: SAMPLE_WPM_SENTENCE,
        typedText,
        elapsedMs: finalElapsedMs,
        keystrokes,
        isComplete: endTime !== null,
      }),
    [typedText, finalElapsedMs, keystrokes, endTime]
  );

  const resetRunState = () => {
    setTypedText('');
    setStartTime(null);
    setEndTime(null);
    setKeystrokes({ correct: 0, incorrect: 0 });
    setHasRecordedCurrentRun(false);
  };

  const focusTypingSurface = () => {
    const input = typingInputRef.current;
    if (!input) return;
    input.focus({ preventScroll: true });
    const len = input.value.length;
    input.setSelectionRange(len, len);
  };

  const handleResetWpm = () => {
    resetRunState();
    window.requestAnimationFrame(() => focusTypingSurface());
  };

  const finalizeRun = (
    finalText: string,
    finalKeystrokes: KeystrokeTallies,
    runStart: number,
    now: number
  ) => {
    const safeEnd = Math.max(now, runStart + 250);
    setEndTime(safeEnd);
    const finalMetrics = computeTypingMetrics({
      targetText: SAMPLE_WPM_SENTENCE,
      typedText: finalText,
      elapsedMs: safeEnd - runStart,
      keystrokes: finalKeystrokes,
      isComplete: true,
    });

    if (!hasRecordedCurrentRun) {
      setHasRecordedCurrentRun(true);
      if (finalMetrics.accuracy >= MIN_VALID_PB_ACCURACY) {
        updateWpm(finalMetrics.netWpm, finalMetrics.accuracy);
      }
    }
  };

  const handleTypingChange = (e: React.ChangeEvent<HTMLTextAreaElement>) => {
    if (endTime !== null) return;

    const rawNext = e.target.value;
    const rawCollapsedSpaces = rawNext.replace(/[\r\n\t]+/g, '').replace(/ {2,}/g, ' ');
    if (rawCollapsedSpaces.length - typedText.length > 4) {
      appToast.warning(
        'Copy-Paste Disabled Here',
        'Type manually on your keyboard to measure authentic WPM and accuracy.'
      );
      return;
    }

    const sanitized = sanitizeTypingInput(rawNext, TARGET_WPM_WORDS);
    const now = Date.now();

    if (sanitized === '') {
      resetRunState();
      return;
    }

    if (sanitized === typedText) {
      return;
    }

    const { deltaCorrect, deltaIncorrect, isBulkPaste } = extractTypedKeystrokeDelta(
      typedText,
      sanitized,
      TARGET_WPM_WORDS
    );

    if (isBulkPaste) {
      appToast.warning(
        'Copy-Paste Disabled Here',
        'Type manually on your keyboard to measure authentic WPM and accuracy.'
      );
      return;
    }

    const nextKeystrokes: KeystrokeTallies = {
      correct: keystrokes.correct + deltaCorrect,
      incorrect: keystrokes.incorrect + deltaIncorrect,
    };

    const runStart = startTime ?? now;
    if (startTime === null) {
      setStartTime(runStart);
    }
    setTypedText(sanitized);
    setKeystrokes(nextKeystrokes);

    if (isTypingBenchmarkComplete(SAMPLE_WPM_SENTENCE, sanitized)) {
      finalizeRun(sanitized, nextKeystrokes, runStart, now);
    }
  };

  const handleTypingKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (
      (e.metaKey || e.ctrlKey) &&
      ['a', 'x', 'z', 'y'].includes(e.key.toLowerCase())
    ) {
      e.preventDefault();
      return;
    }

    if (
      e.key === 'ArrowLeft' ||
      e.key === 'ArrowRight' ||
      e.key === 'ArrowUp' ||
      e.key === 'ArrowDown' ||
      e.key === 'Home' ||
      e.key === 'End' ||
      e.key === 'PageUp' ||
      e.key === 'PageDown'
    ) {
      e.preventDefault();
      return;
    }

    if (e.key === 'Escape') {
      e.currentTarget.blur();
      return;
    }

    if (e.key === 'Enter') {
      e.preventDefault();
      if (endTime !== null) {
        handleResetWpm();
        return;
      }
      // Allow finishing the final word via Enter if user already typed onto the last word
      const currentWords = typedText.split(' ');
      if (
        typedText.length > 0 &&
        currentWords.length === TARGET_WPM_WORDS.length &&
        currentWords[TARGET_WPM_WORDS.length - 1].length > 0
      ) {
        const now = Date.now();
        finalizeRun(typedText, keystrokes, startTime ?? now, now);
      }
    }
  };

  const handlePinCaretToEnd = (e: React.SyntheticEvent<HTMLTextAreaElement>) => {
    const el = e.currentTarget;
    const len = el.value.length;
    if (el.selectionStart !== len || el.selectionEnd !== len) {
      el.setSelectionRange(len, len);
    }
  };

  const handleRejectPasteOrDrop = (e: React.SyntheticEvent) => {
    e.preventDefault();
    appToast.warning(
      'Manual Typing Required',
      'Copy-paste is blocked in the WPM benchmark — use Part A above for Ctrl+C/Ctrl+V drills.'
    );
  };

  const hasStarted = startTime !== null && typedText.length > 0;
  const wordOverflowCapped =
    !metrics.isComplete && isWordAtExtraCharLimit(typedText, TARGET_WPM_WORDS);
  const currentLastWordIndex = typedText === '' ? -1 : typedText.split(' ').length - 1;
  const lastWordHasPendingError =
    !metrics.isComplete &&
    currentLastWordIndex === TARGET_WPM_WORDS.length - 1 &&
    (typedText.split(' ')[TARGET_WPM_WORDS.length - 1]?.length ?? 0) >=
      TARGET_WPM_WORDS[TARGET_WPM_WORDS.length - 1].length &&
    typedText.split(' ')[TARGET_WPM_WORDS.length - 1] !==
      TARGET_WPM_WORDS[TARGET_WPM_WORDS.length - 1];

  return (
    <div className="space-y-6">
      {/* Part A: Split-Screen Copy-Paste Drill */}
      <CopyPasteSplitDrill />

      {/* Part B: Physical Keyboard Monkeytype/Keybr WPM & Accuracy Benchmark */}
      <div className="rounded-xl border border-border p-4 sm:p-5 bg-surface space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <Keyboard className="w-4 h-4 text-muted-foreground" />
            <h4 className="text-sm font-semibold text-foreground">
              Part B: CD-IELTS {TYPING_TARGET_WPM} WPM Typing Speed &amp; Accuracy Benchmark
            </h4>
          </div>
          <WpmLiveHeaderBadges
            isRunning={isRunning}
            startTime={startTime}
            endTime={endTime}
            hasStarted={hasStarted}
            isComplete={metrics.isComplete}
            correctWordChars={metrics.correctWordChars}
            rawChars={metrics.rawChars}
            accuracy={metrics.accuracy}
            bestWpm={bestWpm}
            bestWpmAccuracy={bestWpmAccuracy}
          />
        </div>

        {/* Full-accuracy emphasis notice */}
        <div className="rounded-lg border border-border bg-card px-3.5 py-2.5 text-xs text-muted-foreground flex items-start gap-2.5 leading-relaxed">
          <Target className="w-4 h-4 text-amber-500 shrink-0 mt-0.5" />
          <div>
            <span className="font-semibold text-foreground">
              Full accuracy matters just as much as speed:
            </span>{' '}
            Calculated using Monkeytype &amp; Keybr standards (5 chars = 1 word). Any completed word with an unfixed typo scores{' '}
            <strong className="text-foreground">0 WPM</strong>, and backspaced mistakes still lower your Accuracy %. CD-IELTS has{' '}
            <strong className="text-foreground">no spell-check</strong> — aim for{' '}
            <strong className="text-foreground">{TYPING_TARGET_WPM}+ Net WPM at {TYPING_TARGET_ACCURACY}–100% accuracy</strong>.
          </div>
        </div>

        {/* Single Unified Monkeytype / Keybr Typing Surface */}
        <div
          onClick={focusTypingSurface}
          className={cn(
            'relative rounded-xl bg-background border transition-all p-5 sm:p-6 select-none cursor-text space-y-4 overflow-hidden',
            isFocused
              ? 'border-foreground ring-2 ring-foreground/10'
              : 'border-border hover:border-foreground/40'
          )}
        >
          {/* Hidden accessible keyboard input pinned synchronously to visual caret */}
          <textarea
            ref={typingInputRef}
            value={typedText}
            readOnly={endTime !== null}
            onChange={handleTypingChange}
            onKeyDown={handleTypingKeyDown}
            onSelect={handlePinCaretToEnd}
            onFocus={(e) => {
              setIsFocused(true);
              handlePinCaretToEnd(e);
            }}
            onBlur={() => setIsFocused(false)}
            onPaste={handleRejectPasteOrDrop}
            onDrop={handleRejectPasteOrDrop}
            spellCheck={false}
            autoComplete="off"
            autoCorrect="off"
            autoCapitalize="off"
            data-gramm="false"
            data-gramm_editor="false"
            data-enable-grammarly="false"
            aria-label="CD-IELTS typing speed and accuracy benchmark input"
            className="absolute inset-0 h-full w-full opacity-0 pointer-events-none resize-none overflow-hidden"
          />

          <WpmWordsCanvas words={metrics.words} typedText={typedText} isFocused={isFocused} />

          <div className="pt-3 border-t border-border/70 flex flex-wrap items-center justify-between gap-2 text-[11px] font-mono text-muted-foreground">
            <span>
              {metrics.isComplete
                ? 'Run complete — press Enter or Reset to test again'
                : wordOverflowCapped
                  ? `Word error limit (${MAX_EXTRA_CHARS_PER_WORD} extra chars) reached — press Backspace to fix or Space for next word`
                  : isFocused
                    ? 'Keyboard active · Backspace fixes words · Copy-paste disabled'
                    : hasStarted
                      ? 'Paused focus — click box to resume typing'
                      : 'Click anywhere in this box and start typing directly on your keyboard'}
            </span>
            <span className="tabular-nums">
              {metrics.correctWords}/{metrics.totalTargetWords} words clean
            </span>
          </div>
        </div>

        {lastWordHasPendingError && (
          <p className="text-[11px] font-medium text-amber-600 dark:text-amber-400">
            Last word has a spelling mismatch — press Backspace to fix it cleanly, or press Space / Enter to end the test.
          </p>
        )}

        {/* Live & Final Monkeytype Breakdown Strip */}
        <WpmBreakdownStrip
          isRunning={isRunning}
          startTime={startTime}
          endTime={endTime}
          hasStarted={hasStarted}
          isComplete={metrics.isComplete}
          correctWordChars={metrics.correctWordChars}
          rawChars={metrics.rawChars}
          accuracy={metrics.accuracy}
          incorrectWords={metrics.incorrectWords}
          totalTargetWords={metrics.totalTargetWords}
        />

        {/* Completion Evaluation Callout */}
        {metrics.isComplete && (
          <div
            className={cn(
              'rounded-lg border px-4 py-3 text-xs space-y-1',
              metrics.meetsBenchmark
                ? 'border-emerald-500/30 bg-emerald-500/10 text-emerald-800 dark:text-emerald-300'
                : 'border-amber-500/30 bg-amber-500/10 text-amber-800 dark:text-amber-300'
            )}
          >
            <div className="flex flex-wrap items-center justify-between gap-2 font-semibold">
              <span className="flex items-center gap-1.5">
                {metrics.meetsBenchmark ? (
                  <CheckCircle2 className="w-4 h-4 shrink-0" />
                ) : (
                  <AlertTriangle className="w-4 h-4 shrink-0" />
                )}
                {metrics.meetsBenchmark
                  ? `Benchmark Passed: ${metrics.netWpm} Net WPM at ${metrics.accuracy}% Accuracy`
                  : metrics.netWpm >= TYPING_TARGET_WPM && metrics.accuracy < TYPING_TARGET_ACCURACY
                    ? `Fast (${metrics.netWpm} Net WPM), but Accuracy Is ${metrics.accuracy}% — Aim for ${TYPING_TARGET_ACCURACY}%+`
                    : metrics.accuracy >= TYPING_TARGET_ACCURACY
                      ? `Clean ${metrics.accuracy}% Accuracy — Build Net WPM from ${metrics.netWpm} to ${TYPING_TARGET_WPM}+`
                      : `Completed: ${metrics.netWpm} Net WPM at ${metrics.accuracy}% Accuracy (Target: ${TYPING_TARGET_WPM}+ WPM & ${TYPING_TARGET_ACCURACY}%+)`}
              </span>
              <span className="font-mono text-[11px] tabular-nums opacity-90">
                Chars: {metrics.correctKeystrokes} ok / {metrics.incorrectKeystrokes} err / {metrics.missedChars} missed
              </span>
            </div>
            <p className="opacity-90 leading-relaxed">
              {metrics.meetsBenchmark
                ? 'Your physical keyboard speed and spelling precision are ready for a 300-word CD-IELTS Task 2 essay with ~8.5 minutes of typing time.'
                : metrics.accuracy < MIN_VALID_PB_ACCURACY
                  ? `Runs below ${MIN_VALID_PB_ACCURACY}% accuracy do not count toward your Personal Best. Slow down slightly to eliminate typos and backspaces — accuracy directly protects your Band score.`
                  : 'Mistyped or unfixed words give 0 Net WPM. Focus on hitting every letter accurately first; smooth speed follows naturally.'}
            </p>
          </div>
        )}

        <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-muted-foreground">
          <span>
            Target Benchmark: <strong className="text-foreground">{TYPING_TARGET_WPM}+ Net WPM</strong> at{' '}
            <strong className="text-foreground">{TYPING_TARGET_ACCURACY}%+ accuracy</strong> (300 words in ~8.5 mins)
          </span>
          <button
            type="button"
            onClick={handleResetWpm}
            className="inline-flex items-center gap-1 text-foreground font-medium hover:underline cursor-pointer"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            {metrics.isComplete ? 'Practice Again' : 'Reset Timer'}
          </button>
        </div>
      </div>
    </div>
  );
}

/* 2. L-3 LAB: Audio-Sync Distractor Reveal + Top 10 Lethal Spellings */
function L3AudioSyncAndSpellingLab() {
  const [activeLine, setActiveLine] = useState<number | null>(0);
  const [revealDistractors, setRevealDistractors] = useState(true);
  const [spellingAttempt, setSpellingAttempt] = useState<Record<number, string>>({});

  const transcriptLines = [
    {
      speaker: 'Agent',
      text: 'Thank you for calling Skyward Air. Can I take your preliminary booking code?',
      distractor: null,
      answer: null,
      note: 'Listen for the anchor phrase "booking code" (matches "Flight Reference").',
    },
    {
      speaker: 'Customer',
      text: 'Yes, it’s JX-401... no, hold on, my wife handed me the old receipt. The current one is JX-411.',
      distractor: 'JX-401',
      answer: 'JX-411',
      note: 'Mind-Changer Trap! "JX-401" is spoken first, then negated with "no, hold on".',
    },
    {
      speaker: 'Customer',
      text: 'We must be there for my brother’s wedding on the 21st of July, though we depart Dhaka on the 20th.',
      distractor: '20th July (Departure)',
      answer: '21st July (Target Arrival)',
      note: 'Anchor Alignment: Question asks for "Target Arrival Date", not departure date.',
    },
    {
      speaker: 'Agent',
      text: 'Seats are open for that leg at eighty pounds (£80), although an expired flash promo was eighteen pounds (£18).',
      distractor: '18 (-teen stress)',
      answer: '80 (-ty stress, type digits only)',
      note: 'Teen vs. Ty + Static Symbol Rule: Since "£" is already printed before the box, type only "80".',
    },
  ];

  const speakSegment = (text: string) => {
    if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
      window.speechSynthesis.cancel();
      const u = new SpeechSynthesisUtterance(text);
      u.lang = 'en-GB';
      u.rate = 0.95;
      window.speechSynthesis.speak(u);
    }
  };

  return (
    <div className="space-y-6">
      <div className="rounded-xl border border-border p-4 sm:p-5 bg-surface space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h4 className="text-sm font-semibold text-foreground flex items-center gap-2">
            <Volume2 className="w-4 h-4 text-muted-foreground" />
            <span>Interactive Audio-Sync Transcript (Click any line to hear &amp; dissect)</span>
          </h4>
          <button
            type="button"
            onClick={() => setRevealDistractors((p) => !p)}
            className={cn(
              'px-3 py-1 rounded-lg font-mono text-xs font-medium border transition-colors cursor-pointer',
              revealDistractors
                ? 'bg-emerald-500/10 border-emerald-500/20 text-emerald-700 dark:text-emerald-300'
                : 'bg-background border-border text-muted-foreground hover:text-foreground'
            )}
          >
            {revealDistractors ? 'Distractor Radar: ON' : 'Distractor Radar: OFF'}
          </button>
        </div>

        <div className="space-y-2.5">
          {transcriptLines.map((line, idx) => {
            const isSelected = activeLine === idx;
            return (
              <div
                key={idx}
                onClick={() => {
                  setActiveLine(idx);
                  speakSegment(line.text);
                }}
                className={cn(
                  'p-3.5 rounded-lg border cursor-pointer transition-colors text-xs sm:text-sm',
                  isSelected
                    ? 'border-foreground bg-background'
                    : 'border-border bg-card hover:bg-muted/40'
                )}
              >
                <div className="flex items-center justify-between mb-1">
                  <span className="font-semibold text-foreground">{line.speaker}:</span>
                  <span className="font-mono text-[11px] text-muted-foreground flex items-center gap-1">
                    <Volume2 className="w-3 h-3" /> Play Audio
                  </span>
                </div>
                <p className="text-muted-foreground">{line.text}</p>

                {revealDistractors && (line.distractor || line.answer) && (
                  <div className="mt-2.5 flex flex-wrap items-center gap-2 pt-2.5 border-t border-border text-xs">
                    {line.distractor && (
                      <Badge variant="destructive" className="line-through">
                        Distractor: {line.distractor}
                      </Badge>
                    )}
                    {line.answer && (
                      <Badge variant="success">
                        Correct Key: {line.answer}
                      </Badge>
                    )}
                    <span className="text-muted-foreground italic">{line.note}</span>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </div>

      {/* Top 5 Double-Consonant Quick Check */}
      <div className="rounded-xl border border-border p-4 sm:p-5 bg-surface space-y-3">
        <h4 className="text-sm font-semibold text-foreground">
          Double-Consonant Spelling Check (Type the correct spelling)
        </h4>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          {TOP_10_LETHAL_SPELLINGS.slice(0, 4).map((item, idx) => {
            const val = spellingAttempt[idx] || '';
            const isMatch = val.trim().toLowerCase() === item.correct.toLowerCase();
            return (
              <div
                key={item.correct}
                className="p-3 rounded-lg border border-border bg-background space-y-1.5 text-xs"
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="text-rose-600 dark:text-rose-400 line-through font-mono">
                    Trap: {item.misspellings[0]}
                  </span>
                  <span className="text-[11px] text-muted-foreground">{item.tip}</span>
                </div>
                <div className="flex items-center gap-2">
                  <input
                    type="text"
                    value={val}
                    onChange={(e) =>
                      setSpellingAttempt((p) => ({ ...p, [idx]: e.target.value }))
                    }
                    placeholder="Type correct spelling..."
                    className="flex-1 rounded-lg border border-border bg-surface px-2.5 py-1.5 text-xs text-foreground placeholder:text-muted-foreground focus:border-foreground focus:outline-none"
                  />
                  {val &&
                    (isMatch ? (
                      <CheckCircle2 className="w-4 h-4 text-emerald-500 shrink-0" />
                    ) : (
                      <XCircle className="w-4 h-4 text-rose-500 shrink-0" />
                    ))}
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}

/* 3. R-5 LAB: 1:1 Split-Screen T/F/NG Mini-Simulator with Reveal Logic Switch */
function R5TfngSplitScreenLab() {
  const [revealEvidence, setRevealEvidence] = useState(false);
  const [answers, setAnswers] = useState<Record<number, string>>({});

  const questions = [
    {
      num: 1,
      stem: 'Early commercial flights using turbo-propeller engines were unable to travel across whole continents without landing.',
      correct: 'FALSE',
      evidenceQuote: 'permitted non-stop travel across continental distances',
      reason:
        'Direct contradiction: "non-stop travel" directly contradicts "unable to travel... without landing".',
    },
    {
      num: 2,
      stem: 'The Boeing 747 was cheaper to manufacture than earlier commercial aircraft.',
      correct: 'NOT GIVEN',
      evidenceQuote: 'economics of scale reduced airfares sufficiently',
      reason:
        'The text mentions lower ticket airfares, NOT factory manufacturing costs.',
    },
    {
      num: 3,
      stem: 'Before 1970, international holiday travel was unaffordable for average-income households.',
      correct: 'TRUE',
      evidenceQuote: 'exclusive luxury of high-net-worth individuals... until 1970',
      reason:
        '100% semantic alignment: exclusive to high-net-worth individuals until 1970 = unaffordable for average households before 1970.',
    },
  ];

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between gap-2">
        <span className="font-mono text-[11px] uppercase tracking-wider text-muted-foreground">
          Split-Screen Reading Verification Lab
        </span>
        <Button
          type="button"
          size="sm"
          variant={revealEvidence ? 'default' : 'outline'}
          onClick={() => setRevealEvidence((p) => !p)}
        >
          <Eye className="w-3.5 h-3.5" />
          <span>{revealEvidence ? 'Evidence Links Active' : 'Reveal Evidence Links'}</span>
        </Button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        {/* Left Passage Pane */}
        <div className="p-4 sm:p-5 rounded-xl border border-border bg-surface space-y-3 text-xs sm:text-sm leading-relaxed text-muted-foreground">
          <div className="font-mono text-[11px] uppercase tracking-wider text-foreground">
            Passage Excerpt: Commercial Aviation
          </div>
          <p>
            The development of commercial aviation in the mid-twentieth century dramatically reshaped international tourism. Initial operations relied on turbo-propeller airliners, which, although significantly slower than modern aircraft,{' '}
            <span
              className={
                revealEvidence
                  ? 'bg-rose-500/15 text-rose-700 dark:text-rose-300 px-1 rounded font-medium border-b border-rose-500'
                  : ''
              }
            >
              [Q1 Proof: permitted non-stop travel across continental distances]
            </span>
            . Early market penetration was severely constrained by exorbitant operating costs, meaning that{' '}
            <span
              className={
                revealEvidence
                  ? 'bg-emerald-500/15 text-emerald-700 dark:text-emerald-300 px-1 rounded font-medium border-b border-emerald-500'
                  : ''
              }
            >
              [Q3 Proof: foreign excursions remained the exclusive luxury of high-net-worth individuals]
            </span>
            . It was not until the introduction of wide-body jet airliners, such as the Boeing 747 in 1970, that{' '}
            <span
              className={
                revealEvidence
                  ? 'bg-amber-500/15 text-amber-800 dark:text-amber-300 px-1 rounded font-medium border-b border-amber-500'
                  : ''
              }
            >
              [Q2 Trap: the economics of scale reduced airfares sufficiently to allow middle-income families to travel internationally]
            </span>
            .
          </p>
        </div>

        {/* Right Questions Pane */}
        <div className="space-y-3">
          {questions.map((q) => {
            const selected = answers[q.num];
            const isCorrect = selected === q.correct;

            return (
              <div
                key={q.num}
                className="p-4 rounded-xl border border-border bg-surface space-y-2.5 text-xs"
              >
                <div className="font-medium text-foreground">
                  <span className="font-mono text-muted-foreground mr-1">{q.num}.</span>
                  {q.stem}
                </div>
                <div className="flex flex-wrap gap-2">
                  {(['TRUE', 'FALSE', 'NOT GIVEN'] as const).map((opt) => (
                    <button
                      key={opt}
                      type="button"
                      onClick={() => setAnswers((p) => ({ ...p, [q.num]: opt }))}
                      className={cn(
                        'px-3 py-1.5 rounded-lg font-mono text-[11px] font-medium border transition-colors cursor-pointer',
                        selected === opt
                          ? 'bg-primary text-primary-foreground border-primary'
                          : 'bg-background text-muted-foreground border-border hover:text-foreground'
                      )}
                    >
                      {opt}
                    </button>
                  ))}
                </div>

                {(selected || revealEvidence) && (
                  <div
                    className={cn(
                      'p-2.5 rounded-lg border text-xs leading-relaxed',
                      isCorrect
                        ? 'bg-emerald-500/10 border-emerald-500/20 text-emerald-700 dark:text-emerald-300'
                        : 'bg-amber-500/10 border-amber-500/20 text-amber-800 dark:text-amber-300'
                    )}
                  >
                    <strong>Official Verdict ({q.correct}):</strong> {q.reason}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}

/* 4. W-T1-1 LAB: Band 9 Report Deconstructor */
function Wt1ReportDeconstructorLab() {
  const [selectedPara, setSelectedPara] = useState<number>(1);

  const paragraphs = [
    {
      num: 1,
      label: 'Paragraph 1: Introduction (29 words)',
      badge: 'Paraphrase Prompt',
      text: 'The line graph illustrates the weekly per capita intake of three varieties of meat—beef, chicken, and fish—in a European nation over a 40-year period from 1980 to 2020.',
      examinerNote:
        'Swaps "consumption" for "weekly per capita intake" and "between 1980 and 2020" for "over a 40-year period from 1980 to 2020".',
    },
    {
      num: 2,
      label: 'Paragraph 2: The Overview (46 words — CRITICAL)',
      badge: 'Zero Numbers Rule',
      text: 'Overall, it is readily apparent that chicken experienced significant growth over the period, eventually replacing beef as the most consumed meat. In stark contrast, beef consumption witnessed a precipitous decline, while fish intake remained remarkably stable at comparatively low levels throughout the timeline.',
      examinerNote:
        'Secures Band 8+ Task Achievement by summarizing all 3 macro trajectories (chicken rose, beef fell, fish stayed flat) without quoting a single number.',
    },
    {
      num: 3,
      label: 'Paragraph 3: Body 1 — Dominant & Declining Trend (47 words)',
      badge: 'Exact Data + Prepositions',
      text: 'In 1980, beef was by far the most popular protein source, standing at approximately 220 grams per person per week, compared to roughly 150 grams for chicken. Over the subsequent two decades, beef consumption declined steadily before plummeting to a low of approximately 100 grams by 2020.',
      examinerNote:
        'Uses high-precision prepositions: "standing at 220 grams", "compared to 150 grams", "plummeting to a low of 100 grams".',
    },
    {
      num: 4,
      label: 'Paragraph 4: Body 2 — Overtaking & Stable Trends (56 words)',
      badge: 'Complex Comparison',
      text: 'Conversely, the figures for chicken saw an uninterrupted upward trajectory. Chicken overtook beef around the turn of the millennium at roughly 180 grams, continuing its ascent to reach a peak of 250 grams per person weekly at the close of the period. Throughout this duration, fish consumption demonstrated minimal variation, fluctuating narrowly between 50 and 60 grams per week.',
      examinerNote:
        'Highlights the intersection point ("overtook beef... at roughly 180 grams") and pairs "fluctuating narrowly between 50 and 60 grams".',
    },
  ];

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap gap-2">
        {paragraphs.map((p) => (
          <button
            key={p.num}
            type="button"
            onClick={() => setSelectedPara(p.num)}
            className={cn(
              'px-3 py-1.5 rounded-lg text-xs font-medium border transition-colors cursor-pointer',
              selectedPara === p.num
                ? 'bg-primary text-primary-foreground border-primary'
                : 'bg-surface border-border text-muted-foreground hover:text-foreground'
            )}
          >
            Paragraph {p.num}
          </button>
        ))}
      </div>

      {paragraphs
        .filter((p) => p.num === selectedPara)
        .map((p) => (
          <div
            key={p.num}
            className="p-5 rounded-xl border border-border bg-surface space-y-3"
          >
            <div className="flex items-center justify-between gap-2">
              <span className="text-xs font-semibold text-foreground">{p.label}</span>
              <Badge variant="info">{p.badge}</Badge>
            </div>
            <p className="text-sm text-foreground leading-relaxed font-serif bg-background p-4 rounded-lg border border-border">
              {p.text}
            </p>
            <div className="p-3 rounded-lg bg-emerald-500/10 border border-emerald-500/20 text-xs text-emerald-700 dark:text-emerald-300 leading-relaxed">
              <strong>Examiner Analysis:</strong> {p.examinerNote}
            </div>
          </div>
        ))}
    </div>
  );
}

/* 5. W-T2-1 LAB: "Examiner Vision" Essay Deconstructor + Live Banned Cliché Scanner */
function Wt2ExaminerVisionAndClicheLab() {
  const [showCohesion, setShowCohesion] = useState(true);
  const [showLexical, setShowLexical] = useState(true);
  const [showGrammar, setShowGrammar] = useState(true);
  const [activeNote, setActiveNote] = useState<string>(
    'Click any highlighted segment in the Band 9 essay below to inspect why it scores Band 9 vs. Band 6.'
  );
  const [draftCheck, setDraftCheck] = useState(
    'Since the dawn of human civilization, this topic has a plethora of merits because every coin has two sides.'
  );

  const detectedCliches = BANNED_CLICHES_DICTIONARY.filter((c) =>
    draftCheck.toLowerCase().includes(c.phrase.toLowerCase())
  );

  return (
    <div className="space-y-6">
      {/* Examiner Vision Interactive Canvas */}
      <div className="rounded-xl border border-border bg-surface p-4 sm:p-6 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-border">
          <span className="font-mono text-[11px] uppercase tracking-wider text-muted-foreground">
            Examiner Vision: Band 9 Essay Lab (&quot;Compulsory Community Service&quot;)
          </span>
          <div className="flex flex-wrap items-center gap-2 text-xs">
            <button
              type="button"
              onClick={() => setShowCohesion((p) => !p)}
              className={cn(
                'px-2.5 py-1 rounded-lg font-medium border cursor-pointer transition-colors',
                showCohesion
                  ? 'bg-emerald-500/15 border-emerald-500/30 text-emerald-700 dark:text-emerald-300'
                  : 'bg-background border-border text-muted-foreground'
              )}
            >
              {showCohesion ? '✓ ' : ''}Cohesion
            </button>
            <button
              type="button"
              onClick={() => setShowLexical((p) => !p)}
              className={cn(
                'px-2.5 py-1 rounded-lg font-medium border cursor-pointer transition-colors',
                showLexical
                  ? 'bg-sky-500/15 border-sky-500/30 text-sky-700 dark:text-sky-300'
                  : 'bg-background border-border text-muted-foreground'
              )}
            >
              {showLexical ? '✓ ' : ''}Lexical Resource
            </button>
            <button
              type="button"
              onClick={() => setShowGrammar((p) => !p)}
              className={cn(
                'px-2.5 py-1 rounded-lg font-medium border cursor-pointer transition-colors',
                showGrammar
                  ? 'bg-amber-500/15 border-amber-500/30 text-amber-800 dark:text-amber-300'
                  : 'bg-background border-border text-muted-foreground'
              )}
            >
              {showGrammar ? '✓ ' : ''}Complex Grammar
            </button>
          </div>
        </div>

        <div className="text-xs sm:text-sm leading-relaxed text-foreground space-y-3 font-serif bg-background p-4 rounded-lg border border-border">
          <p>
            It is often suggested that voluntary work within the community should be instituted as a mandatory component of secondary school curricula.{' '}
            <span
              onClick={() =>
                setActiveNote(
                  'COHESION & TASK RESPONSE (Band 9): "I wholeheartedly agree with this proposition" establishes an unmistakable, unambiguous position in Sentence 2 (Band 6 equivalent: "This essay will discuss both sides").'
                )
              }
              className={
                showCohesion
                  ? 'bg-emerald-500/15 text-emerald-800 dark:text-emerald-200 border-b border-emerald-500 px-1 rounded cursor-pointer'
                  : 'cursor-pointer'
              }
            >
              I wholeheartedly agree with this proposition
            </span>
            , as mandatory service{' '}
            <span
              onClick={() =>
                setActiveNote(
                  'COMPLEX GRAMMAR & LEXICAL RESOURCE (Band 9): Non-finite participial clause ("while imparting indispensable real-world competencies") combines two high-level ideas seamlessly.'
                )
              }
              className={
                showGrammar
                  ? 'bg-amber-500/15 text-amber-900 dark:text-amber-200 border-b border-amber-500 px-1 rounded cursor-pointer'
                  : 'cursor-pointer'
              }
            >
              cultivates civic responsibility in adolescents while imparting indispensable real-world competencies
            </span>{' '}
            that traditional academic study cannot provide.
          </p>

          <p>
            The primary rationale for making public service compulsory is that it{' '}
            <span
              onClick={() =>
                setActiveNote(
                  'LEXICAL RESOURCE (Band 9): Precise academic collocations ("nurtures social empathy", "marginalized segments of society") replace repetitive Band 6 words like "helps poor people".'
                )
              }
              className={
                showLexical
                  ? 'bg-sky-500/15 text-sky-900 dark:text-sky-200 border-b border-sky-500 px-1 rounded cursor-pointer'
                  : 'cursor-pointer'
              }
            >
              nurtures social empathy and civic mindedness from an early age
            </span>
            . By participating in organized community initiatives—such as assisting at food distribution centers—students gain firsthand exposure to societal challenges.{' '}
            <span
              onClick={() =>
                setActiveNote(
                  'COHESION (Band 9): "Consequently, institutionalizing this requirement..." links the concrete example directly back to the overarching thesis (PEEL Link).'
                )
              }
              className={
                showCohesion
                  ? 'bg-emerald-500/15 text-emerald-800 dark:text-emerald-200 border-b border-emerald-500 px-1 rounded cursor-pointer'
                  : 'cursor-pointer'
              }
            >
              Consequently, institutionalizing this requirement ensures that schools develop socially conscious citizens.
            </span>
          </p>
        </div>

        <div className="p-3.5 rounded-lg border border-border bg-primary text-primary-foreground text-xs flex items-start gap-2.5">
          <Sparkles className="w-4 h-4 shrink-0 mt-0.5 opacity-80" />
          <div>
            <span className="font-mono text-[10px] uppercase tracking-wider block opacity-75 mb-0.5">
              Examiner Inspection Drawer
            </span>
            <span className="leading-relaxed">{activeNote}</span>
          </div>
        </div>
      </div>

      {/* Live Banned Cliché Detector */}
      <div className="rounded-xl border border-border bg-surface p-4 sm:p-5 space-y-3">
        <div className="flex items-center justify-between gap-2">
          <h4 className="text-sm font-semibold text-foreground flex items-center gap-2">
            <AlertTriangle className="w-4 h-4 text-amber-500" />
            <span>Live Banned Clich&eacute; &amp; Bangla L1 Scanner</span>
          </h4>
          <span className="font-mono tabular-nums text-xs text-muted-foreground">
            {detectedCliches.length} flagged
          </span>
        </div>

        <textarea
          rows={2}
          value={draftCheck}
          onChange={(e) => setDraftCheck(e.target.value)}
          placeholder="Paste or type a sentence to scan for banned coaching clichés..."
          className="w-full rounded-lg border border-border bg-background p-3 text-xs sm:text-sm text-foreground placeholder:text-muted-foreground focus:border-foreground focus:outline-none"
        />

        {detectedCliches.length > 0 ? (
          <div className="space-y-2">
            {detectedCliches.map((c) => (
              <div
                key={c.phrase}
                className="p-3 rounded-lg bg-amber-500/10 border border-amber-500/20 text-xs flex flex-col sm:flex-row sm:items-center justify-between gap-2"
              >
                <div>
                  <span className="font-semibold text-rose-600 dark:text-rose-400 line-through mr-2">
                    &ldquo;{c.phrase}&rdquo;
                  </span>
                  <span className="text-muted-foreground">{c.reason}</span>
                </div>
                <Badge variant="success" className="shrink-0">
                  Use: {c.replacement}
                </Badge>
              </div>
            ))}
          </div>
        ) : (
          <div className="text-xs text-emerald-600 dark:text-emerald-400 font-medium flex items-center gap-1.5">
            <CheckCircle2 className="w-4 h-4" />
            <span>Zero banned templates or L1 preposition traps detected!</span>
          </div>
        )}
      </div>
    </div>
  );
}

/* 6. S-1 LAB: Pronunciation Sound Mirror (F, V, Z) & Browser Voice Recorder */
function S1PhoneticMirrorAndAreaLab() {
  const [isRecording, setIsRecording] = useState(false);
  const [recordedUrl, setRecordedUrl] = useState<string | null>(null);
  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const chunksRef = useRef<Blob[]>([]);
  const lastBlobUrlRef = useRef<string | null>(null);

  useEffect(() => {
    return () => {
      if (lastBlobUrlRef.current) {
        URL.revokeObjectURL(lastBlobUrlRef.current);
        lastBlobUrlRef.current = null;
      }
      if (mediaRecorderRef.current && mediaRecorderRef.current.state !== 'inactive') {
        try {
          mediaRecorderRef.current.stop();
        } catch {
          // ignore
        }
      }
    };
  }, []);

  const drills = [
    {
      phoneme: 'F Sound (vs "P" / ফ)',
      trap: 'I pripar a kup of kopee with my klose prends.',
      model: 'I prefer a cup of coffee with my close friends.',
      articulation: 'Rest upper front teeth gently on lower lip; blow air continuously.',
    },
    {
      phoneme: 'V Sound (vs "BH" / ভ)',
      trap: 'I am bhery fond of trabeling to barious bibrant cities.',
      model: 'I am very fond of traveling to various vibrant cities.',
      articulation: 'Upper teeth on lower lip + vocal cord vibration.',
    },
    {
      phoneme: 'Z Sound (vs "J" / জ)',
      trap: 'The rejult of that reajon is jero.',
      model: 'The result of that reason is zero.',
      articulation: 'Tongue tip buzzing gently behind upper teeth.',
    },
  ];

  const speakModel = (text: string) => {
    if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
      window.speechSynthesis.cancel();
      const u = new SpeechSynthesisUtterance(text);
      u.lang = 'en-GB';
      u.rate = 0.92;
      window.speechSynthesis.speak(u);
    }
  };

  const toggleRecord = async () => {
    if (isRecording) {
      mediaRecorderRef.current?.stop();
      setIsRecording(false);
      return;
    }

    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      chunksRef.current = [];
      const recorder = new MediaRecorder(stream);
      recorder.ondataavailable = (e) => {
        if (e.data.size > 0) chunksRef.current.push(e.data);
      };
      recorder.onstop = () => {
        const blob = new Blob(chunksRef.current, { type: 'audio/webm' });
        if (lastBlobUrlRef.current) {
          URL.revokeObjectURL(lastBlobUrlRef.current);
        }
        const nextUrl = URL.createObjectURL(blob);
        lastBlobUrlRef.current = nextUrl;
        setRecordedUrl(nextUrl);
        stream.getTracks().forEach((t) => t.stop());
      };
      recorder.start();
      mediaRecorderRef.current = recorder;
      setIsRecording(true);
    } catch {
      appToast.error(
        'Microphone Access Required',
        'Please allow microphone access in your browser to compare your pronunciation.'
      );
    }
  };

  return (
    <div className="space-y-4">
      <div className="grid grid-cols-1 gap-3">
        {drills.map((d) => (
          <div
            key={d.phoneme}
            className="p-4 rounded-xl border border-border bg-surface space-y-2.5 text-xs"
          >
            <div className="flex items-center justify-between gap-2">
              <Badge variant="info" className="font-mono">
                Target Sound: {d.phoneme}
              </Badge>
              <button
                type="button"
                onClick={() => speakModel(d.model)}
                className="inline-flex items-center gap-1.5 text-foreground font-medium hover:underline cursor-pointer"
              >
                <Volume2 className="w-3.5 h-3.5" /> Hear Band 9 Model
              </button>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 pt-1">
              <div className="p-2.5 rounded-lg bg-rose-500/10 border border-rose-500/20 text-rose-700 dark:text-rose-300">
                <span className="font-semibold block mb-0.5">Bangla L1 Trap:</span>
                &ldquo;{d.trap}&rdquo;
              </div>
              <div className="p-2.5 rounded-lg bg-emerald-500/10 border border-emerald-500/20 text-emerald-700 dark:text-emerald-300">
                <span className="font-semibold block mb-0.5">Band 9 Target:</span>
                &ldquo;{d.model}&rdquo;
              </div>
            </div>
            <p className="text-muted-foreground italic">{d.articulation}</p>
          </div>
        ))}
      </div>

      {/* Self-Recording Mirror */}
      <div className="p-4 rounded-xl border border-border bg-surface flex flex-col sm:flex-row items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-3">
          <Button
            type="button"
            variant={isRecording ? 'destructive' : 'default'}
            size="default"
            onClick={toggleRecord}
            className={isRecording ? 'animate-pulse' : undefined}
          >
            {isRecording ? <Square className="w-3.5 h-3.5" /> : <Mic className="w-3.5 h-3.5" />}
            <span>{isRecording ? 'Stop Recording' : 'Record Pronunciation'}</span>
          </Button>
          <span className="text-xs text-muted-foreground">
            Read the 3 green Band 9 target sentences aloud
          </span>
        </div>

        {recordedUrl && <audio controls src={recordedUrl} className="h-8 w-full sm:w-60" />}
      </div>
    </div>
  );
}

/* 7. BG-1 LAB: Interactive Article & Preposition Fixer */
function Bg1ArticleAndPrepositionLab() {
  const [selectedFixes, setSelectedFixes] = useState<Record<number, string>>({});

  const slots = [
    {
      id: 1,
      before: '',
      options: ['The pollution', 'Pollution', 'A pollution'],
      correct: 'Pollution',
      after: ' is ',
    },
    {
      id: 2,
      before: '',
      options: ['major challenge', 'a major challenge', 'the major challenge'],
      correct: 'a major challenge',
      after: ' in ',
    },
    {
      id: 3,
      before: '',
      options: ['the developing cities.', 'developing cities.', 'a developing cities.'],
      correct: 'developing cities.',
      after: ' When ',
    },
    {
      id: 4,
      before: '',
      options: [
        'citizen uses private vehicle,',
        'a citizen uses a private vehicle,',
        'the citizen uses vehicle,',
      ],
      correct: 'a citizen uses a private vehicle,',
      after: ' carbon emissions increase ',
    },
    {
      id: 5,
      before: '',
      options: ['with 20%.', 'by 20%.', 'on 20%.'],
      correct: 'by 20%.',
      after: '',
    },
  ];

  return (
    <div className="rounded-xl border border-border bg-surface p-4 sm:p-6 space-y-4">
      <div>
        <h4 className="text-sm font-semibold text-foreground">
          Interactive Bangla-to-English Article &amp; Preposition Diagnostic
        </h4>
        <p className="text-xs text-muted-foreground mt-1">
          Select the grammatically accurate English phrase for each numbered slot below:
        </p>
      </div>

      <div className="space-y-3">
        {slots.map((slot) => {
          const chosen = selectedFixes[slot.id];
          const isRight = chosen === slot.correct;
          return (
            <div
              key={slot.id}
              className="p-3 rounded-lg border border-border bg-background flex flex-col sm:flex-row sm:items-center justify-between gap-2.5 text-xs"
            >
              <div className="flex flex-wrap items-center gap-1.5">
                <span className="font-mono font-medium text-muted-foreground mr-1">
                  #{slot.id}
                </span>
                {slot.options.map((opt) => (
                  <button
                    key={opt}
                    type="button"
                    onClick={() => setSelectedFixes((p) => ({ ...p, [slot.id]: opt }))}
                    className={cn(
                      'px-2.5 py-1 rounded-md font-medium border transition-colors cursor-pointer',
                      chosen === opt
                        ? isRight
                          ? 'bg-emerald-600 text-white border-emerald-600'
                          : 'bg-rose-600 text-white border-rose-600'
                        : 'bg-surface text-muted-foreground border-border hover:text-foreground'
                    )}
                  >
                    {opt}
                  </button>
                ))}
              </div>
              {chosen && (
                <span
                  className={cn(
                    'font-medium shrink-0',
                    isRight
                      ? 'text-emerald-600 dark:text-emerald-400'
                      : 'text-rose-600 dark:text-rose-400'
                  )}
                >
                  {isRight ? '✓ Band 9 Grammar' : `✗ Use: "${slot.correct}"`}
                </span>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}
