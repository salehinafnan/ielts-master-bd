'use client';

import React, { useEffect, useState, useRef, useMemo, useCallback, useTransition } from 'react';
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
import { QuestionGroupView } from '@/components/exam/questions/QuestionGroupView';
import { MobileExamWarning } from '@/components/exam/MobileExamWarning';
import { ExamSessionConflict } from '@/components/exam/ExamSessionConflict';
import { ListeningAudioBar } from '@/components/exam/ListeningAudioBar';
import { ListeningIntro } from '@/components/exam/ListeningIntro';
import { INSPERA_CONTRAST_THEMES, INSPERA_TEXT_SIZES } from '@/components/exam/inspera-theme';
import { sanitizePassageHtml } from '@/lib/sanitize-html';
import { appToast } from '@/components/ui/toast';
import { Loader2, AlertCircle, ChevronRight, ChevronLeft, Clock } from 'lucide-react';

/** Checking time after the recording ends, as in the computer-delivered test. */
const CHECK_SECONDS = 120;

type Phase = 'loading' | 'error' | 'conflict' | 'intro' | 'test';

/**
 * Download the whole recording before the test starts, so it can't stall
 * half-way through a part. Returns an object URL for the downloaded file.
 */
async function downloadRecording(
  url: string,
  signal: AbortSignal,
  onProgress: (fraction: number | null) => void
): Promise<string> {
  const res = await fetch(url, { signal });
  if (!res.ok || !res.body) throw new Error(`Audio request failed (${res.status})`);
  const total = Number(res.headers.get('content-length')) || 0;
  const reader = res.body.getReader();
  const chunks: BlobPart[] = [];
  let received = 0;
  for (;;) {
    const { done, value } = await reader.read();
    if (done) break;
    chunks.push(value);
    received += value.byteLength;
    onProgress(total > 0 ? Math.min(1, received / total) : null);
  }
  const blob = new Blob(chunks, { type: res.headers.get('content-type') || 'audio/mpeg' });
  return URL.createObjectURL(blob);
}

function revealQuestion(questionNumber: number) {
  setTimeout(() => {
    const elem = document.getElementById(`question-${questionNumber}`);
    if (!elem) return;
    elem.scrollIntoView({ behavior: 'smooth', block: 'center' });
    if (elem instanceof HTMLInputElement) elem.focus({ preventScroll: true });
  }, 60);
}

