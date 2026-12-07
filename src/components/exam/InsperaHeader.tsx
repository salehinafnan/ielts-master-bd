'use client';

import React, { useState, useEffect, useRef, useSyncExternalStore } from 'react';
import { useRouter } from 'next/navigation';
import {
  EyeOff,
  AlertTriangle,
  CheckCircle2,
  ListChecks,
  Flag,
  Clock,
  ArrowLeft,
  SlidersHorizontal,
  HelpCircle,
  X,
  Check,
} from 'lucide-react';
import { useExamStore, ExamContrast, ExamTextSize } from '@/store/useExamStore';
import {
  INSPERA_CONTRAST_THEMES,
  CONTRAST_LABELS,
  TEXT_SIZE_LABELS,
  InsperaThemeTokens,
} from '@/components/exam/inspera-theme';

interface InsperaHeaderProps {
  testTitle: string;
  totalQuestions?: number;
  onSubmit?: () => void;
  /** Called when the clock reaches zero. Defaults to onSubmit. */
  onTimeExpired?: () => void;
  onNavigate?: (questionNumber: number) => void;
  submitLabel?: string;
  showReviewButton?: boolean;
}

let sharedClockMs = 0;
let sharedClockTimer: ReturnType<typeof setInterval> | null = null;
const clockListeners = new Set<() => void>();

function subscribeExamClock(callback: () => void) {
  if (clockListeners.size === 0) {
    sharedClockMs = Date.now();
    sharedClockTimer = setInterval(() => {
      sharedClockMs = Date.now();
      clockListeners.forEach((listener) => listener());
    }, 1000);
  }
  clockListeners.add(callback);
  return () => {
    clockListeners.delete(callback);
    if (clockListeners.size === 0 && sharedClockTimer !== null) {
      clearInterval(sharedClockTimer);
      sharedClockTimer = null;
    }
  };
}

function getExamClockSnapshot() {
  return sharedClockMs;
}

function getExamClockServerSnapshot() {
  return 0;
}

const ExamClock = React.memo(function ExamClock({
  theme,
  onExpire,
}: {
  theme: InsperaThemeTokens;
  onExpire?: () => void;
}) {
  const activeTestId = useExamStore((state) => state.activeTestId);
  const examEndsAt = useExamStore((state) => state.examEndsAt);
  const nowMs = useSyncExternalStore(
    subscribeExamClock,
    getExamClockSnapshot,
    getExamClockServerSnapshot
  );

  const hasAutoSubmittedRef = useRef(false);
  const onExpireRef = useRef(onExpire);
  const prevSessionKeyRef = useRef<string | null>(null);

  useEffect(() => {
    onExpireRef.current = onExpire;
  }, [onExpire]);

  const sessionKey = activeTestId && examEndsAt ? `${activeTestId}:${examEndsAt}` : null;
  useEffect(() => {
    if (prevSessionKeyRef.current !== sessionKey) {
      prevSessionKeyRef.current = sessionKey;
      hasAutoSubmittedRef.current = false;
    }
  }, [sessionKey]);

  const isClockReady = nowMs > 0 && examEndsAt !== null;
  const remainingSeconds = isClockReady
    ? Math.max(0, Math.ceil((examEndsAt - nowMs) / 1000))
    : 0;

  useEffect(() => {
    if (
      activeTestId &&
      isClockReady &&
      remainingSeconds === 0 &&
      !hasAutoSubmittedRef.current
    ) {
      hasAutoSubmittedRef.current = true;
      onExpireRef.current?.();
    }
  }, [activeTestId, isClockReady, remainingSeconds]);

  const minutes = Math.floor(remainingSeconds / 60);
  const seconds = remainingSeconds % 60;
  const formattedTime = isClockReady
    ? `${String(minutes).padStart(2, '0')}:${String(seconds).padStart(2, '0')}`
    : '--:--';
  const isTimeCritical = isClockReady && remainingSeconds > 0 && remainingSeconds <= 300;

  return (
    <div className="flex items-center justify-center shrink-0">
      <div
        className={`px-2.5 sm:px-3.5 py-1 rounded-[4px] border font-mono tabular-nums flex items-center gap-1.5 text-xs sm:text-sm font-bold tracking-wider ${
          isTimeCritical ? `${theme.timerCritical} animate-pulse` : theme.timerNormal
        }`}
        aria-label={`Time remaining: ${formattedTime}`}
      >
        <Clock className="w-3.5 h-3.5 shrink-0" />
        <span>{formattedTime}</span>
        <span className={`hidden lg:inline text-[11px] font-sans font-normal ${theme.mutedText}`}>
          left
        </span>
      </div>
    </div>
  );
});

