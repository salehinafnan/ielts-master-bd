'use client';

import React, { useEffect, useState, useMemo, useCallback, useTransition } from 'react';
import { useParams, useRouter } from 'next/navigation';
import type { ExamContent } from '@/lib/test-content';
import {
  useExamStore,
  ensureExamStoreRehydrated,
  ExamContrast,
  ExamTextSize,
} from '@/store/useExamStore';
import { InsperaHeader } from '@/components/exam/InsperaHeader';
import { InsperaFooter, type SectionRange } from '@/components/exam/InsperaFooter';
import { HighlightableText } from '@/components/exam/HighlightableText';
import { QuestionGroupView } from '@/components/exam/questions/QuestionGroupView';
import { MobileExamWarning } from '@/components/exam/MobileExamWarning';
import { SplitPaneLayout } from '@/components/exam/SplitPaneLayout';
import { ExamSessionConflict } from '@/components/exam/ExamSessionConflict';
import { INSPERA_CONTRAST_THEMES, INSPERA_TEXT_SIZES } from '@/components/exam/inspera-theme';
import { appToast } from '@/components/ui/toast';
import { Loader2, AlertCircle, BookOpen, HelpCircle, Highlighter } from 'lucide-react';

const READING_SECONDS = 3600;

/** Scroll to a question and put the cursor in it if it's a typed gap. */
function revealQuestion(questionNumber: number) {
  setTimeout(() => {
    const elem = document.getElementById(`question-${questionNumber}`);
    if (!elem) return;
    elem.scrollIntoView({ behavior: 'smooth', block: 'center' });
    if (elem instanceof HTMLInputElement) elem.focus({ preventScroll: true });
  }, 60);
}

