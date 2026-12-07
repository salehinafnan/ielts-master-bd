'use client';

import React, { useEffect, useState, useRef, useMemo, useCallback, useTransition } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { ReadingListeningTestContent, QuestionItem } from '@/lib/types';
import {
  useExamStore,
  ensureExamStoreRehydrated,
  ExamContrast,
  ExamTextSize,
} from '@/store/useExamStore';
import { InsperaHeader } from '@/components/exam/InsperaHeader';
import { InsperaFooter } from '@/components/exam/InsperaFooter';
import { QuestionRenderer } from '@/components/exam/QuestionRenderer';
import { MobileExamWarning } from '@/components/exam/MobileExamWarning';
import {
  INSPERA_CONTRAST_THEMES,
  INSPERA_TEXT_SIZES,
  InsperaThemeTokens,
} from '@/components/exam/inspera-theme';
import { sanitizePassageHtml } from '@/lib/sanitize-html';
import { appToast } from '@/components/ui/toast';
import {
  Volume2,
  VolumeX,
  Play,
  Pause,
  Lock,
  Loader2,
  AlertCircle,
  ChevronRight,
  ChevronLeft,
} from 'lucide-react';

const ListeningAudioBar = React.memo(function ListeningAudioBar({
  audioUrl,
  theme,
}: {
  audioUrl: string | null;
  theme: InsperaThemeTokens;
}) {
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const lastTimeRef = useRef<number>(0);
  const [isPlaying, setIsPlaying] = useState<boolean>(false);
  const [volume, setVolume] = useState<number>(1);
  const [currentTime, setCurrentTime] = useState<number>(0);
  const [duration, setDuration] = useState<number>(0);

  const handleTimeUpdate = () => {
    if (audioRef.current) {
      lastTimeRef.current = audioRef.current.currentTime;
      setCurrentTime(audioRef.current.currentTime);
    }
  };

  const handleSeeking = () => {
    if (audioRef.current) {
      const delta = Math.abs(audioRef.current.currentTime - lastTimeRef.current);
      if (delta > 0.5) {
        audioRef.current.currentTime = lastTimeRef.current;
      }
    }
  };

  const togglePlayPause = () => {
    if (!audioRef.current) return;
    if (isPlaying) {
      audioRef.current.pause();
      setIsPlaying(false);
    } else {
      audioRef.current
        .play()
        .then(() => setIsPlaying(true))
        .catch(() => {
          appToast.error('Audio Playback Unavailable', 'Unable to start audio track in this browser.');
        });
    }
  };

  const handleVolumeChange = (newVolume: number) => {
    setVolume(newVolume);
    if (audioRef.current) {
      audioRef.current.volume = newVolume;
    }
  };

  const formatAudioTime = (sec: number) => {
    const mins = Math.floor(sec / 60);
    const secs = Math.floor(sec % 60);
    return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
  };

  const progressPercent = duration > 0 ? Math.min(100, (currentTime / duration) * 100) : 0;

  return (
    <div
      className={`px-3 sm:px-5 py-2 flex flex-wrap items-center justify-between gap-3 shrink-0 ${theme.audioBar}`}
    >
      {audioUrl ? (
        <audio
          ref={audioRef}
          src={audioUrl}
          onTimeUpdate={handleTimeUpdate}
          onSeeking={handleSeeking}
          onLoadedMetadata={() => {
            if (audioRef.current) setDuration(audioRef.current.duration);
          }}
          onEnded={() => setIsPlaying(false)}
          preload="metadata"
        />
      ) : null}

      <div className="flex items-center gap-3 min-w-0 flex-1 max-w-xl">
        <button
          type="button"
          onClick={togglePlayPause}
          disabled={!audioUrl}
          aria-label={isPlaying ? 'Pause audio' : 'Play audio'}
          className={`w-8 h-8 rounded-[4px] disabled:opacity-40 disabled:cursor-not-allowed flex items-center justify-center transition-colors shrink-0 cursor-pointer ${theme.accentButton}`}
        >
          {isPlaying ? <Pause className="w-4 h-4" /> : <Play className="w-4 h-4 ml-0.5" />}
        </button>

        <div className="font-mono tabular-nums text-xs shrink-0">
          <span className="font-semibold">{formatAudioTime(currentTime)}</span>
          <span className={`mx-1 ${theme.mutedText}`}>/</span>
          <span className={theme.mutedText}>{formatAudioTime(duration || 0)}</span>
        </div>

        {/* Read-only locked progress indicator (no seeking allowed) */}
        <div
          aria-hidden="true"
          className={`hidden sm:block flex-1 h-1.5 rounded-full overflow-hidden border ${theme.border} bg-black/10`}
        >
          <div
            className="h-full bg-[#0052cc] transition-[width] duration-200"
            style={{ width: `${progressPercent}%` }}
          />
        </div>
      </div>

      <div
        className={`hidden md:inline-flex items-center gap-1.5 text-[11px] px-2.5 py-1 rounded-[4px] font-medium ${theme.cardMuted}`}
      >
        <Lock className="w-3 h-3 text-amber-600" />
        <span>CD-IELTS Mode: Seeking Locked</span>
      </div>

      <div className="flex items-center gap-2 shrink-0">
        <button
          type="button"
          onClick={() => handleVolumeChange(volume === 0 ? 1 : 0)}
          aria-label={volume === 0 ? 'Unmute audio' : 'Mute audio'}
          className={`p-1 rounded cursor-pointer ${theme.mutedText}`}
        >
          {volume === 0 ? <VolumeX className="w-4 h-4" /> : <Volume2 className="w-4 h-4" />}
        </button>
        <input
          type="range"
          min="0"
          max="1"
          step="0.05"
          value={volume}
          onChange={(e) => handleVolumeChange(parseFloat(e.target.value))}
          aria-label="Audio volume"
          className="w-16 sm:w-24 h-1.5 rounded-lg cursor-pointer accent-[#0052cc]"
        />
      </div>
    </div>
  );
});

