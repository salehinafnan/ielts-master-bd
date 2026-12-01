'use client';

import React, { useState, useRef, useMemo, useSyncExternalStore } from 'react';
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
import { Badge } from '@/components/ui/badge';
import { appToast } from '@/components/ui/toast';
import { cn } from 'cn';
import {
  CheckCircle2,
  XCircle,
  Keyboard,
  Copy,
  AlertTriangle,
  RotateCcw,
  Target,
} from 'lucide-react';

const TARGET_WPM_WORDS = SAMPLE_WPM_SENTENCE.split(' ');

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

export default function Cd1CopyPasteAndWpmLab() {
  useAcademyHydrated();
  const updateWpm = useAcademyStore((state) => state.updateWpm);
  const bestWpm = useAcademyStore((state) => state.bestWpm);
  const bestWpmAccuracy = useAcademyStore((state) => state.bestWpmAccuracy);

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
      <CopyPasteSplitDrill />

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

        <div
          onClick={focusTypingSurface}
          className={cn(
            'relative rounded-xl bg-background border transition-all p-5 sm:p-6 select-none cursor-text space-y-4 overflow-hidden',
            isFocused
              ? 'border-foreground ring-2 ring-foreground/10'
              : 'border-border hover:border-foreground/40'
          )}
        >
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
