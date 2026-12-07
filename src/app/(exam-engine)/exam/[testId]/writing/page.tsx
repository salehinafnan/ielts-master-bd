'use client';

import React, {
  useState,
  useEffect,
  useMemo,
  useCallback,
  useRef,
  useDeferredValue,
} from 'react';
import Image from 'next/image';
import { useParams, useRouter } from 'next/navigation';
import {
  useExamStore,
  ensureExamStoreRehydrated,
  ExamContrast,
  ExamTextSize,
} from '@/store/useExamStore';
import { InsperaHeader } from '@/components/exam/InsperaHeader';
import { MobileExamWarning } from '@/components/exam/MobileExamWarning';
import { SplitPaneLayout } from '@/components/exam/SplitPaneLayout';
import { ExamSessionConflict } from '@/components/exam/ExamSessionConflict';
import {
  INSPERA_CONTRAST_THEMES,
  INSPERA_TEXT_SIZES,
  InsperaThemeTokens,
  InsperaTextSizeTokens,
} from '@/components/exam/inspera-theme';
import { AIWritingEvaluation } from '@/lib/types';
import { BANNED_CLICHES_DICTIONARY } from '@/lib/banned-cliches';
import { appToast } from '@/components/ui/toast';
import {
  Sparkles,
  Loader2,
  CheckCircle2,
  AlertCircle,
  AlertTriangle,
  Lock,
  BookOpen,
  FileCheck,
  ChevronDown,
  ChevronUp,
  Award,
  ArrowRight,
  PenTool,
  Check,
  RefreshCw,
  ExternalLink,
  FileText,
  Edit3,
  Lightbulb,
} from 'lucide-react';

interface WritingPromptData {
  task1: {
    title: string;
    prompt: string;
    imageUrl?: string;
    chartType?: string;
    imageDescription?: string;
    minWords: number;
  };
  task2: {
    title: string;
    prompt: string;
    imageUrl?: string;
    minWords: number;
  };
}

interface RawWritingTask {
  taskNumber?: number;
  title?: string;
  promptText?: string;
  prompt?: string;
  imageUrl?: string;
  type?: string;
  chartType?: string;
  imageDescription?: string;
  minWords?: number;
}

interface WritingTaskResult {
  evaluation: AIWritingEvaluation;
  attemptId: string | null;
  wordCount: number;
}

type GradeOutcome = 'graded' | 'limit';

/** The built-in bar chart only belongs to the internet-access prompt. */
function isInternetAccessPrompt(prompt: string): boolean {
  return /households with access to the internet/i.test(prompt);
}

interface RawWritingContentJson {
  tasks?: RawWritingTask[];
  task1?: RawWritingTask;
  task2?: RawWritingTask;
}

const DEFAULT_PROMPTS: WritingPromptData = {
  task1: {
    title: 'Task 1: Academic Report',
    prompt:
      'The bar chart below shows the percentage of households with access to the internet in five countries in 2005 and 2015.\n\nSummarise the information by selecting and reporting the main features, and make comparisons where relevant.\n\nWrite at least 150 words.',
    chartType: 'bar_chart',
    minWords: 150,
  },
  task2: {
    title: 'Task 2: Academic Essay',
    prompt:
      'Some people believe that universities should focus on providing academic skills and theoretical knowledge, while others think they should prepare students for employment.\n\nDiscuss both views and give your own opinion.\n\nWrite at least 250 words.',
    minWords: 250,
  },
};

function getWordCount(text: string): number {
  const trimmed = text.trim();
  if (!trimmed) return 0;
  return trimmed.split(/\s+/).filter(Boolean).length;
}