function ListeningExamContent() {
  const params = useParams();
  const router = useRouter();
  const testId = params?.testId as string;

  const [content, setContent] = useState<ReadingListeningTestContent | null>(null);
  const [testTitle, setTestTitle] = useState<string>('IELTS Listening Test');
  const [audioUrl, setAudioUrl] = useState<string | null>(null);
  const [loading, setLoading] = useState<boolean>(true);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [currentQuestion, setCurrentQuestion] = useState<number>(1);
  const [activeSectionIdx, setActiveSectionIdx] = useState<number>(0);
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

        if (data.module_type && data.module_type !== 'listening') {
          throw new Error('The requested mock test is not an Academic Listening exam.');
        }

        if (isMounted) {
          setTestTitle(data.title);
          setAudioUrl(data.audio_url || null);
          const parsedContent = data.content_json as ReadingListeningTestContent;
          setContent(parsedContent);
          if (initExam(`${testId}:listening`, 1800) === 'expired') {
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

  const allQuestions = useMemo<QuestionItem[]>(() => {
    if (!content?.sections) return [];
    return content.sections.flatMap((s) => s.questions || []);
  }, [content]);

  const totalQuestions = useMemo(() => {
    if (allQuestions.length === 0) return 40;
    return Math.max(...allQuestions.map((q) => q.questionNumber), 40);
  }, [allQuestions]);

  const footerSections = useMemo(() => {
    if (!content?.sections || content.sections.length === 0) {
      return [{ start: 1, end: 40, label: 'Part 1' }];
    }
    return content.sections.map((sec, idx) => {
      const qNums = sec.questions.map((q) => q.questionNumber);
      const start = qNums.length > 0 ? Math.min(...qNums) : idx * 10 + 1;
      const end = qNums.length > 0 ? Math.max(...qNums) : (idx + 1) * 10;
      return {
        start,
        end,
        label: sec.title || `Part ${sec.sectionNumber}`,
      };
    });
  }, [content]);

  const handleNavigate = useCallback(
    (qNum: number) => {
      setCurrentQuestion(qNum);

      if (content?.sections) {
        const secIdx = content.sections.findIndex((sec) =>
          sec.questions.some((q) => q.questionNumber === qNum)
        );
        if (secIdx !== -1 && secIdx !== activeSectionIdx) {
          setActiveSectionIdx(secIdx);
        }
      }

      setTimeout(() => {
        const elem = document.getElementById(`question-${qNum}`);
        if (elem) {
          elem.scrollIntoView({ behavior: 'smooth', block: 'center' });
        }
      }, 60);
    },
    [content, activeSectionIdx]
  );

  const handleSelectPart = useCallback(
    (idx: number) => {
      setActiveSectionIdx(idx);
      const firstQ = content?.sections?.[idx]?.questions?.[0]?.questionNumber;
      if (firstQ) {
        setCurrentQuestion(firstQ);
      }
    },
    [content]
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
          moduleType: 'listening',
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
      const msg = err instanceof Error ? err.message : 'Unable to submit Listening test.';
      appToast.error('Submission Error', msg);
      setIsSubmitting(false);
    }
  }, [isSubmitting, testId, resetExam, router]);

  if (loading) {
    return (
      <div
        className={`h-[100dvh] w-full flex flex-col items-center justify-center gap-3 ${theme.shell}`}
      >
        <Loader2 className={`w-8 h-8 animate-spin ${theme.accentText}`} />
        <p className={`text-sm font-medium ${theme.mutedText}`}>
          Loading IELTS Listening Test...
        </p>
      </div>
    );
  }

  if (errorMsg || !content) {
    return (
      <div
        className={`h-[100dvh] w-full flex flex-col items-center justify-center p-6 ${theme.shell}`}
      >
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

  const sections = content.sections || [];
  const currentSection = sections[activeSectionIdx] || sections[0];
  const currentRange = footerSections[activeSectionIdx];

  return (
    <div className={`h-[100dvh] overflow-hidden flex flex-col select-none ${theme.shell}`}>
      <MobileExamWarning moduleName="Listening" variant="inspera" />

      <InsperaHeader
        testTitle={testTitle}
        totalQuestions={totalQuestions}
        onSubmit={handleSubmit}
        onNavigate={handleNavigate}
      />

      {/* Clinical Inspera Audio Bar */}
      <ListeningAudioBar audioUrl={audioUrl} theme={theme} />

      {/* Part 1–4 Switcher Sub-Bar (Synced with Bottom Palette) */}
      {sections.length > 0 && (
        <div
          className={`px-3 sm:px-5 py-2 flex items-center justify-between gap-2 overflow-x-auto overscroll-x-contain shrink-0 ${theme.subbar}`}
        >
          <div className="flex items-center gap-1.5">
            {sections.map((sec, idx) => {
              const range = footerSections[idx];
              const isSelected = idx === activeSectionIdx;
              return (
                <button
                  key={sec.sectionNumber}
                  type="button"
                  onClick={() => handleSelectPart(idx)}
                  className={`px-3 py-1 rounded-[4px] text-xs font-semibold whitespace-nowrap transition-colors cursor-pointer ${
                    isSelected ? theme.activeTab : theme.idleTab
                  }`}
                >
                  {sec.title || `Part ${sec.sectionNumber}`}
                  {range ? ` (Q${range.start}–${range.end})` : ''}
                </button>
              );
            })}
          </div>
          {currentRange && (
            <span className={`hidden sm:inline text-xs tabular-nums ${theme.mutedText}`}>
              Showing Questions {currentRange.start}–{currentRange.end}
            </span>
          )}
        </div>
      )}

      {/* Active Part Questions Surface */}
      <main className={`flex-1 overflow-y-auto overscroll-y-contain p-3 sm:p-6 md:p-8 ${theme.paneSecondary}`}>
        {currentSection ? (
          <div className="max-w-3xl mx-auto space-y-5 pb-10">
            <div className={`p-4 rounded-[4px] ${theme.card}`}>
              <div className={`text-[11px] font-bold uppercase tracking-wider mb-1 ${theme.accentText}`}>
                Listening {currentSection.title || `Part ${currentSection.sectionNumber}`}
              </div>
              <h2 className={`font-bold ${sizeTokens.heading}`}>
                {currentSection.title || `Part ${currentSection.sectionNumber}`}
                {currentRange ? ` — Questions ${currentRange.start} to ${currentRange.end}` : ''}
              </h2>
              {currentSection.passageHtml && (
                <div
                  dangerouslySetInnerHTML={{
                    __html: sanitizePassageHtml(currentSection.passageHtml),
                  }}
                  className={`mt-2 pt-2 border-t ${theme.border} ${sizeTokens.passage}`}
                />
              )}
            </div>

            <div className="space-y-3">
              {currentSection.questions.map((q) => (
                <QuestionRenderer
                  key={q.questionNumber}
                  question={q}
                  questionNumber={q.questionNumber}
                  isActive={currentQuestion === q.questionNumber}
                />
              ))}
            </div>

            {sections.length > 1 && (
              <div className="flex items-center justify-between pt-2">
                <button
                  type="button"
                  disabled={activeSectionIdx <= 0}
                  onClick={() => handleSelectPart(Math.max(0, activeSectionIdx - 1))}
                  className={`px-3.5 py-1.5 rounded-[4px] text-xs font-semibold inline-flex items-center gap-1 disabled:opacity-35 disabled:cursor-not-allowed cursor-pointer ${theme.secondaryButton}`}
                >
                  <ChevronLeft className="w-4 h-4" />
                  Previous Part
                </button>
                <button
                  type="button"
                  disabled={activeSectionIdx >= sections.length - 1}
                  onClick={() => handleSelectPart(Math.min(sections.length - 1, activeSectionIdx + 1))}
                  className={`px-3.5 py-1.5 rounded-[4px] text-xs font-semibold inline-flex items-center gap-1 disabled:opacity-35 disabled:cursor-not-allowed cursor-pointer ${theme.secondaryButton}`}
                >
                  Next Part
                  <ChevronRight className="w-4 h-4" />
                </button>
              </div>
            )}
          </div>
        ) : null}
      </main>

      <InsperaFooter
        totalQuestions={totalQuestions}
        sections={footerSections}
        currentQuestion={currentQuestion}
        onNavigate={handleNavigate}
      />
    </div>
  );
}

export default function ListeningExamPage() {
  return (
    <React.Suspense
      fallback={
        <div className="flex min-h-screen items-center justify-center bg-[#eef1f5] text-[#111827]">
          <Loader2 className="h-8 w-8 animate-spin text-[#0052cc]" />
        </div>
      }
    >
      <ListeningExamContent />
    </React.Suspense>
  );
}