function ListeningExamContent() {
  const params = useParams();
  const router = useRouter();
  const testId = params?.testId as string;
  const examKey = `${testId}:listening`;

  const [phase, setPhase] = useState<Phase>('loading');
  const [content, setContent] = useState<ExamContent | null>(null);
  const [testTitle, setTestTitle] = useState<string>('IELTS Listening Test');
  const [audioUrl, setAudioUrl] = useState<string | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [currentQuestion, setCurrentQuestion] = useState<number>(1);
  const [activeSectionIdx, setActiveSectionIdx] = useState<number>(0);
  const [isSubmitting, setIsSubmitting] = useState<boolean>(false);
  const [, startTransition] = useTransition();

  // Recording
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const lastTimeRef = useRef<number>(0);
  const allowSeekRef = useRef<boolean>(false);
  const stoppingRef = useRef<boolean>(false);
  const [audioSrc, setAudioSrc] = useState<string | null>(null);
  const [canPlayThrough, setCanPlayThrough] = useState<boolean>(false);
  const [downloaded, setDownloaded] = useState<boolean>(false);
  const [audioError, setAudioError] = useState<string | null>(null);
  const [bufferProgress, setBufferProgress] = useState<number | null>(0);
  const [duration, setDuration] = useState<number>(0);
  const [volume, setVolume] = useState<number>(1);
  const [audioStatus, setAudioStatus] = useState<'playing' | 'stopped' | 'finished'>('stopped');
  const [playingPartIdx, setPlayingPartIdx] = useState<number>(-1);

  const peekExam = useExamStore((state) => state.peekExam);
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
        setErrorMsg(null);
        const [res] = await Promise.all([fetch(`/api/tests/${testId}`), ensureExamStoreRehydrated()]);
        const data = await res.json().catch(() => null);

        if (res.status === 403) {
          router.push('/pricing');
          return;
        }
        if (!res.ok || !data) {
          throw new Error(data?.error || 'Failed to load test details.');
        }
        if (data.module_type && data.module_type !== 'listening') {
          throw new Error('The requested mock test is not a Listening exam.');
        }
        if (!isMounted) return;

        setTestTitle(data.title);
        setAudioUrl(data.audio_url || null);
        setContent(data.content_json as ExamContent);

        // The timer starts with the recording, so nothing is started here.
        const status = peekExam(`${testId}:listening`);
        if (status === 'running') {
          setAudioStatus('stopped');
          setPhase('test');
        } else if (status === 'expired') {
          initExam(`${testId}:listening`, 0);
          setAudioStatus('finished');
          setPhase('test');
          appToast.info('Time ran out while you were away', 'Your saved answers are being submitted now.');
        } else if (status === 'conflict') {
          setPhase('conflict');
        } else {
          setPhase('intro');
        }
      } catch (err: unknown) {
        if (isMounted) {
          setErrorMsg(err instanceof Error ? err.message : 'An unexpected error occurred.');
          setPhase('error');
        }
      }
    }

    fetchTest();
    return () => {
      isMounted = false;
    };
  }, [testId, peekExam, initExam, router]);

  // Download the recording as soon as the test loads.
  useEffect(() => {
    if (!audioUrl) return;
    const controller = new AbortController();
    let objectUrl: string | null = null;

    downloadRecording(audioUrl, controller.signal, setBufferProgress)
      .then((url) => {
        objectUrl = url;
        setDownloaded(true);
        setAudioSrc(url);
      })
      .catch(() => {
        if (controller.signal.aborted) return;
        // Some hosts block downloads from scripts; let the player buffer it instead.
        setBufferProgress(null);
        setAudioSrc(audioUrl);
      });

    return () => {
      controller.abort();
      if (objectUrl) URL.revokeObjectURL(objectUrl);
    };
  }, [audioUrl]);

  // Media keys and headset buttons must not pause or skip the recording.
  useEffect(() => {
    if (phase !== 'test' || typeof navigator === 'undefined' || !('mediaSession' in navigator)) return;
    const actions: MediaSessionAction[] = ['pause', 'stop', 'seekbackward', 'seekforward', 'seekto', 'previoustrack', 'nexttrack'];
    for (const action of actions) {
      try {
        navigator.mediaSession.setActionHandler(action, () => {});
      } catch {
        /* action not supported */
      }
    }
    return () => {
      for (const action of actions) {
        try {
          navigator.mediaSession.setActionHandler(action, null);
        } catch {
          /* action not supported */
        }
      }
    };
  }, [phase]);

  // Ready once the browser says it can play to the end, or once the whole file
  // is downloaded and its length is known (iOS never says the former before a tap).
  const audioReady = canPlayThrough || (downloaded && duration > 0);

  const sections = useMemo(() => content?.sections ?? [], [content]);

  const footerSections = useMemo<SectionRange[]>(() => {
    if (sections.length === 0) return [{ start: 1, end: 40, label: 'Part 1' }];
    return sections.map((sec, idx) => {
      const firsts = sec.groups.map((g) => g.firstQuestion);
      const lasts = sec.groups.map((g) => g.lastQuestion);
      return {
        start: firsts.length > 0 ? Math.min(...firsts) : idx * 10 + 1,
        end: lasts.length > 0 ? Math.max(...lasts) : (idx + 1) * 10,
        label: `Part ${sec.sectionNumber}`,
      };
    });
  }, [sections]);

  const totalQuestions = useMemo(() => Math.max(40, ...footerSections.map((s) => s.end)), [footerSections]);

  const partStarts = useMemo(
    () => sections.map((s, idx) => (typeof s.audioTimestampStart === 'number' ? s.audioTimestampStart : idx === 0 ? 0 : null)),
    [sections]
  );

  /** Put the recording where it would be if it had kept playing, then play. */
  const playFromLivePosition = useCallback(async () => {
    const audio = audioRef.current;
    const endsAt = useExamStore.getState().examEndsAt;
    if (!audio || !endsAt || duration <= 0) return;
    const remaining = (endsAt - Date.now()) / 1000;
    const position = Math.ceil(duration) + CHECK_SECONDS - remaining;
    if (position >= duration - 0.25) {
      setAudioStatus('finished');
      return;
    }
    allowSeekRef.current = true;
    audio.currentTime = Math.max(0, position);
    lastTimeRef.current = audio.currentTime;
    audio.volume = volume;
    try {
      await audio.play();
      allowSeekRef.current = false;
      setAudioStatus('playing');
    } catch {
      allowSeekRef.current = false;
      setAudioStatus('stopped');
      appToast.error('Audio could not start', 'Select Continue recording to try again.');
    }
  }, [duration, volume]);

  const handleStart = useCallback(() => {
    if (!audioReady || duration <= 0) return;
    initExam(examKey, Math.ceil(duration) + CHECK_SECONDS, { force: true });
    setPhase('test');
    void playFromLivePosition();
  }, [audioReady, duration, initExam, examKey, playFromLivePosition]);

  const handleVolumeChange = useCallback((next: number) => {
    setVolume(next);
    if (audioRef.current) audioRef.current.volume = next;
  }, []);

  const handleNavigate = useCallback(
    (qNum: number) => {
      setCurrentQuestion(qNum);
      const secIdx = footerSections.findIndex((r) => qNum >= r.start && qNum <= r.end);
      if (secIdx !== -1) setActiveSectionIdx(secIdx);
      revealQuestion(qNum);
    },
    [footerSections]
  );

  const handleSelectPart = useCallback(
    (idx: number) => {
      setActiveSectionIdx(idx);
      const first = footerSections[idx]?.start;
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
        body: JSON.stringify({ testId, userAnswers: currentAnswers, moduleType: 'listening' }),
      });

      const data = await res.json();
      if (!res.ok || !data.attemptId) {
        throw new Error(data.error || 'Failed to submit test.');
      }

      stoppingRef.current = true;
      audioRef.current?.pause();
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

  const audioElement = audioSrc ? (
    <audio
      ref={audioRef}
      src={audioSrc}
      preload="auto"
      onLoadedMetadata={(e) => {
        const d = e.currentTarget.duration;
        if (Number.isFinite(d) && d > 0) setDuration(d);
      }}
      onCanPlayThrough={() => setCanPlayThrough(true)}
      onError={() => setAudioError('The recording could not be loaded. Check your connection and reload the page.')}
      onTimeUpdate={(e) => {
        const t = e.currentTarget.currentTime;
        lastTimeRef.current = t;
        let idx = -1;
        partStarts.forEach((start, i) => {
          if (start !== null && t >= start) idx = i;
        });
        if (idx !== playingPartIdx) setPlayingPartIdx(idx);
      }}
      onSeeking={(e) => {
        // Block seeking; only playFromLivePosition may move the recording.
        if (allowSeekRef.current) return;
        const audio = e.currentTarget;
        if (Math.abs(audio.currentTime - lastTimeRef.current) > 0.5) {
          audio.currentTime = lastTimeRef.current;
        }
      }}
      onSeeked={() => {
        allowSeekRef.current = false;
      }}
      onPause={(e) => {
        if (stoppingRef.current || e.currentTarget.ended) return;
        if (phase === 'test') setAudioStatus('stopped');
      }}
      onEnded={() => setAudioStatus('finished')}
    />
  ) : null;

  if (phase === 'loading') {
    return (
      <div className={`h-dvh w-full flex flex-col items-center justify-center gap-3 ${theme.shell}`}>
        <Loader2 className={`w-8 h-8 animate-spin ${theme.accentText}`} />
        <p className={`text-sm font-medium ${theme.mutedText}`}>Loading IELTS Listening Test...</p>
      </div>
    );
  }

  if (phase === 'error' || !content) {
    return (
      <div className={`h-dvh w-full flex flex-col items-center justify-center p-6 ${theme.shell}`}>
        <div className={`max-w-md w-full p-6 rounded-[6px] text-center space-y-4 ${theme.modal}`}>
          <AlertCircle className="w-10 h-10 text-rose-600 mx-auto" />
          <h2 className="text-lg font-bold">Failed to Load Exam</h2>
          <p className={`text-sm ${theme.mutedText}`}>{errorMsg || 'Test content could not be retrieved.'}</p>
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

  if (phase === 'conflict') {
    return <ExamSessionConflict onDiscard={() => setPhase('intro')} />;
  }

  const currentSection = sections[activeSectionIdx] || sections[0];
  const currentRange = footerSections[activeSectionIdx];
  const playingPart = playingPartIdx >= 0 ? sections[playingPartIdx] : undefined;

  // The intro and the test share this wrapper so the <audio> element (and the
  // recording it is playing) survives the switch from one to the other.
  return (
    <div className={`h-dvh overflow-hidden flex flex-col ${phase === 'test' ? 'select-none' : ''} ${theme.shell}`}>
      <MobileExamWarning moduleName="Listening" variant="inspera" />
      {audioElement}
      {phase === 'intro' ? (
        <ListeningIntro
          theme={theme}
          testTitle={testTitle}
          partCount={sections.length}
          questionCount={totalQuestions}
          duration={duration}
          hasAudio={Boolean(audioUrl)}
          audioReady={audioReady}
          audioError={audioError}
          bufferProgress={bufferProgress}
          volume={volume}
          onVolumeChange={handleVolumeChange}
          onStart={handleStart}
          onBack={() => router.push('/tests')}
        />
      ) : (
        <>
      <InsperaHeader
        testTitle={testTitle}
        totalQuestions={totalQuestions}
        onSubmit={handleSubmit}
        onNavigate={handleNavigate}
      />

      <ListeningAudioBar
        audioRef={audioRef}
        duration={duration}
        theme={theme}
        volume={volume}
        onVolumeChange={handleVolumeChange}
        playingPartLabel={playingPart ? `Part ${playingPart.sectionNumber}` : null}
        status={audioStatus}
        onResume={() => void playFromLivePosition()}
        resumeDisabled={!audioReady || duration <= 0}
      />

      {audioStatus === 'finished' && (
        <div className={`px-3 sm:px-5 py-2 text-sm font-medium flex items-center gap-2 shrink-0 ${theme.noticeBanner}`} role="status">
          <Clock className="w-4 h-4 shrink-0" />
          The recording has finished. You have 2 minutes to check your answers.
        </div>
      )}
      {audioStatus === 'stopped' && (
        <div className={`px-3 sm:px-5 py-2 text-sm font-medium shrink-0 ${theme.noticeBanner}`} role="status">
          The recording stopped (for example, the page was reloaded). The test kept running: select Continue
          recording to rejoin it at the current point.
        </div>
      )}

      {/* Part switcher */}
      {sections.length > 0 && (
        <div className={`px-3 sm:px-5 py-2 flex items-center justify-between gap-2 overflow-x-auto overscroll-x-contain shrink-0 ${theme.subbar}`}>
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
                  Part {sec.sectionNumber}
                  {range ? ` (Q${range.start}–${range.end})` : ''}
                  {idx === playingPartIdx && audioStatus === 'playing' ? ' •' : ''}
                </button>
              );
            })}
          </div>
          {playingPart && playingPartIdx !== activeSectionIdx && audioStatus === 'playing' && (
            <button
              type="button"
              onClick={() => handleSelectPart(playingPartIdx)}
              className={`text-xs font-semibold hover:underline whitespace-nowrap cursor-pointer ${theme.accentText}`}
            >
              Go to Part {playingPart.sectionNumber} (now playing)
            </button>
          )}
        </div>
      )}

      <main className={`flex-1 overflow-y-auto overscroll-y-contain p-3 sm:p-6 md:p-8 ${theme.paneSecondary}`}>
        {currentSection ? (
          <div className="max-w-3xl mx-auto space-y-7 pb-10">
            <div className={`p-4 rounded-[4px] ${theme.card}`}>
              <h2 className={`font-bold ${sizeTokens.heading}`}>
                Part {currentSection.sectionNumber}
                {currentRange ? ` — Questions ${currentRange.start}–${currentRange.end}` : ''}
              </h2>
              {currentSection.title && <p className={`mt-1 ${theme.mutedText}`}>{currentSection.title}</p>}
              {currentSection.passageHtml && (
                <div
                  dangerouslySetInnerHTML={{ __html: sanitizePassageHtml(currentSection.passageHtml) }}
                  className={`mt-2 pt-2 border-t ${theme.border} ${sizeTokens.passage}`}
                />
              )}
            </div>

            {currentSection.groups.map((group) => (
              <QuestionGroupView
                key={`${group.firstQuestion}-${group.lastQuestion}`}
                group={group}
                currentQuestion={currentQuestion}
                onFocusQuestion={setCurrentQuestion}
              />
            ))}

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
        </>
      )}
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