export const InsperaHeader = React.memo(function InsperaHeader({
  testTitle,
  totalQuestions = 40,
  onSubmit,
  onTimeExpired,
  onNavigate,
  submitLabel = 'Submit',
  showReviewButton = true,
}: InsperaHeaderProps) {
  const router = useRouter();
  const examContrast: ExamContrast = useExamStore((state) => state.examContrast ?? 'white');
  const examTextSize: ExamTextSize = useExamStore((state) => state.examTextSize ?? 'standard');
  const setExamContrast = useExamStore((state) => state.setExamContrast);
  const setExamTextSize = useExamStore((state) => state.setExamTextSize);

  const theme = INSPERA_CONTRAST_THEMES[examContrast];

  const [isScreenHidden, setIsScreenHidden] = useState(false);
  const [isSettingsOpen, setIsSettingsOpen] = useState(false);
  const [isHelpOpen, setIsHelpOpen] = useState(false);
  const [isExitOpen, setIsExitOpen] = useState(false);
  const [isReviewModalOpen, setIsReviewModalOpen] = useState(false);
  const [isSubmitModalOpen, setIsSubmitModalOpen] = useState(false);
  const settingsRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setIsSettingsOpen(false);
        setIsHelpOpen(false);
        setIsExitOpen(false);
        setIsReviewModalOpen(false);
        setIsSubmitModalOpen(false);
      }
    };
    const handleClickOutside = (e: MouseEvent) => {
      if (settingsRef.current && !settingsRef.current.contains(e.target as Node)) {
        setIsSettingsOpen(false);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    window.addEventListener('mousedown', handleClickOutside);
    return () => {
      window.removeEventListener('keydown', handleKeyDown);
      window.removeEventListener('mousedown', handleClickOutside);
    };
  }, []);

  return (
    <>
      <header
        className={`h-13 sm:h-14 px-2.5 sm:px-4 grid grid-cols-[1fr_auto_1fr] items-center gap-2 shrink-0 select-none z-30 ${theme.header}`}
      >
        {/* Left: Confirmation-gated Exit + Candidate Title */}
        <div className="flex items-center gap-2 sm:gap-2.5 min-w-0">
          <button
            type="button"
            onClick={() => setIsExitOpen(true)}
            className={`h-8 px-2 sm:px-2.5 rounded-[4px] text-xs font-medium inline-flex items-center gap-1.5 transition-colors shrink-0 cursor-pointer ${theme.secondaryButton}`}
            title="Exit Exam"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            <span className="hidden sm:inline">Exit</span>
          </button>

          <div className="min-w-0 flex items-center gap-2">
            <span
              className={`hidden md:inline-flex px-1.5 py-0.5 rounded-[3px] text-[10px] font-bold uppercase tracking-wider shrink-0 ${theme.cardMuted}`}
            >
              CD-IELTS
            </span>
            <span className="font-semibold text-xs sm:text-sm truncate">{testTitle}</span>
          </div>
        </div>

        {/* Center: isolated countdown clock */}
        <ExamClock theme={theme} onExpire={onTimeExpired ?? onSubmit} />

        {/* Right: Settings, Help, Hide, optional Review, Submit */}
        <div className="flex items-center justify-end gap-1 sm:gap-1.5 min-w-0">
          {/* Settings Dropdown */}
          <div className="relative" ref={settingsRef}>
            <button
              type="button"
              onClick={() => setIsSettingsOpen((prev) => !prev)}
              aria-expanded={isSettingsOpen}
              className={`h-8 px-2 sm:px-2.5 rounded-[4px] text-xs font-medium inline-flex items-center gap-1.5 transition-colors cursor-pointer ${theme.secondaryButton}`}
              title="Accessibility Settings"
            >
              <SlidersHorizontal className="w-3.5 h-3.5" />
              <span className="hidden lg:inline">Settings</span>
            </button>

            {isSettingsOpen && (
              <div
                role="dialog"
                aria-label="Exam display settings"
                className={`absolute right-0 mt-1.5 w-64 rounded-[6px] p-3.5 z-50 space-y-4 ${theme.popover}`}
              >
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold uppercase tracking-wider">Display Settings</span>
                  <button
                    type="button"
                    onClick={() => setIsSettingsOpen(false)}
                    className={`p-1 rounded ${theme.mutedText}`}
                    aria-label="Close settings"
                  >
                    <X className="w-3.5 h-3.5" />
                  </button>
                </div>

                <div className="space-y-1.5">
                  <span className={`text-[11px] font-semibold uppercase tracking-wider block ${theme.mutedText}`}>
                    Contrast
                  </span>
                  <div className="space-y-1">
                    {CONTRAST_LABELS.map((item) => {
                      const active = examContrast === item.value;
                      return (
                        <button
                          key={item.value}
                          type="button"
                          onClick={() => setExamContrast(item.value)}
                          className={`w-full px-2.5 py-1.5 rounded-[4px] border text-xs flex items-center justify-between transition-colors cursor-pointer ${
                            active ? theme.optionActive : theme.optionIdle
                          }`}
                        >
                          <span className="flex items-center gap-2 font-medium">
                            <span
                              className={`inline-flex items-center justify-center w-5 h-5 rounded-[3px] border text-[10px] font-bold ${item.sampleClass}`}
                            >
                              Aa
                            </span>
                            {item.label}
                          </span>
                          {active && <Check className="w-3.5 h-3.5 shrink-0" />}
                        </button>
                      );
                    })}
                  </div>
                </div>

                <div className="space-y-1.5">
                  <span className={`text-[11px] font-semibold uppercase tracking-wider block ${theme.mutedText}`}>
                    Text size
                  </span>
                  <div className="grid grid-cols-3 gap-1">
                    {TEXT_SIZE_LABELS.map((item) => {
                      const active = examTextSize === item.value;
                      return (
                        <button
                          key={item.value}
                          type="button"
                          onClick={() => setExamTextSize(item.value)}
                          className={`py-1.5 px-1.5 rounded-[4px] border text-[11px] font-medium transition-colors cursor-pointer ${
                            active ? theme.activeTab : theme.idleTab
                          }`}
                        >
                          {item.label}
                        </button>
                      );
                    })}
                  </div>
                </div>
              </div>
            )}
          </div>

          <button
            type="button"
            onClick={() => setIsHelpOpen(true)}
            className={`h-8 px-2 sm:px-2.5 rounded-[4px] text-xs font-medium inline-flex items-center gap-1.5 transition-colors cursor-pointer ${theme.secondaryButton}`}
            title="Test Center Help"
          >
            <HelpCircle className="w-3.5 h-3.5" />
            <span className="hidden lg:inline">Help</span>
          </button>

          <button
            type="button"
            onClick={() => setIsScreenHidden(true)}
            className={`h-8 px-2 sm:px-2.5 rounded-[4px] text-xs font-medium inline-flex items-center gap-1.5 transition-colors cursor-pointer ${theme.secondaryButton}`}
            title="Hide Screen"
          >
            <EyeOff className="w-3.5 h-3.5" />
            <span className="hidden md:inline">Hide</span>
          </button>

          {showReviewButton && (
            <button
              type="button"
              onClick={() => setIsReviewModalOpen(true)}
              className={`h-8 px-2 sm:px-2.5 rounded-[4px] text-xs font-medium inline-flex items-center gap-1.5 transition-colors cursor-pointer ${theme.secondaryButton}`}
              title="Question Overview"
            >
              <ListChecks className="w-3.5 h-3.5" />
              <span className="hidden xl:inline">Overview</span>
            </button>
          )}

          <button
            type="button"
            onClick={() => setIsSubmitModalOpen(true)}
            className={`h-8 px-2.5 sm:px-3.5 rounded-[4px] text-xs font-semibold inline-flex items-center gap-1.5 transition-colors cursor-pointer ${theme.accentButton}`}
          >
            <CheckCircle2 className="w-3.5 h-3.5" />
            <span>{submitLabel}</span>
          </button>
        </div>
      </header>

      {/* SCREEN HIDDEN OVERLAY */}
      {isScreenHidden && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Exam screen hidden"
          className="fixed inset-0 z-50 bg-[#111827] flex flex-col items-center justify-center p-6 text-white text-center"
        >
          <div className="max-w-md space-y-4">
            <EyeOff className="w-12 h-12 mx-auto text-[#9ca3af]" />
            <h2 className="text-xl font-bold">Screen Hidden</h2>
            <p className="text-[#d1d5db] text-sm leading-relaxed">
              Your exam screen is hidden. Per official CD-IELTS test centre rules, the countdown timer continues running in the background.
            </p>
            <button
              type="button"
              onClick={() => setIsScreenHidden(false)}
              className="px-5 py-2 bg-[#0052cc] hover:bg-[#0043a8] text-white font-semibold rounded-[4px] text-sm transition-colors cursor-pointer"
            >
              Resume Test
            </button>
          </div>
        </div>
      )}

      {/* HELP MODAL */}
      {isHelpOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Exam help guide"
          className="fixed inset-0 z-50 bg-black/55 flex items-center justify-center p-4"
        >
          <div className={`rounded-[6px] max-w-lg w-full p-5 sm:p-6 shadow-2xl space-y-4 ${theme.modal}`}>
            <div className={`flex items-center justify-between pb-3 border-b ${theme.border}`}>
              <h3 className="text-base font-bold flex items-center gap-2">
                <HelpCircle className="w-4 h-4" />
                CD-IELTS Interface Guide
              </h3>
              <button
                type="button"
                onClick={() => setIsHelpOpen(false)}
                className={`p-1 rounded ${theme.mutedText}`}
                aria-label="Close help"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <ul className={`space-y-2.5 text-xs sm:text-sm leading-relaxed ${theme.mutedText}`}>
              <li>
                <strong className="font-semibold">Highlighting &amp; Notes (Reading):</strong> Select any text in the passage and right-click (or lift your finger on touch screens) to highlight yellow or attach a sticky note.
              </li>
              <li>
                <strong className="font-semibold">Split-Pane Resizing:</strong> Drag the vertical divider handle between the passage/prompt and answer panel to adjust column widths.
              </li>
              <li>
                <strong className="font-semibold">Review Flag:</strong> Check the Review box in the bottom bar to mark any question with an amber indicator before submitting.
              </li>
              <li>
                <strong className="font-semibold">Audio Rules (Listening):</strong> Per real CD-IELTS regulations, audio plays sequentially without fast-forward or rewind seeking.
              </li>
              <li>
                <strong className="font-semibold">Display Accessibility:</strong> Open Settings in the top bar anytime to switch Contrast or Text Size.
              </li>
            </ul>

            <div className={`pt-3 border-t flex justify-end ${theme.border}`}>
              <button
                type="button"
                onClick={() => setIsHelpOpen(false)}
                className={`px-4 py-1.5 rounded-[4px] text-xs sm:text-sm font-semibold cursor-pointer ${theme.accentButton}`}
              >
                OK, Return to Test
              </button>
            </div>
          </div>
        </div>
      )}

      {/* CONFIRMATION-GATED EXIT MODAL */}
      {isExitOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Confirm exit exam"
          className="fixed inset-0 z-50 bg-black/55 flex items-center justify-center p-4"
        >
          <div className={`rounded-[6px] max-w-md w-full p-5 sm:p-6 shadow-2xl space-y-4 ${theme.modal}`}>
            <div className="flex items-start gap-3">
              <AlertTriangle className="w-5 h-5 text-amber-600 shrink-0 mt-0.5" />
              <div className="space-y-1">
                <h3 className="text-base font-bold">Leave Active Test?</h3>
                <p className={`text-xs sm:text-sm leading-relaxed ${theme.mutedText}`}>
                  Your answers, highlights, and remaining timer state are saved locally in this browser if you resume before time expires.
                </p>
              </div>
            </div>

            <div className={`flex items-center justify-end gap-2 pt-3 border-t ${theme.border}`}>
              <button
                type="button"
                onClick={() => setIsExitOpen(false)}
                className={`px-4 py-1.5 rounded-[4px] text-xs sm:text-sm font-medium cursor-pointer ${theme.secondaryButton}`}
              >
                Stay in Exam
              </button>
              <button
                type="button"
                onClick={() => {
                  setIsExitOpen(false);
                  router.push('/tests');
                }}
                className={`px-4 py-1.5 rounded-[4px] text-xs sm:text-sm font-semibold cursor-pointer ${theme.accentButton}`}
              >
                Exit to Catalog
              </button>
            </div>
          </div>
        </div>
      )}

      {/* REVIEW OVERVIEW PALETTE MODAL (Mounted only when open) */}
      {isReviewModalOpen && (
        <ExamOverviewModal
          theme={theme}
          totalQuestions={totalQuestions}
          onNavigate={onNavigate}
          onClose={() => setIsReviewModalOpen(false)}
        />
      )}

      {/* CONFIRM SUBMISSION MODAL (Mounted only when open) */}
      {isSubmitModalOpen && (
        <ExamSubmitModal
          theme={theme}
          totalQuestions={totalQuestions}
          onNavigate={onNavigate}
          onSubmit={onSubmit}
          onClose={() => setIsSubmitModalOpen(false)}
        />
      )}
    </>
  );
});