function ReadingExamContent() {
  const params = useParams();
  const router = useRouter();
  const testId = params?.testId as string;
  const examKey = `${testId}:reading`;

  const [content, setContent] = useState<ExamContent | null>(null);
  const [testTitle, setTestTitle] = useState<string>('IELTS Academic Reading');
  const [loading, setLoading] = useState<boolean>(true);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [hasConflict, setHasConflict] = useState<boolean>(false);
  const [currentQuestion, setCurrentQuestion] = useState<number>(1);
  const [activeSectionIdx, setActiveSectionIdx] = useState<number>(0);
  const [mobileViewPane, setMobileViewPane] = useState<'passage' | 'questions'>('passage');
  const [isSubmitting, setIsSubmitting] = useState<boolean>(false);
  const [, startTransition] = useTransition();

  const initExam = useExamStore((state) => state.initExam);
  const resetExam = useExamStore((state) => state.resetExam);
  const examContrast: ExamContrast = useExamStore((state) => state.examContrast ?? 'white');
  const examTextSize: ExamTextSize = useExamStore((state) => state.examTextSize ?? 'standard');

  const theme = INSPERA_CONTRAST_THEMES[examContrast];
  const sizeTokens = INSPERA_TEXT_SIZES[examTextSize];

  useEffect(() => {
    if (!testId) return;

    let isMounted = true;
    async function fetchTest() {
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
          throw new Error(data?.error || 'Failed to load test details.');
        }

        if (data.module_type && data.module_type !== 'reading') {
          throw new Error('The requested mock test is not a Reading exam.');
        }

        if (isMounted) {
          setTestTitle(data.title);
          setContent(data.content_json as ExamContent);
          const result = initExam(`${testId}:reading`, READING_SECONDS);
          if (result === 'conflict') {
            setHasConflict(true);
          } else if (result === 'expired') {
            appToast.info(
              'Time ran out while you were away',
              'Your saved answers are being submitted now.'
            );
          }
        }
      } catch (err: unknown) {
        if (isMounted) {
          setErrorMsg(err instanceof Error ? err.message : 'An unexpected error occurred.');
        }
      } finally {
        if (isMounted) {
          setLoading(false);
        }
      }
    }

    fetchTest();

    return () => {
      isMounted = false;
    };
  }, [testId, initExam, router]);

  const sections = useMemo(() => content?.sections ?? [], [content]);

  const footerSections = useMemo<SectionRange[]>(() => {
    if (sections.length === 0) {
      return [{ start: 1, end: 40, label: 'Part 1' }];
    }
    return sections.map((sec, idx) => {
      const firsts = sec.groups.map((g) => g.firstQuestion);
      const lasts = sec.groups.map((g) => g.lastQuestion);
      return {
        start: firsts.length > 0 ? Math.min(...firsts) : idx * 13 + 1,
        end: lasts.length > 0 ? Math.max(...lasts) : (idx + 1) * 13,
        label: `Part ${sec.sectionNumber}`,
      };
    });
  }, [sections]);

  const totalQuestions = useMemo(
    () => Math.max(40, ...footerSections.map((s) => s.end)),
    [footerSections]
  );

  const sectionIndexFor = useCallback(
    (qNum: number) => footerSections.findIndex((r) => qNum >= r.start && qNum <= r.end),
    [footerSections]
  );

  // Each passage starts at the top of both panes.
  useEffect(() => {
    document.getElementById('reading-passage-top')?.scrollIntoView({ block: 'start' });
    document.getElementById('reading-questions-top')?.scrollIntoView({ block: 'start' });
  }, [activeSectionIdx]);

  const handleNavigate = useCallback(
    (qNum: number) => {
      setCurrentQuestion(qNum);
      setMobileViewPane('questions');
      const secIdx = sectionIndexFor(qNum);
      if (secIdx !== -1) setActiveSectionIdx(secIdx);
      revealQuestion(qNum);
    },
    [sectionIndexFor]
  );

  const handleSelectSection = useCallback(
    (secIdx: number) => {
      setActiveSectionIdx(secIdx);
      const first = footerSections[secIdx]?.start;
      if (first) setCurrentQuestion(first);
    },
    [footerSections]
  );

  const handleSubmit = useCallback(async () => {
    if (isSubmitting) return;
    setIsSubmitting(true);
    try {
      const currentAnswers = useExamStore.getState().answers;
      const res = await fetch('/api/grade-objective', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          testId,
          userAnswers: currentAnswers,
          moduleType: 'reading',
        }),
      });

      const data = await res.json();
      if (!res.ok || !data.attemptId) {
        throw new Error(data.error || 'Failed to submit test.');
      }

      resetExam();
      startTransition(() => {
        router.push(`/exam/${testId}/results/${data.attemptId}`);
      });
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : 'Unable to submit Reading test.';
      appToast.error('Submission Error', msg);
      setIsSubmitting(false);
    }
  }, [isSubmitting, testId, resetExam, router]);

  if (loading) {
    return (
      <div className={`h-dvh w-full flex flex-col items-center justify-center gap-3 ${theme.shell}`}>
        <Loader2 className={`w-8 h-8 animate-spin ${theme.accentText}`} />
        <p className={`text-sm font-medium ${theme.mutedText}`}>Loading IELTS Reading Test...</p>
      </div>
    );
  }

  if (errorMsg || !content) {
    return (
      <div className={`h-dvh w-full flex flex-col items-center justify-center p-6 ${theme.shell}`}>
        <div className={`max-w-md w-full p-6 rounded-[6px] text-center space-y-4 ${theme.modal}`}>
          <AlertCircle className="w-10 h-10 text-rose-600 mx-auto" />
          <h2 className="text-lg font-bold">Failed to Load Exam</h2>
          <p className={`text-sm ${theme.mutedText}`}>
            {errorMsg || 'Test content could not be retrieved.'}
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
          initExam(examKey, READING_SECONDS, { force: true });
          setHasConflict(false);
        }}
      />
    );
  }

  const currentSection = sections[activeSectionIdx] || sections[0];
  const currentRange = footerSections[activeSectionIdx];
  const isGeneralTraining = content.readingVariant === 'general_training';

  const leftPaneContent = (
    <div className="p-4 sm:p-6 flex flex-col flex-1">
      <span id="reading-passage-top" />
      {sections.length > 1 && (
        <div
          className={`hidden lg:flex items-center justify-between gap-2 border-b pb-3 mb-4 shrink-0 flex-wrap ${theme.border}`}
        >
          <div className="flex items-center gap-1.5 flex-wrap">
            {sections.map((sec, idx) => {
              const range = footerSections[idx];
              return (
                <button
                  key={sec.sectionNumber}
                  type="button"
                  onClick={() => handleSelectSection(idx)}
                  className={`px-3 py-1.5 rounded-[4px] text-xs font-semibold transition-colors cursor-pointer ${
                    activeSectionIdx === idx ? theme.activeTab : theme.idleTab
                  }`}
                >
                  Part {sec.sectionNumber} {range ? `(Q${range.start}–${range.end})` : ''}
                </button>
              );
            })}
          </div>
          <span className={`text-[11px] inline-flex items-center gap-1 ${theme.mutedText}`}>
            <Highlighter className="w-3 h-3" />
            Right-click text to highlight or add note
          </span>
        </div>
      )}

      {currentSection && (
        <div className="flex-1">
          <div className={`text-[11px] font-bold uppercase tracking-wider mb-1 ${theme.accentText}`}>
            {isGeneralTraining ? `Section ${currentSection.sectionNumber}` : `Reading Passage ${currentSection.sectionNumber}`}
          </div>
          <h2 className={`font-bold mb-4 ${sizeTokens.heading}`}>
            {currentSection.title || `Reading Passage ${currentSection.sectionNumber}`}
          </h2>
          <HighlightableText
            paragraphId={`passage-${testId}-${currentSection.sectionNumber}`}
            html={
              currentSection.passageHtml ||
              '<p class="italic opacity-70">No passage text provided for this section.</p>'
            }
          />
        </div>
      )}
    </div>
  );

  // Like the real test, the question pane shows only the current passage's questions.
  const rightPaneContent = (
    <div className="p-4 sm:p-6 space-y-7 pb-10">
      <span id="reading-questions-top" />
      {currentSection?.groups.map((group) => (
        <QuestionGroupView
          key={`${group.firstQuestion}-${group.lastQuestion}`}
          group={group}
          currentQuestion={currentQuestion}
          onFocusQuestion={setCurrentQuestion}
        />
      ))}
      {currentSection && currentSection.groups.length === 0 && (
        <p className={`text-sm italic ${theme.mutedText}`}>This passage has no questions.</p>
      )}
    </div>
  );

  return (
    <div className={`h-dvh overflow-hidden flex flex-col select-none ${theme.shell}`}>
      <MobileExamWarning moduleName="Academic Reading" variant="inspera" />

      <InsperaHeader
        testTitle={testTitle}
        totalQuestions={totalQuestions}
        onSubmit={handleSubmit}
        onNavigate={handleNavigate}
      />

      {/* Part instructions, as shown at the top of each part in the real test */}
      {currentSection && currentRange && (
        <div className={`px-3 sm:px-5 py-2 shrink-0 ${theme.subbar}`}>
          <p className={sizeTokens.question}>
            <span className="font-bold">Part {currentSection.sectionNumber}</span>
            <span className={`ml-2 ${theme.mutedText}`}>
              Read the text and answer questions {currentRange.start}–{currentRange.end}.
            </span>
          </p>
        </div>
      )}

      {/* Mobile / Tablet Pane Switcher & Passage Tabs */}
      <div className={`lg:hidden px-3 py-2 flex flex-col gap-2 shrink-0 ${theme.subbar}`}>
        {sections.length > 1 && (
          <div className="flex items-center gap-1.5 overflow-x-auto overscroll-x-contain pb-0.5">
            {sections.map((sec, idx) => (
              <button
                key={sec.sectionNumber}
                type="button"
                onClick={() => handleSelectSection(idx)}
                className={`px-2.5 py-1 rounded-[4px] text-xs font-semibold whitespace-nowrap transition-colors cursor-pointer ${
                  activeSectionIdx === idx ? theme.activeTab : theme.idleTab
                }`}
              >
                Part {sec.sectionNumber}
              </button>
            ))}
          </div>
        )}

        <div className="grid grid-cols-2 gap-1.5">
          <button
            type="button"
            onClick={() => setMobileViewPane('passage')}
            className={`flex items-center justify-center gap-1.5 rounded-[4px] py-1.5 text-xs font-semibold transition-colors cursor-pointer ${
              mobileViewPane === 'passage' ? theme.activeTab : theme.idleTab
            }`}
          >
            <BookOpen className="w-3.5 h-3.5" />
            <span>Reading Passage</span>
          </button>
          <button
            type="button"
            onClick={() => setMobileViewPane('questions')}
            className={`flex items-center justify-center gap-1.5 rounded-[4px] py-1.5 text-xs font-semibold transition-colors cursor-pointer ${
              mobileViewPane === 'questions' ? theme.activeTab : theme.idleTab
            }`}
          >
            <HelpCircle className="w-3.5 h-3.5" />
            <span>
              Questions {currentRange ? `${currentRange.start}–${currentRange.end}` : ''}
            </span>
          </button>
        </div>
      </div>

      {/* Draggable Split-Screen Exam Content */}
      <SplitPaneLayout
        mobileView={mobileViewPane === 'passage' ? 'left' : 'right'}
        leftPane={leftPaneContent}
        rightPane={rightPaneContent}
        leftClassName={theme.pane}
        rightClassName={theme.paneSecondary}
      />

      <InsperaFooter
        totalQuestions={totalQuestions}
        sections={footerSections}
        currentQuestion={currentQuestion}
        onNavigate={handleNavigate}
      />
    </div>
  );
}

export default function ReadingExamPage() {
  return (
    <React.Suspense
      fallback={
        <div className="flex min-h-screen items-center justify-center bg-[#eef1f5] text-[#111827]">
          <Loader2 className="h-8 w-8 animate-spin text-[#0052cc]" />
        </div>
      }
    >
      <ReadingExamContent />
    </React.Suspense>
  );
}