const InternetAccessBarChart = React.memo(function InternetAccessBarChart() {
  const chartData = [
    { country: 'USA', val2005: 60, val2015: 85 },
    { country: 'UK', val2005: 55, val2015: 90 },
    { country: 'Japan', val2005: 65, val2015: 93 },
    { country: 'Brazil', val2005: 20, val2015: 58 },
    { country: 'Nigeria', val2005: 5, val2015: 35 },
  ];

  return (
    <div className="mt-4 rounded-[4px] border border-[#cfd5de] bg-white p-4 sm:p-5 text-[#111827]">
      <div className="mb-4 text-center">
        <h4 className="font-bold text-xs sm:text-sm md:text-base text-[#111827] tracking-tight">
          Percentage of Households with Internet Access (2005 vs 2015)
        </h4>
      </div>

      <div className="flex justify-center gap-6 mb-4 text-xs font-semibold">
        <div className="flex items-center gap-2">
          <span className="inline-block w-3 h-3 rounded-xs bg-[#0052cc]" />
          <span className="text-[#374151]">2005</span>
        </div>
        <div className="flex items-center gap-2">
          <span className="inline-block w-3 h-3 rounded-xs bg-emerald-600" />
          <span className="text-[#374151]">2015</span>
        </div>
      </div>

      <div className="relative pt-6 pb-2 border-b-2 border-l-2 border-[#9ca3af]">
        <div className="absolute inset-0 flex flex-col justify-between pointer-events-none opacity-25">
          <div className="border-b border-[#9ca3af] w-full" />
          <div className="border-b border-[#9ca3af] w-full" />
          <div className="border-b border-[#9ca3af] w-full" />
          <div className="border-b border-[#9ca3af] w-full" />
          <div className="border-b border-[#9ca3af] w-full" />
        </div>

        <div className="relative grid grid-cols-5 gap-1.5 sm:gap-4 items-end h-44 sm:h-52 px-1 sm:px-2 z-10">
          {chartData.map((item) => (
            <div key={item.country} className="flex flex-col items-center h-full justify-end">
              <div className="flex items-end justify-center gap-1 sm:gap-1.5 w-full h-full">
                <div className="flex flex-col items-center flex-1 max-w-6.5 h-full justify-end">
                  <span className="text-[9px] sm:text-[10px] font-bold tabular-nums text-[#0052cc] mb-0.5">
                    {item.val2005}%
                  </span>
                  <div
                    className="w-full bg-[#0052cc] rounded-t-xs transition-all duration-300"
                    style={{ height: `${item.val2005}%` }}
                    title={`2005: ${item.val2005}%`}
                  />
                </div>
                <div className="flex flex-col items-center flex-1 max-w-6.5 h-full justify-end">
                  <span className="text-[9px] sm:text-[10px] font-bold tabular-nums text-emerald-700 mb-0.5">
                    {item.val2015}%
                  </span>
                  <div
                    className="w-full bg-emerald-600 rounded-t-xs transition-all duration-300"
                    style={{ height: `${item.val2015}%` }}
                    title={`2015: ${item.val2015}%`}
                  />
                </div>
              </div>
              <span className="text-[11px] sm:text-xs font-bold text-[#1f2937] mt-2 truncate w-full text-center">
                {item.country}
              </span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
});

const TaskDraftIndicator = React.memo(function TaskDraftIndicator({
  taskNumber,
}: {
  taskNumber: 1 | 2;
}) {
  const hasDraft = useExamStore((state) => Boolean(state.answers[taskNumber]?.trim()));
  if (!hasDraft) return null;
  return <span className="w-2 h-2 rounded-full bg-emerald-500" aria-label={`Task ${taskNumber} drafted`} />;
});

const MobileWriteLabel = React.memo(function MobileWriteLabel({
  activeTask,
}: {
  activeTask: 1 | 2;
}) {
  const wordCount = useExamStore((state) => getWordCount(state.answers[activeTask] || ''));
  return <span>Write ({wordCount}w)</span>;
});

interface WritingEditorPaneProps {
  activeTask: 1 | 2;
  minWords: number;
  isSubmitting: boolean;
  submitError: string | null;
  coachHintsEnabled: boolean;
  theme: InsperaThemeTokens;
  sizeTokens: InsperaTextSizeTokens;
  flushRef: React.RefObject<() => void>;
  onRequestSubmit: () => void;
  /** Time is up: the essay can be read and re-submitted but not edited. */
  readOnly: boolean;
}

const WritingEditorPane = React.memo(function WritingEditorPane({
  activeTask,
  minWords,
  isSubmitting,
  submitError,
  coachHintsEnabled,
  theme,
  sizeTokens,
  flushRef,
  onRequestSubmit,
  readOnly,
}: WritingEditorPaneProps) {
  const [draft, setDraft] = useState<string>(
    () => useExamStore.getState().answers[activeTask] || ''
  );
  const latestDraftRef = useRef<string>(draft);
  const debounceTimerRef = useRef<number | null>(null);

  const flushToStore = useCallback(() => {
    if (debounceTimerRef.current !== null) {
      window.clearTimeout(debounceTimerRef.current);
      debounceTimerRef.current = null;
    }
    if (useExamStore.getState().answers[activeTask] !== latestDraftRef.current) {
      useExamStore.getState().setAnswer(activeTask, latestDraftRef.current);
    }
  }, [activeTask]);

  useEffect(() => {
    flushRef.current = flushToStore;
  }, [flushRef, flushToStore]);

  useEffect(() => {
    const handleBeforeUnload = () => flushToStore();
    window.addEventListener('beforeunload', handleBeforeUnload);
    return () => {
      window.removeEventListener('beforeunload', handleBeforeUnload);
      flushToStore();
    };
  }, [flushToStore]);

  const handleChange = (e: React.ChangeEvent<HTMLTextAreaElement>) => {
    if (readOnly) return;
    const nextValue = e.target.value;
    latestDraftRef.current = nextValue;
    setDraft(nextValue);

    if (debounceTimerRef.current !== null) {
      window.clearTimeout(debounceTimerRef.current);
    }
    debounceTimerRef.current = window.setTimeout(() => {
      debounceTimerRef.current = null;
      useExamStore.getState().setAnswer(activeTask, latestDraftRef.current);
    }, 350);
  };

  const deferredDraft = useDeferredValue(draft);
  const wordCount = useMemo(() => getWordCount(draft), [draft]);

  const detectedCliches = useMemo(() => {
    if (!coachHintsEnabled || !deferredDraft) return [];
    const lower = deferredDraft.toLowerCase();
    return BANNED_CLICHES_DICTIONARY.filter((item) =>
      lower.includes(item.phrase.toLowerCase())
    );
  }, [coachHintsEnabled, deferredDraft]);

  let wordBadgeClass = 'border-rose-400 bg-rose-50 text-rose-800';
  let wordStatusText = `${minWords - wordCount} words below minimum`;

  if (wordCount >= minWords) {
    wordBadgeClass = 'border-emerald-500 bg-emerald-50 text-emerald-800';
    wordStatusText = 'Minimum word requirement satisfied';
  } else if (wordCount >= minWords - 10) {
    wordBadgeClass = 'border-amber-500 bg-amber-50 text-amber-800';
    wordStatusText = `Almost there! ${minWords - wordCount} words to minimum`;
  }

  return (
    <div className="h-full flex flex-col p-4 sm:p-6 md:p-8 min-h-0">
      <div className="flex-1 flex flex-col min-h-0">
        <div className="flex items-center justify-between gap-2 pb-2">
          <span className={`text-xs font-bold uppercase tracking-wider ${theme.mutedText}`}>
            Your Response (Task {activeTask})
          </span>
          <span className={`text-[11px] ${theme.mutedText}`}>
            {readOnly
              ? 'Time is up. Editing is locked.'
              : 'Spell-check disabled (CD-IELTS standard) \u2022 Auto-saved'}
          </span>
        </div>

        <textarea
          spellCheck={false}
          autoComplete="off"
          value={draft}
          readOnly={readOnly}
          onChange={handleChange}
          onBlur={flushToStore}
          placeholder={`Type your IELTS Writing Task ${activeTask} response here...`}
          className={`flex-1 w-full rounded-[4px] border p-4 sm:p-5 focus:outline-none resize-none font-sans select-text ${sizeTokens.passage} ${theme.input}`}
        />

        {/* Coach Hints Panel (strictly OFF by default; only rendered if toggled ON) */}
        {coachHintsEnabled && detectedCliches.length > 0 && (
          <div className="mt-2.5 rounded-[4px] border border-amber-500 bg-amber-50 p-3 text-xs text-amber-950 space-y-1.5">
            <div className="font-bold flex items-center gap-1.5 text-amber-800">
              <AlertTriangle className="h-3.5 w-3.5 shrink-0" />
              <span>
                Coach Hints: {detectedCliches.length} Memorized Cliché / L1 Error Detected
              </span>
            </div>
            <div className="space-y-1">
              {detectedCliches.map((item) => (
                <div key={item.phrase} className="flex flex-wrap items-center gap-1.5">
                  <span className="line-through text-rose-700 font-semibold">
                    &ldquo;{item.phrase}&rdquo;
                  </span>
                  <span className="text-amber-700">→</span>
                  <span className="text-emerald-800 font-bold">
                    Use: &ldquo;{item.replacement}&rdquo;
                  </span>
                </div>
              ))}
            </div>
          </div>
        )}

        {coachHintsEnabled && detectedCliches.length === 0 && wordCount > 0 && (
          <div className={`mt-2 px-3 py-1.5 rounded-[4px] text-[11px] flex items-center gap-1.5 ${theme.cardMuted}`}>
            <Lightbulb className="h-3.5 w-3.5 text-amber-600 shrink-0" />
            <span>Coach Hints active: No memorized clichés or Bangla L1 prepositional errors detected.</span>
          </div>
        )}
      </div>

      {/* Bottom Word Counter & Submit Toolbar */}
      <div className="pt-3 sm:pt-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="flex flex-wrap items-center justify-between sm:justify-start gap-2.5">
          <div
            className={`px-3 py-1.5 rounded-[4px] border text-xs font-bold tabular-nums uppercase tracking-wider ${wordBadgeClass}`}
          >
            Words: {wordCount} / {minWords} min
          </div>
          <span className={`text-xs ${theme.mutedText}`}>{wordStatusText}</span>
        </div>

        <div className="flex items-center gap-3">
          {submitError && (
            <span className="text-xs text-rose-600 font-medium truncate max-w-xs">
              {submitError}
            </span>
          )}

          <button
            type="button"
            disabled={isSubmitting}
            onClick={onRequestSubmit}
            className={`w-full sm:w-auto px-4 py-2 rounded-[4px] font-semibold text-xs sm:text-sm disabled:opacity-50 flex items-center justify-center gap-2 transition-colors cursor-pointer ${theme.accentButton}`}
          >
            {isSubmitting ? (
              <>
                <Loader2 className="w-4 h-4 animate-spin" />
                <span>Grading with Examiner AI...</span>
              </>
            ) : (
              <>
                <Sparkles className="w-4 h-4" />
                <span>Submit for AI Grading</span>
              </>
            )}
          </button>
        </div>
      </div>
    </div>
  );
});

function WritingExamContent() {
  const params = useParams();
  const router = useRouter();
  const testId = params?.testId as string;

  const [activeTask, setActiveTask] = useState<1 | 2>(1);
  const [mobilePane, setMobilePane] = useState<'prompt' | 'editor'>('prompt');
  const [testTitle, setTestTitle] = useState<string>('IELTS Academic Writing');
  const [prompts, setPrompts] = useState<WritingPromptData | null>(null);
  const [loading, setLoading] = useState<boolean>(true);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [hasConflict, setHasConflict] = useState<boolean>(false);
  const [isSubmitting, setIsSubmitting] = useState<boolean>(false);
  const [submitError, setSubmitError] = useState<string | null>(null);

  // Exam-faithful mode: Coach Hints OFF by default
  const [coachHintsEnabled, setCoachHintsEnabled] = useState<boolean>(false);
  const [confirmLowWordOpen, setConfirmLowWordOpen] = useState<boolean>(false);

  // Upgrade prompt modal state
  const [showUpgradeModal, setShowUpgradeModal] = useState<boolean>(false);
  const [upgradeMessage, setUpgradeMessage] = useState<string>('');
  const [submittedWordCount, setSubmittedWordCount] = useState<number>(0);

  // AI evaluation results, kept per task so both survive a time-up submission
  const [taskResults, setTaskResults] = useState<Partial<Record<1 | 2, WritingTaskResult>>>({});
  const [showResult, setShowResult] = useState<boolean>(false);
  const [isTimeUp, setIsTimeUp] = useState<boolean>(false);
  const [isModelEssayOpen, setIsModelEssayOpen] = useState<boolean>(false);

  const currentResult = showResult ? (taskResults[activeTask] ?? null) : null;
  const evaluation = currentResult?.evaluation ?? null;
  const latestAttemptId = currentResult?.attemptId ?? null;

  const flushEditorRef = useRef<() => void>(() => {});
  const initExam = useExamStore((state) => state.initExam);
  const examContrast: ExamContrast = useExamStore((state) => state.examContrast ?? 'white');
  const examTextSize: ExamTextSize = useExamStore((state) => state.examTextSize ?? 'standard');

  const theme = INSPERA_CONTRAST_THEMES[examContrast];
  const sizeTokens = INSPERA_TEXT_SIZES[examTextSize];

  useEffect(() => {
    if (!testId) return;

    let isMounted = true;
    async function loadTest() {
      try {
        setLoading(true);
        setErrorMsg(null);
        const [res] = await Promise.all([
          fetch(`/api/tests/${testId}`),
          ensureExamStoreRehydrated(),
        ]);

        const data = await res.json().catch(() => null);

        if (res.status === 403) {
          router.push('/pricing');
          return;
        }

        if (!res.ok || !data) {
          throw new Error(data?.error || 'Failed to load writing mock test.');
        }

        if (data.module_type && data.module_type !== 'writing') {
          throw new Error('The requested mock test is not an Academic Writing exam.');
        }

        if (isMounted) {
          if (data.title) {
            setTestTitle(data.title);
          }

          const c = data.content_json as RawWritingContentJson | null | undefined;
          const t1 = Array.isArray(c?.tasks)
            ? c.tasks.find((t) => t.taskNumber === 1) || c.tasks[0]
            : c?.task1;
          const t2 = Array.isArray(c?.tasks)
            ? c.tasks.find((t) => t.taskNumber === 2) || c.tasks[1]
            : c?.task2;

          setPrompts({
            task1: {
              title: t1?.title || DEFAULT_PROMPTS.task1.title,
              prompt: t1?.promptText || t1?.prompt || DEFAULT_PROMPTS.task1.prompt,
              imageUrl: t1?.imageUrl,
              chartType: t1?.type || t1?.chartType || 'bar_chart',
              imageDescription: t1?.imageDescription,
              minWords: t1?.minWords || 150,
            },
            task2: {
              title: t2?.title || DEFAULT_PROMPTS.task2.title,
              prompt: t2?.promptText || t2?.prompt || DEFAULT_PROMPTS.task2.prompt,
              imageUrl: t2?.imageUrl,
              minWords: t2?.minWords || 250,
            },
          });

          const initResult = initExam(`${testId}:writing`, 3600);
          if (initResult === 'conflict') {
            setHasConflict(true);
          } else if (initResult === 'expired') {
            appToast.info(
              'Time ran out while you were away',
              'Your saved writing is being submitted for grading now.'
            );
          }
        }
      } catch (err: unknown) {
        if (isMounted) {
          setErrorMsg(
            err instanceof Error ? err.message : 'Unable to load the requested writing mock test.'
          );
        }
      } finally {
        if (isMounted) {
          setLoading(false);
        }
      }
    }

    loadTest();

    return () => {
      isMounted = false;
    };
  }, [testId, initExam, router]);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setConfirmLowWordOpen(false);
        setShowUpgradeModal(false);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, []);

  const currentMinWords =
    activeTask === 1 ? (prompts?.task1.minWords ?? 150) : (prompts?.task2.minWords ?? 250);

  /** Grade one task. Throws on failure; returns 'limit' when the AI quota is used up. */
  const gradeTask = useCallback(
    async (taskNumber: 1 | 2, essay: string): Promise<GradeOutcome> => {
      const res = await fetch('/api/grade-writing', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          testId,
          taskNumber,
          essay,
        }),
      });

      const data = await res.json().catch(() => ({}));

      if (res.status === 403) {
        setUpgradeMessage(
          data.message ||
            'You have reached your AI grading limit. Upgrade to IELTS Master BD Pro for higher daily evaluations.'
        );
        setShowUpgradeModal(true);
        return 'limit';
      }

      if (!res.ok) {
        throw new Error(data.error || 'Failed to grade essay. Please try again.');
      }

      useExamStore.getState().markAnswerGraded(taskNumber, essay);
      setTaskResults((prev) => ({
        ...prev,
        [taskNumber]: {
          evaluation: data as AIWritingEvaluation,
          attemptId: typeof data.attemptId === 'string' ? data.attemptId : null,
          wordCount: getWordCount(essay),
        },
      }));
      return 'graded';
    },
    [testId]
  );

  const performSubmission = useCallback(async () => {
    flushEditorRef.current();
    const essay = useExamStore.getState().answers[activeTask] || '';
    if (!essay || essay.trim().length === 0) {
      appToast.warning(
        'Essay Required',
        `Please write your essay for Task ${activeTask} before submitting.`
      );
      return;
    }

    try {
      setSubmittedWordCount(getWordCount(essay));
      setIsSubmitting(true);
      setSubmitError(null);

      if ((await gradeTask(activeTask, essay)) === 'graded') {
        setShowResult(true);
        appToast.success('Task Graded', `Your Writing Task ${activeTask} evaluation is ready.`);
      }
    } catch (err: unknown) {
      const msg =
        err instanceof Error ? err.message : 'An unexpected error occurred during grading.';
      setSubmitError(msg);
      appToast.error('Grading Failed', msg);
    } finally {
      setIsSubmitting(false);
    }
  }, [activeTask, gradeTask]);

  /**
   * Time is up: lock editing and grade every task whose latest text hasn't been
   * graded yet, so neither essay is lost.
   */
  const submitAllOnTimeUp = useCallback(async () => {
    flushEditorRef.current();
    setIsTimeUp(true);
    setConfirmLowWordOpen(false);

    const { answers, gradedAnswers } = useExamStore.getState();
    const pending = ([1, 2] as const).filter((taskNumber) => {
      const essay = answers[taskNumber] || '';
      return essay.trim() !== '' && gradedAnswers[taskNumber] !== essay;
    });

    if (pending.length === 0) {
      const wroteAnything = [1, 2].some((taskNumber) => (answers[taskNumber] || '').trim() !== '');
      appToast.info(
        'Time is up',
        wroteAnything
          ? 'Your writing had already been submitted.'
          : 'No writing was saved, so nothing was submitted.'
      );
      return;
    }

    appToast.info(
      'Time is up',
      pending.length === 2
        ? 'Submitting both tasks for grading...'
        : `Submitting Task ${pending[0]} for grading...`
    );
    setIsSubmitting(true);
    setSubmitError(null);

    const graded: Array<1 | 2> = [];
    let failure: string | null = null;
    for (const taskNumber of pending) {
      try {
        const outcome = await gradeTask(taskNumber, answers[taskNumber]);
        if (outcome === 'limit') break;
        graded.push(taskNumber);
      } catch (err: unknown) {
        failure = err instanceof Error ? err.message : 'Grading failed.';
      }
    }

    setIsSubmitting(false);

    if (graded.length > 0) {
      setActiveTask((prev) => (graded.includes(prev) ? prev : graded[0]));
      setShowResult(true);
      appToast.success(
        'Writing submitted',
        graded.length === 2 ? 'Both tasks have been graded.' : `Task ${graded[0]} has been graded.`
      );
    }
    if (failure) {
      setSubmitError(failure);
      appToast.error(
        'Grading failed',
        `${failure} Your writing is still saved on this device. Press Submit Task to try again.`
      );
    }
  }, [gradeTask]);

  const handleTimeExpired = useCallback(() => {
    void submitAllOnTimeUp();
  }, [submitAllOnTimeUp]);

  const handleRequestSubmitGrading = useCallback(() => {
    flushEditorRef.current();
    const essay = useExamStore.getState().answers[activeTask] || '';
    const wc = getWordCount(essay);
    if (!essay || essay.trim().length === 0) {
      appToast.warning(
        'Essay Required',
        `Please write your essay for Task ${activeTask} before submitting.`
      );
      return;
    }

    setSubmittedWordCount(wc);
    if (wc < 25) {
      setConfirmLowWordOpen(true);
      return;
    }

    void performSubmission();
  }, [activeTask, performSubmission]);

  if (loading) {
    return (
      <div className={`h-dvh flex flex-col items-center justify-center gap-3 ${theme.shell}`}>
        <Loader2 className={`w-8 h-8 animate-spin ${theme.accentText}`} />
        <p className={`text-sm font-medium ${theme.mutedText}`}>
          Loading IELTS Writing Simulator...
        </p>
      </div>
    );
  }

  if (errorMsg || !prompts) {
    return (
      <div
        className={`h-dvh w-full flex flex-col items-center justify-center p-6 ${theme.shell}`}
      >
        <div className={`max-w-md w-full p-6 rounded-[6px] text-center space-y-4 ${theme.modal}`}>
          <AlertCircle className="w-10 h-10 text-rose-600 mx-auto" />
          <h2 className="text-lg font-bold">Failed to Load Exam</h2>
          <p className={`text-sm ${theme.mutedText}`}>
            {errorMsg || 'Writing test prompts could not be retrieved.'}
          </p>
          <button
            type="button"
            onClick={() => router.push('/tests')}
            className={`px-4 py-2 rounded-[4px] text-sm font-semibold cursor-pointer ${theme.accentButton}`}
          >
            Back to Tests Catalog
          </button>
        </div>
      </div>
    );
  }

  if (hasConflict) {
    return (
      <ExamSessionConflict
        onDiscard={() => {
          initExam(`${testId}:writing`, 3600, { force: true });
          setHasConflict(false);
        }}
      />
    );
  }

  const promptLeftPane = (
    <div className="p-4 sm:p-6 md:p-8 space-y-5">
      <div className="space-y-1">
        <span className={`text-[11px] font-bold uppercase tracking-wider ${theme.accentText}`}>
          {activeTask === 1 ? prompts.task1.title : prompts.task2.title}
        </span>
        <h2 className={`font-bold ${sizeTokens.heading}`}>
          Writing Task {activeTask}
        </h2>
        <p className={`text-xs ${theme.mutedText}`}>
          {activeTask === 1
            ? 'You should spend about 20 minutes on this task. Write at least 150 words.'
            : 'You should spend about 40 minutes on this task. Write at least 250 words.'}
        </p>
      </div>

      <div className={`p-4 sm:p-5 rounded-[4px] space-y-4 ${theme.card}`}>
        <div className={`whitespace-pre-wrap select-text ${sizeTokens.passage}`}>
          {activeTask === 1 ? prompts.task1.prompt : prompts.task2.prompt}
        </div>

        {(activeTask === 1 ? prompts.task1.imageUrl : prompts.task2.imageUrl) ? (
          <div className={`mt-4 rounded-[4px] overflow-hidden border ${theme.border} bg-white p-2`}>
            <Image
              src={(activeTask === 1 ? prompts.task1.imageUrl : prompts.task2.imageUrl) as string}
              alt={`Writing Task ${activeTask} visual`}
              width={900}
              height={540}
              sizes="(max-width: 1024px) 100vw, 48vw"
              className="w-full max-h-80 h-auto object-contain"
            />
          </div>
        ) : activeTask === 1 && isInternetAccessPrompt(prompts.task1.prompt) ? (
          <InternetAccessBarChart />
        ) : activeTask === 1 && prompts.task1.imageDescription ? (
          <p className={`text-xs ${theme.mutedText}`}>
            <strong>Visual data:</strong> {prompts.task1.imageDescription}
          </p>
        ) : null}
      </div>

      <div className={`p-4 rounded-[4px] text-xs space-y-1.5 ${theme.cardMuted}`}>
        <span className="font-bold uppercase tracking-wider block">
          Examiner Assessment Criteria:
        </span>
        <ul className="list-disc list-inside space-y-1">
          <li>Task Achievement / Task Response (25%)</li>
          <li>Coherence &amp; Cohesion (25%)</li>
          <li>Lexical Resource (25%)</li>
          <li>Grammatical Range &amp; Accuracy (25%)</li>
        </ul>
      </div>

      <div className="lg:hidden pt-1">
        <button
          type="button"
          onClick={() => setMobilePane('editor')}
          className={`w-full py-2.5 rounded-[4px] text-xs font-semibold flex items-center justify-center gap-2 cursor-pointer ${theme.accentButton}`}
        >
          <Edit3 className="w-4 h-4" />
          <span>Switch to Essay Editor</span>
        </button>
      </div>
    </div>
  );

  const editorRightPane = (
    <WritingEditorPane
      key={`${testId}:${activeTask}`}
      activeTask={activeTask}
      minWords={currentMinWords}
      isSubmitting={isSubmitting}
      submitError={submitError}
      coachHintsEnabled={coachHintsEnabled}
      theme={theme}
      sizeTokens={sizeTokens}
      flushRef={flushEditorRef}
      onRequestSubmit={handleRequestSubmitGrading}
      readOnly={isTimeUp}
    />
  );

  return (
    <div className={`h-dvh overflow-hidden flex flex-col select-none ${theme.shell}`}>
      <MobileExamWarning moduleName="Academic Writing" variant="inspera" />

      <InsperaHeader
        testTitle={`${testTitle} (Task ${activeTask})`}
        totalQuestions={2}
        submitLabel="Submit Task"
        showReviewButton={false}
        onSubmit={handleRequestSubmitGrading}
        onTimeExpired={handleTimeExpired}
      />

      {/* TASK SWITCHER + COACH HINTS TOGGLE (OFF BY DEFAULT) */}
      <div
        className={`px-3 sm:px-5 py-2 flex flex-col sm:flex-row sm:items-center justify-between gap-2 shrink-0 ${theme.subbar}`}
      >
        <div className="flex items-center justify-between gap-2 flex-wrap">
          <div className="flex items-center gap-1.5">
            <button
              type="button"
              onClick={() => {
                flushEditorRef.current();
                setActiveTask(1);
                setShowResult(isTimeUp);
              }}
              className={`px-3 py-1.5 rounded-[4px] text-xs font-semibold transition-colors flex items-center gap-1.5 cursor-pointer ${
                activeTask === 1 ? theme.activeTab : theme.idleTab
              }`}
            >
              <PenTool className="w-3.5 h-3.5" />
              <span>Task 1 (150w)</span>
              <TaskDraftIndicator taskNumber={1} />
            </button>

            <button
              type="button"
              onClick={() => {
                flushEditorRef.current();
                setActiveTask(2);
                setShowResult(isTimeUp);
              }}
              className={`px-3 py-1.5 rounded-[4px] text-xs font-semibold transition-colors flex items-center gap-1.5 cursor-pointer ${
                activeTask === 2 ? theme.activeTab : theme.idleTab
              }`}
            >
              <PenTool className="w-3.5 h-3.5" />
              <span>Task 2 (250w)</span>
              <TaskDraftIndicator taskNumber={2} />
            </button>
          </div>

          {evaluation && (
            <button
              type="button"
              onClick={() => setShowResult(false)}
              className={`text-xs font-semibold flex items-center gap-1 hover:underline cursor-pointer ${theme.accentText}`}
            >
              <RefreshCw className="w-3.5 h-3.5" />
              <span>Back to Editor</span>
            </button>
          )}
        </div>

        {/* Right Utility: Subtle Coach Hints Opt-In Toggle */}
        {!evaluation && (
          <div className="flex items-center justify-between sm:justify-end gap-2">
            <button
              type="button"
              aria-pressed={coachHintsEnabled}
              onClick={() => setCoachHintsEnabled((prev) => !prev)}
              className={`px-2.5 py-1 rounded-[4px] text-xs font-medium inline-flex items-center gap-1.5 transition-colors cursor-pointer ${
                coachHintsEnabled
                  ? 'border border-amber-500 bg-amber-50 text-amber-900 font-semibold'
                  : theme.secondaryButton
              }`}
              title="Exam-faithful mode keeps live cliché & L1 alerts hidden unless you opt in"
            >
              <Lightbulb
                className={`w-3.5 h-3.5 ${coachHintsEnabled ? 'text-amber-600' : ''}`}
              />
              <span>Coach Hints: {coachHintsEnabled ? 'On' : 'Off'}</span>
            </button>

            {/* Mobile Prompt vs Editor Switcher */}
            <div className="grid grid-cols-2 gap-1 lg:hidden">
              <button
                type="button"
                onClick={() => setMobilePane('prompt')}
                className={`flex items-center justify-center gap-1 rounded-[4px] px-2.5 py-1 text-xs font-semibold cursor-pointer ${
                  mobilePane === 'prompt' ? theme.activeTab : theme.idleTab
                }`}
              >
                <FileText className="w-3.5 h-3.5" />
                <span>Prompt</span>
              </button>
              <button
                type="button"
                onClick={() => {
                  flushEditorRef.current();
                  setMobilePane('editor');
                }}
                className={`flex items-center justify-center gap-1 rounded-[4px] px-2.5 py-1 text-xs font-semibold tabular-nums cursor-pointer ${
                  mobilePane === 'editor' ? theme.activeTab : theme.idleTab
                }`}
              >
                <Edit3 className="w-3.5 h-3.5" />
                <MobileWriteLabel activeTask={activeTask} />
              </button>
            </div>
          </div>
        )}
      </div>

      {/* MAIN CONTENT: EVALUATION REPORT OR SPLIT EXAM WORKSPACE */}
      {evaluation ? (
        <div className="flex-1 overflow-y-auto overscroll-y-contain p-4 sm:p-6 md:p-8 select-text">
          <div className="max-w-5xl mx-auto w-full space-y-6 pb-8">
            {/* OVERALL HERO CARD */}
            <div className={`rounded-[6px] p-5 sm:p-7 flex flex-col md:flex-row items-center justify-between gap-6 ${theme.card}`}>
              <div className="space-y-2 text-center md:text-left">
                <div className={`inline-flex items-center gap-2 px-3 py-1 rounded-[4px] text-xs font-semibold uppercase tracking-wider ${theme.cardMuted}`}>
                  <Sparkles className="w-3.5 h-3.5" />
                  AI Examiner Estimate
                </div>
                <h1 className="text-xl sm:text-2xl font-bold tracking-tight">
                  Writing Task {activeTask} Evaluation Report
                </h1>
                <p className={`text-xs sm:text-sm tabular-nums ${theme.mutedText}`}>
                  Words Submitted: <strong>{currentResult?.wordCount ?? submittedWordCount}</strong> &bull; Recommended Minimum:{' '}
                  <strong>{currentMinWords}</strong>
                </p>
              </div>

              <div className="flex flex-col items-center justify-center shrink-0">
                <div
                  className={`w-24 h-24 rounded-full border-4 flex flex-col items-center justify-center tabular-nums ${
                    evaluation.overallBand >= 7.0
                      ? 'border-emerald-600 text-emerald-700'
                      : evaluation.overallBand >= 6.0
                      ? 'border-amber-600 text-amber-700'
                      : 'border-rose-600 text-rose-700'
                  }`}
                >
                  <span className={`text-[10px] font-bold uppercase tracking-wider ${theme.mutedText}`}>
                    Band
                  </span>
                  <span className="text-3xl font-black">
                    {evaluation.overallBand.toFixed(1)}
                  </span>
                </div>
                <span className={`text-xs mt-1.5 font-medium ${theme.mutedText}`}>Overall Score</span>
              </div>
            </div>

            {/* 4 OFFICIAL CRITERIA CARDS */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
              {[
                {
                  label: activeTask === 1 ? 'Task Achievement' : 'Task Response',
                  data: evaluation.taskResponse,
                },
                { label: 'Coherence & Cohesion', data: evaluation.coherenceCohesion },
                { label: 'Lexical Resource', data: evaluation.lexicalResource },
                { label: 'Grammatical Range', data: evaluation.grammaticalRange },
              ].map((criterion) => (
                <div key={criterion.label} className={`rounded-[6px] p-4 sm:p-5 space-y-2 ${theme.card}`}>
                  <div className="flex items-center justify-between gap-2">
                    <span className={`text-[11px] font-bold uppercase tracking-wider ${theme.mutedText}`}>
                      {criterion.label}
                    </span>
                    <span className={`text-lg font-black tabular-nums ${theme.accentText}`}>
                      {criterion.data?.band?.toFixed(1) || 'N/A'}
                    </span>
                  </div>
                  <p className="text-xs leading-relaxed">{criterion.data?.feedback}</p>
                </div>
              ))}
            </div>

            {/* SENTENCE CORRECTIONS DIFF-STYLE */}
            {evaluation.sentenceCorrections && evaluation.sentenceCorrections.length > 0 && (
              <div className={`rounded-[6px] p-5 sm:p-6 space-y-4 ${theme.card}`}>
                <h3 className="text-base font-bold flex items-center gap-2">
                  <FileCheck className="w-4 h-4 text-emerald-600" />
                  Sentence Corrections &amp; Grammar Improvements
                </h3>
                <div className="space-y-3">
                  {evaluation.sentenceCorrections.map((sc, idx) => (
                    <div
                      key={idx}
                      className={`p-4 rounded-[4px] space-y-2 text-xs ${theme.cardMuted}`}
                    >
                      <div className="p-2.5 rounded-[4px] bg-rose-50 border border-rose-300 text-rose-950">
                        <span className="font-bold text-rose-700 uppercase tracking-wider block mb-1">
                          - Original
                        </span>
                        <span className="line-through opacity-85">{sc.original}</span>
                      </div>

                      <div className="p-2.5 rounded-[4px] bg-emerald-50 border border-emerald-300 text-emerald-950">
                        <span className="font-bold text-emerald-700 uppercase tracking-wider block mb-1">
                          + Revision
                        </span>
                        <span>{sc.corrected}</span>
                      </div>

                      <div className={`italic pt-1 flex items-start gap-1.5 ${theme.mutedText}`}>
                        <span className="font-semibold not-italic">Reason:</span>
                        <span>{sc.reason}</span>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* VOCABULARY UPGRADES TABLE */}
            {evaluation.vocabularyUpgrades && evaluation.vocabularyUpgrades.length > 0 && (
              <div className={`rounded-[6px] p-5 sm:p-6 space-y-4 ${theme.card}`}>
                <h3 className="text-base font-bold flex items-center gap-2">
                  <Award className="w-4 h-4 text-amber-600" />
                  Band 8+ Lexical Resource Upgrades
                </h3>
                <div className="overflow-x-auto overscroll-x-contain">
                  <table className="w-full text-left text-xs border-collapse">
                    <thead>
                      <tr className={`border-b ${theme.border} ${theme.mutedText}`}>
                        <th className="py-2.5 px-3">Basic Expression</th>
                        <th className="py-2.5 px-3">Band 8+ Alternative</th>
                        <th className="py-2.5 px-3">Contextual Example</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-black/10">
                      {evaluation.vocabularyUpgrades.map((vocab, idx) => (
                        <tr key={idx}>
                          <td className="py-3 px-3 text-rose-700 font-medium">{vocab.basicWord}</td>
                          <td className="py-3 px-3 text-emerald-700 font-bold">
                            {vocab.band8Alternative}
                          </td>
                          <td className={`py-3 px-3 italic ${theme.mutedText}`}>
                            &quot;{vocab.contextExample}&quot;
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            )}

            {/* COLLAPSIBLE MODEL BAND 8 ESSAY */}
            {evaluation.modelBand8Essay && (
              <div className={`rounded-[6px] overflow-hidden ${theme.card}`}>
                <button
                  type="button"
                  onClick={() => setIsModelEssayOpen((prev) => !prev)}
                  className="w-full p-5 flex items-center justify-between text-left hover:bg-black/5 transition-colors cursor-pointer"
                >
                  <div className="flex items-center gap-2">
                    <BookOpen className={`w-4 h-4 ${theme.accentText}`} />
                    <span className="text-sm font-bold">
                      AI-Written Model Answer
                    </span>
                  </div>
                  {isModelEssayOpen ? (
                    <ChevronUp className="w-4 h-4" />
                  ) : (
                    <ChevronDown className="w-4 h-4" />
                  )}
                </button>

                {isModelEssayOpen && (
                  <div className={`px-6 pb-6 pt-3 border-t text-xs sm:text-sm leading-relaxed whitespace-pre-wrap font-serif ${theme.border}`}>
                    {evaluation.modelBand8Essay}
                  </div>
                )}
              </div>
            )}

            {/* ACTIONABLE NEXT STEPS CHECKLIST */}
            {evaluation.actionableNextSteps && evaluation.actionableNextSteps.length > 0 && (
              <div className={`rounded-[6px] p-5 sm:p-6 space-y-3 ${theme.card}`}>
                <h3 className="text-base font-bold flex items-center gap-2">
                  <CheckCircle2 className={`w-4 h-4 ${theme.accentText}`} />
                  Actionable Next Steps
                </h3>
                <div className="space-y-2">
                  {evaluation.actionableNextSteps.map((step, idx) => (
                    <div
                      key={idx}
                      className={`p-3 rounded-[4px] flex items-start gap-2.5 text-xs sm:text-sm ${theme.cardMuted}`}
                    >
                      <Check className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
                      <span className="leading-relaxed">{step}</span>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* FOOTER ACTIONS */}
            <div className={`pt-4 flex flex-wrap items-center justify-between gap-3 border-t ${theme.border}`}>
              <button
                type="button"
                onClick={() => setShowResult(false)}
                className={`px-4 py-2 rounded-[4px] text-xs sm:text-sm font-semibold cursor-pointer ${theme.secondaryButton}`}
              >
                {isTimeUp ? 'View Essay' : 'Back to Edit Essay'}
              </button>

              <div className="flex flex-wrap items-center gap-2.5">
                {latestAttemptId && (
                  <button
                    type="button"
                    onClick={() => router.push(`/exam/${testId}/results/${latestAttemptId}`)}
                    className={`px-4 py-2 rounded-[4px] text-xs sm:text-sm font-semibold flex items-center gap-1.5 cursor-pointer ${theme.secondaryButton}`}
                  >
                    View Results Page
                    <ExternalLink className="w-3.5 h-3.5" />
                  </button>
                )}

                <button
                  type="button"
                  onClick={() => router.push('/dashboard')}
                  className={`px-5 py-2 rounded-[4px] text-xs sm:text-sm font-semibold cursor-pointer ${theme.accentButton}`}
                >
                  Return to Dashboard
                </button>
              </div>
            </div>
          </div>
        </div>
      ) : (
        <SplitPaneLayout
          mobileView={mobilePane === 'prompt' ? 'left' : 'right'}
          leftPane={promptLeftPane}
          rightPane={editorRightPane}
          leftClassName={theme.pane}
          rightClassName={theme.paneSecondary}
        />
      )}

      {/* CONFIRMATION MODAL: LOW WORD COUNT */}
      {confirmLowWordOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Confirm short essay submission"
          className="fixed inset-0 z-50 bg-black/55 flex items-center justify-center p-4"
        >
          <div className={`rounded-[6px] max-w-md w-full p-5 sm:p-6 shadow-2xl space-y-4 ${theme.modal}`}>
            <div className="flex items-start gap-3">
              <AlertTriangle className="w-5 h-5 text-amber-600 shrink-0 mt-0.5" />
              <div className="space-y-1">
                <h3 className="text-base font-bold">Essay Under Minimum Word Count</h3>
                <p className={`text-xs sm:text-sm leading-relaxed tabular-nums ${theme.mutedText}`}>
                  Your Task {activeTask} response is currently <strong>{submittedWordCount} words</strong>. IELTS requires at least <strong>{currentMinWords} words</strong> to avoid a {activeTask === 1 ? 'Task Achievement' : 'Task Response'} penalty. Submit for AI grading anyway?
                </p>
              </div>
            </div>

            <div className={`flex items-center justify-end gap-2 pt-3 border-t ${theme.border}`}>
              <button
                type="button"
                onClick={() => setConfirmLowWordOpen(false)}
                className={`px-4 py-1.5 rounded-[4px] text-xs sm:text-sm font-medium cursor-pointer ${theme.secondaryButton}`}
              >
                Keep Writing
              </button>
              <button
                type="button"
                onClick={() => {
                  setConfirmLowWordOpen(false);
                  void performSubmission();
                }}
                className={`px-4 py-1.5 rounded-[4px] text-xs sm:text-sm font-semibold cursor-pointer ${theme.accentButton}`}
              >
                Submit Anyway
              </button>
            </div>
          </div>
        </div>
      )}

      {/* MODAL: UPGRADE TO PRO (ON 403 RATE LIMIT) */}
      {showUpgradeModal && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Upgrade plan notice"
          className="fixed inset-0 z-50 bg-black/60 flex items-center justify-center p-4"
        >
          <div className={`rounded-[6px] max-w-md w-full p-6 shadow-2xl space-y-5 ${theme.modal}`}>
            <div className="w-11 h-11 rounded-[6px] bg-amber-100 border border-amber-400 text-amber-800 flex items-center justify-center mx-auto">
              <Lock className="w-5 h-5" />
            </div>

            <div className="text-center space-y-2">
              <h3 className="text-lg font-bold">AI Grading Limit Reached</h3>
              <p className={`text-sm leading-relaxed ${theme.mutedText}`}>{upgradeMessage}</p>
            </div>

            <div className={`p-4 rounded-[4px] text-xs space-y-2 ${theme.cardMuted}`}>
              <span className="font-bold block uppercase tracking-wider">Unlock Pro Features:</span>
              <ul className="space-y-1 list-disc list-inside">
                <li>Higher daily AI Writing &amp; Speaking evaluations</li>
                <li>Band 8.5+ Model Answers &amp; Vocabulary Upgrades</li>
                <li>Direct bKash / Nagad verification</li>
                <li>Full mock tests and Cambridge Grader</li>
              </ul>
            </div>

            <div className="flex items-center gap-2.5 pt-1">
              <button
                type="button"
                onClick={() => setShowUpgradeModal(false)}
                className={`w-1/2 py-2 rounded-[4px] text-xs font-semibold transition-colors cursor-pointer ${theme.secondaryButton}`}
              >
                Close
              </button>
              <button
                type="button"
                onClick={() => router.push('/pricing')}
                className={`w-1/2 py-2 rounded-[4px] text-xs font-semibold transition-colors flex items-center justify-center gap-1.5 cursor-pointer ${theme.accentButton}`}
              >
                Upgrade to Pro
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default function WritingExamPage() {
  return (
    <React.Suspense
      fallback={
        <div className="flex min-h-screen items-center justify-center bg-[#eef1f5] text-[#111827]">
          <Loader2 className="h-8 w-8 animate-spin text-[#0052cc]" />
        </div>
      }
    >
      <WritingExamContent />
    </React.Suspense>
  );
}