function ExamOverviewModal({
  theme,
  totalQuestions,
  onNavigate,
  onClose,
}: {
  theme: InsperaThemeTokens;
  totalQuestions: number;
  onNavigate?: (questionNumber: number) => void;
  onClose: () => void;
}) {
  const answers = useExamStore((state) => state.answers);
  const flaggedQuestions = useExamStore((state) => state.flaggedQuestions);

  let answeredCount = 0;
  for (let i = 1; i <= totalQuestions; i++) {
    if (answers[i] && answers[i].trim() !== '') {
      answeredCount++;
    }
  }
  const unansweredCount = totalQuestions - answeredCount;
  const activeFlaggedCount = flaggedQuestions.filter((q) => q <= totalQuestions).length;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Question review overview"
      className="fixed inset-0 z-50 bg-black/55 flex items-center justify-center p-4"
    >
      <div
        className={`rounded-[6px] max-w-2xl w-full p-5 sm:p-6 shadow-2xl flex flex-col max-h-[85vh] ${theme.modal}`}
      >
        <div className={`flex items-center justify-between pb-3 border-b ${theme.border}`}>
          <h3 className="text-base font-bold flex items-center gap-2">
            <ListChecks className="w-4 h-4" />
            Question Palette &amp; Review Overview
          </h3>
          <button
            type="button"
            onClick={onClose}
            className={`p-1 rounded ${theme.mutedText}`}
            aria-label="Close overview"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className={`flex flex-wrap items-center gap-4 py-3 text-xs border-b ${theme.border} ${theme.mutedText}`}>
          <span className="flex items-center gap-1.5">
            <span className={`w-3 h-3 rounded-[2px] inline-block ${theme.paletteAnswered}`} />
            Answered ({answeredCount})
          </span>
          <span className="flex items-center gap-1.5">
            <span className={`w-3 h-3 rounded-[2px] inline-block ${theme.paletteIdle}`} />
            Unanswered ({unansweredCount})
          </span>
          <span className="flex items-center gap-1.5">
            <span className="w-2.5 h-2.5 rounded-full bg-amber-500 inline-block" />
            Flagged ({activeFlaggedCount})
          </span>
        </div>

        <div className="grid grid-cols-5 sm:grid-cols-8 md:grid-cols-10 gap-2 py-4 overflow-y-auto overscroll-contain flex-1">
          {Array.from({ length: totalQuestions }, (_, i) => i + 1).map((qNum) => {
            const isAnswered = Boolean(answers[qNum] && answers[qNum].trim() !== '');
            const isFlagged = flaggedQuestions.includes(qNum);

            return (
              <button
                key={qNum}
                type="button"
                onClick={() => {
                  if (onNavigate) onNavigate(qNum);
                  onClose();
                }}
                className={`relative h-9 rounded-[4px] text-xs tabular-nums flex items-center justify-center transition-colors cursor-pointer ${
                  isAnswered ? theme.paletteAnswered : theme.paletteIdle
                }`}
              >
                {qNum}
                {isFlagged && (
                  <span className="absolute -top-1 -right-1 w-2.5 h-2.5 bg-amber-500 rounded-full border border-white" />
                )}
              </button>
            );
          })}
        </div>

        <div className={`pt-3 border-t flex justify-end ${theme.border}`}>
          <button
            type="button"
            onClick={onClose}
            className={`px-4 py-1.5 rounded-[4px] text-xs sm:text-sm font-medium cursor-pointer ${theme.secondaryButton}`}
          >
            Back to Test
          </button>
        </div>
      </div>
    </div>
  );
}

function ExamSubmitModal({
  theme,
  totalQuestions,
  onNavigate,
  onSubmit,
  onClose,
}: {
  theme: InsperaThemeTokens;
  totalQuestions: number;
  onNavigate?: (questionNumber: number) => void;
  onSubmit?: () => void;
  onClose: () => void;
}) {
  const answers = useExamStore((state) => state.answers);
  const flaggedQuestions = useExamStore((state) => state.flaggedQuestions);

  const unansweredQuestions: number[] = [];
  for (let i = 1; i <= totalQuestions; i++) {
    if (!answers[i] || answers[i].trim() === '') {
      unansweredQuestions.push(i);
    }
  }
  const activeFlagged = flaggedQuestions.filter((q) => q <= totalQuestions);

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Confirm test submission"
      className="fixed inset-0 z-50 bg-black/55 flex items-center justify-center p-4"
    >
      <div className={`rounded-[6px] max-w-lg w-full p-5 sm:p-6 shadow-2xl space-y-4 ${theme.modal}`}>
        <div className="flex items-center gap-2.5">
          <AlertTriangle className="w-5 h-5 text-amber-600 shrink-0" />
          <h3 className="text-base sm:text-lg font-bold">Confirm Test Submission</h3>
        </div>

        <div className={`space-y-2 text-xs sm:text-sm p-3.5 rounded-[4px] tabular-nums ${theme.cardMuted}`}>
          <div className="flex justify-between items-center">
            <span>Total Questions / Tasks:</span>
            <span className="font-semibold">{totalQuestions}</span>
          </div>
          <div className="flex justify-between items-center">
            <span>Completed:</span>
            <span className="font-semibold text-emerald-700">
              {totalQuestions - unansweredQuestions.length}
            </span>
          </div>
          <div className="flex justify-between items-center">
            <span>Unanswered:</span>
            <span className={`font-semibold ${unansweredQuestions.length > 0 ? 'text-amber-700' : ''}`}>
              {unansweredQuestions.length}
            </span>
          </div>
          <div className="flex justify-between items-center">
            <span>Flagged for Review:</span>
            <span className={`font-semibold ${activeFlagged.length > 0 ? 'text-amber-700' : ''}`}>
              {activeFlagged.length}
            </span>
          </div>
        </div>

        {unansweredQuestions.length > 0 && onNavigate && (
          <div className="space-y-1.5">
            <span className={`text-xs font-medium ${theme.mutedText}`}>
              Unanswered items (select to jump):
            </span>
            <div className={`flex flex-wrap gap-1.5 max-h-24 overflow-y-auto overscroll-contain p-2 rounded-[4px] ${theme.cardMuted}`}>
              {unansweredQuestions.map((q) => (
                <button
                  key={q}
                  type="button"
                  onClick={() => {
                    onNavigate(q);
                    onClose();
                  }}
                  className={`px-2 py-0.5 rounded-[3px] text-xs tabular-nums cursor-pointer ${theme.secondaryButton}`}
                >
                  Q{q}
                </button>
              ))}
            </div>
          </div>
        )}

        {activeFlagged.length > 0 && onNavigate && (
          <div className="space-y-1.5">
            <span className={`text-xs font-medium flex items-center gap-1 ${theme.mutedText}`}>
              <Flag className="w-3.5 h-3.5 text-amber-600" /> Flagged items:
            </span>
            <div className={`flex flex-wrap gap-1.5 max-h-20 overflow-y-auto overscroll-contain p-2 rounded-[4px] ${theme.cardMuted}`}>
              {activeFlagged.map((q) => (
                <button
                  key={q}
                  type="button"
                  onClick={() => {
                    onNavigate(q);
                    onClose();
                  }}
                  className="px-2 py-0.5 rounded-[3px] text-xs tabular-nums bg-amber-100 border border-amber-400 text-amber-950 hover:bg-amber-200 cursor-pointer"
                >
                  Q{q}
                </button>
              ))}
            </div>
          </div>
        )}

        <div className={`flex items-center justify-end gap-2 pt-3 border-t ${theme.border}`}>
          <button
            type="button"
            onClick={onClose}
            className={`px-4 py-1.5 rounded-[4px] text-xs sm:text-sm font-medium transition-colors cursor-pointer ${theme.secondaryButton}`}
          >
            Return to Test
          </button>
          <button
            type="button"
            onClick={() => {
              onClose();
              if (onSubmit) onSubmit();
            }}
            className={`px-4 py-1.5 rounded-[4px] text-xs sm:text-sm font-semibold transition-colors cursor-pointer ${theme.accentButton}`}
          >
            Confirm &amp; Submit
          </button>
        </div>
      </div>
    </div>
  );
}
