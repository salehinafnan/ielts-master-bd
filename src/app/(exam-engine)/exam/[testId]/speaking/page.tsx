'use client';

import React, { useState, useEffect, useRef, useCallback } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { AISpeakingEvaluation } from '@/lib/types';
import { MobileExamWarning } from '@/components/exam/MobileExamWarning';
import { BrandLogo } from '@/components/brand/BrandLogo';
import { ThemeToggle } from '@/components/theme/ThemeToggle';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { ConfirmDialog } from '@/components/ui/confirm-dialog';
import { appToast } from '@/components/ui/toast';
import {
  Mic,
  MicOff,
  Volume2,
  CheckCircle2,
  AlertCircle,
  Clock,
  Sparkles,
  Loader2,
  Award,
  ChevronRight,
  ArrowRight,
  ArrowLeft,
  Lock,
  BookOpen,
  ExternalLink,
} from 'lucide-react';

type SpeakingPhase =
  | 'INTRO'
  | 'PART_1'
  | 'PART_2_PREP'
  | 'PART_2_SPEAK'
  | 'PART_3'
  | 'COMPLETED';

interface SpokenSegment {
  part: string;
  question: string;
  response: string;
  audioUrl?: string;
}

interface SpeakingContent {
  part1: {
    topic: string;
    questions: string[];
  };
  part2: {
    topic: string;
    cueCard: {
      title: string;
      prompts: string[];
    };
  };
  part3: {
    topic: string;
    questions: string[];
  };
}

interface BrowserSpeechRecognitionAlternative {
  transcript: string;
}

interface BrowserSpeechRecognitionResult {
  isFinal: boolean;
  0: BrowserSpeechRecognitionAlternative;
}

interface BrowserSpeechRecognitionEvent {
  resultIndex: number;
  results: ArrayLike<BrowserSpeechRecognitionResult>;
}

interface BrowserSpeechRecognition {
  continuous: boolean;
  interimResults: boolean;
  lang: string;
  onresult: ((event: BrowserSpeechRecognitionEvent) => void) | null;
  onerror: ((event: { error?: string }) => void) | null;
  onend: (() => void) | null;
  start: () => void;
  stop: () => void;
}

type SpeechRecognitionCtor = new () => BrowserSpeechRecognition;

function SpeakingCountdownBadge({
  durationSeconds,
  onExpire,
  variant,
}: {
  durationSeconds: number;
  onExpire: () => void;
  variant: 'amber' | 'emerald';
}) {
  const [secondsLeft, setSecondsLeft] = useState<number>(durationSeconds);
  const onExpireRef = useRef(onExpire);

  useEffect(() => {
    onExpireRef.current = onExpire;
  }, [onExpire]);

  useEffect(() => {
    let remaining = durationSeconds;
    const interval = window.setInterval(() => {
      remaining -= 1;
      const clamped = Math.max(0, remaining);
      setSecondsLeft(clamped);
      if (clamped <= 0) {
        window.clearInterval(interval);
        onExpireRef.current();
      }
    }, 1000);
    return () => window.clearInterval(interval);
  }, [durationSeconds]);

  const mins = Math.floor(secondsLeft / 60);
  const secs = secondsLeft % 60;
  const colorClasses =
    variant === 'amber'
      ? 'border-amber-500/30 bg-amber-500/10 text-amber-700 dark:text-amber-300'
      : 'border-emerald-500/30 bg-emerald-500/10 text-emerald-700 dark:text-emerald-300';

  return (
    <div
      className={`flex items-center gap-1.5 rounded-lg border px-3 py-1 font-mono tabular-nums text-sm font-semibold ${colorClasses}`}
    >
      <Clock className="h-3.5 w-3.5" />
      <span>
        {String(mins).padStart(2, '0')}:{String(secs).padStart(2, '0')}
      </span>
    </div>
  );
}

const DEFAULT_CONTENT: SpeakingContent = {
  part1: {
    topic: 'Hometown & Daily Routine',
    questions: [
      'Where is your hometown, and what do you like most about living there?',
      'How has your hometown developed or changed over the past few years?',
      'Do you prefer studying or working in the early morning or at night? Why?',
      'What kinds of leisure activities do you enjoy most on your weekends?',
    ],
  },
  part2: {
    topic: 'An Important Decision',
    cueCard: {
      title: 'Describe a difficult decision that you made recently.',
      prompts: [
        'What the decision was',
        'When and why you had to make it',
        'What other options or choices were available to you',
        'And explain how you felt after making this decision.',
      ],
    },
  },
  part3: {
    topic: 'Decision Making & Society',
    questions: [
      'Why do you think some people find it especially difficult to make important decisions?',
      'Should young adults always consult their family before making career choices?',
      'How has modern artificial intelligence and data impacted personal decision-making?',
      'In what ways do business leaders make balanced choices when under immense public pressure?',
    ],
  },
};

const emptySubscribe = () => () => {};

function getSpeechSupportSnapshot(): boolean {
  const win = window as unknown as {
    SpeechRecognition?: SpeechRecognitionCtor;
    webkitSpeechRecognition?: SpeechRecognitionCtor;
  };
  return Boolean(win.SpeechRecognition || win.webkitSpeechRecognition);
}

function getPhaseStageIndex(phase: SpeakingPhase): number {
  if (phase === 'PART_1') return 1;
  if (phase === 'PART_2_PREP' || phase === 'PART_2_SPEAK') return 2;
  if (phase === 'PART_3') return 3;
  return 0;
}

function SpeakingExamContent() {
  const params = useParams();
  const router = useRouter();
  const testId = params?.testId as string;

  // Exam Phase State Machine
  const [phase, setPhase] = useState<SpeakingPhase>('INTRO');
  const [testTitle, setTestTitle] = useState<string>('IELTS Speaking Studio');
  const [content, setContent] = useState<SpeakingContent | null>(null);
  const [loading, setLoading] = useState<boolean>(true);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [confirmExitOpen, setConfirmExitOpen] = useState<boolean>(false);

  // Question Iterators & Timers
  const [currentQIndex, setCurrentQIndex] = useState<number>(0);
  const [prepNotes, setPrepNotes] = useState<string>('');

  // Audio & Speech Recognition State
  const isSpeechSupported = React.useSyncExternalStore(
    emptySubscribe,
    getSpeechSupportSnapshot,
    () => true
  );
  const [isMicActive, setIsMicActive] = useState<boolean>(false);
  const [isExaminerSpeaking, setIsExaminerSpeaking] = useState<boolean>(false);
  const [interimTranscript, setInterimTranscript] = useState<string>('');
  const [currentResponse, setCurrentResponse] = useState<string>('');
  const [segments, setSegments] = useState<SpokenSegment[]>([]);

  // AI Evaluation State
  const [isGrading, setIsGrading] = useState<boolean>(false);
  const [evaluation, setEvaluation] = useState<AISpeakingEvaluation | null>(null);
  const [attemptId, setAttemptId] = useState<string | null>(null);
  const [showUpgradeModal, setShowUpgradeModal] = useState<boolean>(false);
  const [upgradeMessage, setUpgradeMessage] = useState<string>('');

  // Refs for audio recording & speech recognition
  const recognitionRef = useRef<BrowserSpeechRecognition | null>(null);
  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const audioChunksRef = useRef<Blob[]>([]);
  const blobUrlsRef = useRef<string[]>([]);
  const speechFallbackTimerRef = useRef<number | null>(null);
  const isRecordingRef = useRef<boolean>(false);
  const activeStreamRef = useRef<MediaStream | null>(null);
  const currentResponseRef = useRef<string>('');
  const interimTranscriptRef = useRef<string>('');

  const revokeAllBlobUrls = useCallback(() => {
    for (const url of blobUrlsRef.current) {
      URL.revokeObjectURL(url);
    }
    blobUrlsRef.current = [];
  }, []);

  const clearSpeechTimer = useCallback(() => {
    if (speechFallbackTimerRef.current !== null) {
      window.clearTimeout(speechFallbackTimerRef.current);
      speechFallbackTimerRef.current = null;
    }
  }, []);

  useEffect(() => {
    currentResponseRef.current = currentResponse;
  }, [currentResponse]);

  useEffect(() => {
    interimTranscriptRef.current = interimTranscript;
  }, [interimTranscript]);

  useEffect(() => {
    let active = true;

    async function loadTest() {
      try {
        setLoading(true);
        setErrorMsg(null);
        const res = await fetch(`/api/tests/${testId}`);
        const data = await res.json().catch(() => null);

        if (res.status === 403) {
          router.push('/pricing');
          return;
        }

        if (!res.ok || !data) {
          throw new Error(data?.error || 'Failed to load speaking mock test.');
        }

        if (data.module_type && data.module_type !== 'speaking') {
          throw new Error('The requested mock test is not an Academic Speaking exam.');
        }

        if (!active) return;

        if (data.title) {
          setTestTitle(data.title);
        }

        const parsed = data.content_json as Partial<SpeakingContent> | null | undefined;
        setContent({
          part1: parsed?.part1?.questions?.length ? parsed.part1 : DEFAULT_CONTENT.part1,
          part2: parsed?.part2?.cueCard ? parsed.part2 : DEFAULT_CONTENT.part2,
          part3: parsed?.part3?.questions?.length ? parsed.part3 : DEFAULT_CONTENT.part3,
        });
      } catch (err: unknown) {
        if (active) {
          setErrorMsg(
            err instanceof Error ? err.message : 'Unable to load the requested speaking mock test.'
          );
        }
      } finally {
        if (active) {
          setLoading(false);
        }
      }
    }

    loadTest();

    return () => {
      active = false;
      isRecordingRef.current = false;
      clearSpeechTimer();
      if (recognitionRef.current) {
        try {
          recognitionRef.current.stop();
        } catch {
          // ignore
        }
        recognitionRef.current = null;
      }
      if (mediaRecorderRef.current && mediaRecorderRef.current.state !== 'inactive') {
        try {
          mediaRecorderRef.current.stop();
        } catch {
          // ignore
        }
      }
      if (activeStreamRef.current) {
        activeStreamRef.current.getTracks().forEach((track) => track.stop());
        activeStreamRef.current = null;
      }
      revokeAllBlobUrls();
      if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
        window.speechSynthesis.cancel();
      }
    };
  }, [testId, router, revokeAllBlobUrls, clearSpeechTimer]);

  const speakText = (text: string, onEnd?: () => void) => {
    clearSpeechTimer();

    if (typeof window === 'undefined' || !('speechSynthesis' in window)) {
      if (onEnd) onEnd();
      return;
    }

    window.speechSynthesis.cancel();
    const utterance = new SpeechSynthesisUtterance(text);
    utterance.rate = 0.95;
    utterance.lang = 'en-GB';

    const assignPreferredVoice = () => {
      const voices = window.speechSynthesis.getVoices();
      const preferredVoice = voices.find(
        (v) =>
          v.lang === 'en-GB' ||
          v.name.includes('British') ||
          v.name.includes('UK') ||
          v.lang.startsWith('en')
      );
      if (preferredVoice) {
        utterance.voice = preferredVoice;
      }
    };
    assignPreferredVoice();

    let settled = false;
    const settleSpeech = () => {
      if (settled) return;
      settled = true;
      clearSpeechTimer();
      setIsExaminerSpeaking(false);
      if (onEnd) onEnd();
    };

    const wordEstimateMs = Math.max(3000, Math.min(14000, text.split(/\s+/).length * 480));
    speechFallbackTimerRef.current = window.setTimeout(settleSpeech, wordEstimateMs);

    setIsExaminerSpeaking(true);
    utterance.onend = settleSpeech;
    utterance.onerror = settleSpeech;

    try {
      window.speechSynthesis.speak(utterance);
    } catch {
      settleSpeech();
    }
  };

  const startRecording = async () => {
    try {
      if (isRecordingRef.current) return;

      if (!activeStreamRef.current) {
        const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
        activeStreamRef.current = stream;
      }

      audioChunksRef.current = [];
      const recorder = new MediaRecorder(activeStreamRef.current);
      recorder.ondataavailable = (e) => {
        if (e.data.size > 0) {
          audioChunksRef.current.push(e.data);
        }
      };
      recorder.start();
      mediaRecorderRef.current = recorder;

      const win = window as unknown as {
        SpeechRecognition?: SpeechRecognitionCtor;
        webkitSpeechRecognition?: SpeechRecognitionCtor;
      };
      const SpeechRecognition = win.SpeechRecognition || win.webkitSpeechRecognition;

      if (SpeechRecognition) {
        const recognition = new SpeechRecognition();
        recognition.continuous = true;
        recognition.interimResults = true;
        recognition.lang = 'en-US';

        recognition.onresult = (event: BrowserSpeechRecognitionEvent) => {
          let interim = '';
          let final = '';

          for (let i = event.resultIndex; i < event.results.length; ++i) {
            if (event.results[i].isFinal) {
              final += `${event.results[i][0].transcript} `;
            } else {
              interim += event.results[i][0].transcript;
            }
          }

          if (final) {
            setCurrentResponse((prev) => (prev ? `${prev} ${final.trim()}` : final.trim()));
          }
          setInterimTranscript(interim);
        };

        recognition.onerror = (e) => {
          console.warn('Speech recognition status:', e.error);
        };

        recognition.onend = () => {
          if (isRecordingRef.current) {
            try {
              recognition.start();
            } catch {
              // ignore restart error
            }
          }
        };

        recognition.start();
        recognitionRef.current = recognition;
      }

      isRecordingRef.current = true;
      setIsMicActive(true);
    } catch (err) {
      console.error('Microphone initialization error:', err);
      appToast.error(
        'Microphone access required',
        'Please allow microphone permissions in your browser to record IELTS Speaking responses.'
      );
    }
  };

  const getCombinedSpokenTranscript = () =>
    [currentResponseRef.current.trim(), interimTranscriptRef.current.trim()]
      .filter(Boolean)
      .join(' ');

  const stopRecording = (): Promise<string | undefined> => {
    return new Promise((resolve) => {
      isRecordingRef.current = false;
      setIsMicActive(false);

      if (recognitionRef.current) {
        try {
          recognitionRef.current.stop();
        } catch {
          // ignore
        }
        recognitionRef.current = null;
      }

      if (mediaRecorderRef.current && mediaRecorderRef.current.state !== 'inactive') {
        mediaRecorderRef.current.onstop = () => {
          if (audioChunksRef.current.length > 0) {
            const blob = new Blob(audioChunksRef.current, { type: 'audio/webm' });
            const url = URL.createObjectURL(blob);
            blobUrlsRef.current.push(url);
            resolve(url);
          } else {
            resolve(undefined);
          }
        };
        mediaRecorderRef.current.stop();
      } else {
        resolve(undefined);
      }
    });
  };

  const handleStartExam = () => {
    if (!content) return;
    revokeAllBlobUrls();
    setPhase('PART_1');
    setCurrentQIndex(0);
    setCurrentResponse('');
    setInterimTranscript('');
    setPrepNotes('');
    setSegments([]);
    setAttemptId(null);

    const q1 = content.part1.questions[0];
    speakText(`Let's start with Part 1. ${q1}`, () => {
      startRecording();
    });
  };

  const handleNextPart1Question = async () => {
    if (!content) return;
    const audioUrl = await stopRecording();
    const spokenText = getCombinedSpokenTranscript();
    setInterimTranscript('');
    const currentQText = content.part1.questions[currentQIndex];

    const newSegment: SpokenSegment = {
      part: 'Part 1: Introduction & Interview',
      question: currentQText,
      response: spokenText,
      audioUrl,
    };

    setSegments((prev) => [...prev, newSegment]);
    setCurrentResponse('');

    const nextIndex = currentQIndex + 1;
    if (nextIndex < content.part1.questions.length) {
      setCurrentQIndex(nextIndex);
      const nextQText = content.part1.questions[nextIndex];
      speakText(nextQText, () => {
        startRecording();
      });
    } else {
      setPhase('PART_2_PREP');
      speakText(
        'Thank you. That is the end of Part 1. Now, we will move on to Part 2. You will have one minute to prepare your notes, then you will speak for two minutes.'
      );
    }
  };

  const handleStartPart2Speaking = () => {
    setPhase('PART_2_SPEAK');
    setCurrentResponse('');
    setInterimTranscript('');

    speakText('Your preparation time is up. Please begin speaking now.', () => {
      startRecording();
    });
  };

  const handleFinishPart2 = async () => {
    if (!content) return;
    const audioUrl = await stopRecording();
    const capturedResponse = getCombinedSpokenTranscript();
    setInterimTranscript('');
    const cueCard = content.part2.cueCard;

    const newSegment: SpokenSegment = {
      part: 'Part 2: Individual Long Turn',
      question: `${cueCard.title} (${cueCard.prompts.join('; ')})`,
      response: capturedResponse,
      audioUrl,
    };

    setSegments((prev) => [...prev, newSegment]);
    setCurrentResponse('');
    setCurrentQIndex(0);
    setPhase('PART_3');

    const p3q1 = content.part3.questions[0];
    speakText(
      `Thank you. We have been discussing ${content.part2.topic.toLowerCase()}, and I would now like to ask you some more general questions related to this in Part 3. ${p3q1}`,
      () => {
        startRecording();
      }
    );
  };

  const handleNextPart3Question = async () => {
    if (!content) return;
    const audioUrl = await stopRecording();
    const spokenText = getCombinedSpokenTranscript();
    setInterimTranscript('');
    const currentQText = content.part3.questions[currentQIndex];

    const newSegment: SpokenSegment = {
      part: 'Part 3: Two-way Discussion',
      question: currentQText,
      response: spokenText,
      audioUrl,
    };

    setSegments((prev) => [...prev, newSegment]);
    setCurrentResponse('');

    const nextIndex = currentQIndex + 1;
    if (nextIndex < content.part3.questions.length) {
      setCurrentQIndex(nextIndex);
      const nextQText = content.part3.questions[nextIndex];
      speakText(nextQText, () => {
        startRecording();
      });
    } else {
      setPhase('COMPLETED');
      speakText(
        'Thank you very much. That is the end of the speaking test. You may now review your responses and receive your instant AI evaluation.'
      );
    }
  };

  const handleGetAIFeedback = async () => {
    try {
      setIsGrading(true);
      const res = await fetch('/api/grade-speaking', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          testId,
          transcripts: segments.map((s) => ({
            part: s.part,
            question: s.question,
            response: s.response,
          })),
        }),
      });

      const data = await res.json();

      if (res.status === 403) {
        setUpgradeMessage(
          data.message ||
            'You have reached your AI grading limit. Upgrade to IELTS Master BD Pro for more daily AI evaluations.'
        );
        setShowUpgradeModal(true);
        return;
      }

      if (!res.ok) {
        throw new Error(data.error || 'Failed to grade speaking test.');
      }

      setEvaluation(data as AISpeakingEvaluation);
      if (data.attemptId) {
        setAttemptId(data.attemptId);
      }
      appToast.success('Evaluation ready', 'Your IELTS Speaking band scorecard is complete.');
    } catch (err: unknown) {
      const message =
        err instanceof Error ? err.message : 'An error occurred while evaluating speaking attempt.';
      appToast.error('Evaluation failed', message);
    } finally {
      setIsGrading(false);
    }
  };

  const handleRequestExit = () => {
    if (phase === 'INTRO' || phase === 'COMPLETED') {
      router.push('/tests');
      return;
    }
    setConfirmExitOpen(true);
  };

  const handleConfirmExit = async () => {
    await stopRecording();
    if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
      window.speechSynthesis.cancel();
    }
    setConfirmExitOpen(false);
    router.push('/tests');
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-background text-foreground flex flex-col items-center justify-center gap-3">
        <Loader2 className="w-6 h-6 animate-spin text-muted-foreground" />
        <p className="text-xs font-mono text-muted-foreground">
          Initializing IELTS Speaking Studio...
        </p>
      </div>
    );
  }

  if (errorMsg || !content) {
    return (
      <div className="min-h-screen bg-background text-foreground flex flex-col items-center justify-center p-6">
        <Card className="max-w-md w-full">
          <CardContent className="p-6 text-center space-y-4">
            <AlertCircle className="w-10 h-10 text-rose-500 mx-auto" />
            <div className="space-y-1.5">
              <h2 className="text-lg font-semibold text-foreground">Failed to Load Exam</h2>
              <p className="text-sm text-muted-foreground">
                {errorMsg || 'Speaking test prompts could not be retrieved.'}
              </p>
            </div>
            <Button type="button" onClick={() => router.push('/tests')}>
              Back to Tests Catalog
            </Button>
          </CardContent>
        </Card>
      </div>
    );
  }

  const stageIndex = getPhaseStageIndex(phase);

  return (
    <div className="min-h-screen bg-background text-foreground flex flex-col">
      <MobileExamWarning moduleName="Speaking" />

      {/* MINIMALIST VERCEL STUDIO HEADER */}
      <header className="sticky top-0 z-30 h-14 border-b border-border bg-background/85 backdrop-blur-md px-3 sm:px-6 flex items-center justify-between gap-3 shrink-0">
        <div className="flex items-center gap-2.5 min-w-0">
          <Button
            type="button"
            variant="ghost"
            size="icon-sm"
            onClick={handleRequestExit}
            title="Exit to Tests Catalog"
            aria-label="Exit to Tests Catalog"
          >
            <ArrowLeft className="w-4 h-4" />
          </Button>
          <span className="hidden sm:inline">
            <BrandLogo variant="compact" />
          </span>
          <span className="hidden sm:block h-4 w-px bg-border" aria-hidden="true" />
          <span className="truncate text-xs sm:text-sm font-medium text-foreground">
            {testTitle}
          </span>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          {isExaminerSpeaking && (
            <Badge variant="info" className="gap-1.5 animate-pulse">
              <Volume2 className="w-3 h-3" />
              <span className="hidden sm:inline">Examiner Speaking</span>
            </Badge>
          )}

          {isMicActive ? (
            <Badge variant="destructive" className="gap-1.5 font-mono uppercase tracking-wider text-[10px]">
              <span className="w-2 h-2 rounded-full bg-rose-500 animate-pulse" />
              <span>REC</span>
            </Badge>
          ) : (
            <Badge variant="outline" className="gap-1.5 font-mono uppercase tracking-wider text-[10px]">
              <MicOff className="w-3 h-3" />
              <span className="hidden xs:inline">MIC IDLE</span>
            </Badge>
          )}

          <ThemeToggle variant="icon" />
        </div>
      </header>

      {/* SPEECH RECOGNITION FALLBACK WARNING */}
      {!isSpeechSupported && (
        <div className="border-b border-amber-500/30 bg-amber-500/5 px-4 py-2.5 text-xs text-muted-foreground">
          <div className="mx-auto flex max-w-4xl items-center gap-2">
            <AlertCircle className="h-4 w-4 shrink-0 text-amber-600 dark:text-amber-400" />
            <span>
              Web Speech Recognition is unavailable in this browser. You can still type answers manually below, or use{' '}
              <strong className="text-foreground">Google Chrome on Desktop</strong> for live transcription.
            </span>
          </div>
        </div>
      )}

      {/* SUBTLE PART PROGRESS BAR DURING INTERVIEW */}
      {stageIndex > 0 && (
        <div className="border-b border-border bg-surface">
          <div className="mx-auto flex max-w-4xl items-center justify-between px-4 py-2 text-[11px] font-mono">
            {[
              { idx: 1, label: 'Part 1 · Interview' },
              { idx: 2, label: 'Part 2 · Cue Card' },
              { idx: 3, label: 'Part 3 · Discussion' },
            ].map((s) => {
              const isCurrent = stageIndex === s.idx;
              const isDone = stageIndex > s.idx;
              return (
                <div
                  key={s.idx}
                  className={`flex items-center gap-1.5 ${
                    isCurrent
                      ? 'font-semibold text-foreground'
                      : isDone
                      ? 'text-emerald-600 dark:text-emerald-400'
                      : 'text-muted-foreground'
                  }`}
                >
                  <span
                    className={`flex h-4 w-4 items-center justify-center rounded-full border text-[10px] ${
                      isCurrent
                        ? 'border-foreground bg-foreground text-background'
                        : isDone
                        ? 'border-emerald-500/40 bg-emerald-500/10 text-emerald-600 dark:text-emerald-400'
                        : 'border-border'
                    }`}
                  >
                    {isDone ? '✓' : s.idx}
                  </span>
                  <span className="hidden sm:inline">{s.label}</span>
                  <span className="sm:hidden">Part {s.idx}</span>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* MAIN STUDIO VIEWPORT */}
      <main className="mx-auto flex w-full max-w-4xl flex-1 flex-col p-4 sm:p-6 md:p-8">
        {/* ================= 1. INTRO PHASE ================= */}
        {phase === 'INTRO' && (
          <div className="mx-auto flex flex-1 max-w-2xl flex-col items-center justify-center space-y-8 py-6 text-center">
            <div className="flex h-16 w-16 items-center justify-center rounded-2xl border border-border bg-surface text-foreground shadow-xs">
              <Mic className="h-7 w-7" />
            </div>

            <div className="space-y-3">
              <Badge variant="outline" className="font-mono uppercase tracking-wider text-[11px]">
                British Council Speaking Format
              </Badge>
              <h1 className="text-3xl sm:text-4xl font-semibold tracking-tight text-foreground">
                IELTS Speaking Studio
              </h1>
              <p className="mx-auto max-w-lg text-sm leading-relaxed text-muted-foreground">
                Realistic 3-part examiner interview with UK voice synthesis, live speech transcription, audio playback, and instant Band 9 rubric evaluation.
              </p>
            </div>

            <div className="grid w-full grid-cols-1 gap-3 text-left sm:grid-cols-3">
              <Card>
                <CardContent className="p-4 space-y-1.5">
                  <span className="font-mono text-[11px] font-semibold uppercase tracking-wider text-foreground">
                    Part 1 · 4–5 min
                  </span>
                  <p className="text-xs text-muted-foreground leading-relaxed">
                    Introduction and interview covering everyday topics.
                  </p>
                </CardContent>
              </Card>
              <Card>
                <CardContent className="p-4 space-y-1.5">
                  <span className="font-mono text-[11px] font-semibold uppercase tracking-wider text-foreground">
                    Part 2 · 3–4 min
                  </span>
                  <p className="text-xs text-muted-foreground leading-relaxed">
                    Cue card talk with 1-minute prep timer and 2-minute long turn.
                  </p>
                </CardContent>
              </Card>
              <Card>
                <CardContent className="p-4 space-y-1.5">
                  <span className="font-mono text-[11px] font-semibold uppercase tracking-wider text-foreground">
                    Part 3 · 4–5 min
                  </span>
                  <p className="text-xs text-muted-foreground leading-relaxed">
                    Two-way analytical discussion expanding Part 2 themes.
                  </p>
                </CardContent>
              </Card>
            </div>

            <div className="w-full max-w-xs space-y-2.5">
              <Button
                type="button"
                size="lg"
                onClick={handleStartExam}
                className="w-full gap-2"
              >
                <span>Start Speaking Exam</span>
                <ArrowRight className="w-4 h-4" />
              </Button>
              <p className="text-[11px] text-muted-foreground">
                Ensure you are in a quiet space with your microphone allowed.
              </p>
            </div>
          </div>
        )}

        {/* ================= 2. PART 1: INTERVIEW ================= */}
        {phase === 'PART_1' && (
          <div className="flex flex-1 flex-col justify-between space-y-6">
            <div className="space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <Badge variant="outline" className="font-mono uppercase tracking-wider text-[11px]">
                  Part 1 · Question {currentQIndex + 1} of {content.part1.questions.length}
                </Badge>
                <span className="text-xs text-muted-foreground">
                  Topic: <span className="font-medium text-foreground">{content.part1.topic}</span>
                </span>
              </div>

              <Card>
                <CardContent className="space-y-4 p-6 sm:p-8">
                  <div className="flex items-start gap-3.5">
                    <div className="mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border border-border bg-surface text-foreground">
                      <Volume2 className="h-4 w-4" />
                    </div>
                    <div className="space-y-1.5">
                      <span className="font-mono text-[11px] font-medium uppercase tracking-wider text-muted-foreground">
                        Examiner Question
                      </span>
                      <h2 className="text-lg sm:text-xl md:text-2xl font-semibold tracking-tight text-foreground leading-snug">
                        &ldquo;{content.part1.questions[currentQIndex]}&rdquo;
                      </h2>
                    </div>
                  </div>

                  <div>
                    <Button
                      type="button"
                      variant="ghost"
                      size="xs"
                      onClick={() => speakText(content.part1.questions[currentQIndex])}
                      className="gap-1.5"
                    >
                      <Volume2 className="h-3.5 w-3.5" />
                      <span>Repeat Question</span>
                    </Button>
                  </div>
                </CardContent>
              </Card>

              <Card className="bg-surface">
                <CardContent className="flex min-h-[168px] flex-col space-y-3 p-5">
                  <div className="flex items-center justify-between border-b border-border pb-2.5 text-xs">
                    <span className="font-mono text-[11px] font-medium uppercase tracking-wider text-muted-foreground">
                      Candidate Live Transcript
                    </span>
                    {isMicActive && (
                      <span className="flex items-center gap-1.5 font-mono text-[11px] font-medium text-emerald-600 dark:text-emerald-400">
                        <span className="h-2 w-2 rounded-full bg-emerald-500 animate-ping" />
                        Listening...
                      </span>
                    )}
                  </div>

                  <div className="flex-1 text-sm sm:text-base leading-relaxed text-foreground">
                    {!isSpeechSupported ? (
                      <textarea
                        rows={4}
                        value={currentResponse}
                        onChange={(e) => setCurrentResponse(e.target.value)}
                        placeholder="Type your spoken response here so the AI Examiner can grade it..."
                        className="w-full rounded-md border border-input bg-background p-3 text-sm text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-1 focus:ring-ring"
                      />
                    ) : currentResponse ? (
                      <span>{currentResponse}</span>
                    ) : (
                      <span className="italic text-muted-foreground">
                        Start speaking your answer—live transcription appears here.
                      </span>
                    )}
                    {interimTranscript && (
                      <span className="italic text-muted-foreground"> {interimTranscript}</span>
                    )}
                  </div>
                </CardContent>
              </Card>
            </div>

            <div className="flex flex-col items-center justify-between gap-3 border-t border-border pt-4 sm:flex-row">
              <span className="text-xs text-muted-foreground">
                Aim for 3–4 full, natural sentences per Part 1 question.
              </span>

              <Button
                type="button"
                onClick={handleNextPart1Question}
                className="w-full sm:w-auto gap-1.5"
              >
                <span>
                  {currentQIndex + 1 < content.part1.questions.length
                    ? 'Next Question'
                    : 'Proceed to Part 2'}
                </span>
                <ChevronRight className="w-4 h-4" />
              </Button>
            </div>
          </div>
        )}

        {/* ================= 3. PART 2 PREP: 60 SECONDS ================= */}
        {phase === 'PART_2_PREP' && (
          <div className="flex flex-1 flex-col justify-between space-y-6">
            <div className="space-y-4">
              <div className="flex items-center justify-between gap-3">
                <Badge variant="warning" className="font-mono uppercase tracking-wider text-[11px]">
                  Part 2 · Preparation Time (1 Minute)
                </Badge>
                <SpeakingCountdownBadge
                  key="part2-prep-timer"
                  durationSeconds={60}
                  variant="amber"
                  onExpire={handleStartPart2Speaking}
                />
              </div>

              <Card>
                <CardContent className="space-y-4 p-6 sm:p-8">
                  <div className="border-b border-border pb-3.5 space-y-1">
                    <span className="font-mono text-[11px] font-medium uppercase tracking-wider text-muted-foreground">
                      Candidate Cue Card
                    </span>
                    <h2 className="text-lg sm:text-xl md:text-2xl font-semibold tracking-tight text-foreground">
                      {content.part2.cueCard.title}
                    </h2>
                  </div>

                  <div className="space-y-2 text-sm">
                    <p className="font-medium text-foreground">You should say:</p>
                    <ul className="list-inside list-disc space-y-1.5 pl-1 text-muted-foreground">
                      {content.part2.cueCard.prompts.map((p, idx) => (
                        <li key={idx}>{p}</li>
                      ))}
                    </ul>
                  </div>
                </CardContent>
              </Card>

              <div className="space-y-2">
                <div className="flex items-center justify-between font-mono text-[11px] text-muted-foreground">
                  <span className="uppercase tracking-wider">Candidate Scratchpad (Rough Notes)</span>
                  <span>Microphone OFF during prep</span>
                </div>
                <textarea
                  value={prepNotes}
                  onChange={(e) => setPrepNotes(e.target.value)}
                  placeholder="Jot keywords and bullet points to structure your 2-minute talk..."
                  className="h-32 w-full resize-none rounded-lg border border-input bg-surface p-4 font-mono text-xs sm:text-sm text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-1 focus:ring-ring"
                />
              </div>
            </div>

            <div className="flex flex-col items-center justify-between gap-3 border-t border-border pt-4 sm:flex-row">
              <span className="text-xs text-muted-foreground">
                Speaking starts automatically when the 60-second prep timer reaches 00:00.
              </span>

              <Button
                type="button"
                onClick={handleStartPart2Speaking}
                className="w-full sm:w-auto gap-1.5"
              >
                <span>I&apos;m Ready · Start Speaking</span>
                <ChevronRight className="w-4 h-4" />
              </Button>
            </div>
          </div>
        )}

        {/* ================= 4. PART 2 SPEAK: 2 MINUTES ================= */}
        {phase === 'PART_2_SPEAK' && (
          <div className="flex flex-1 flex-col justify-between space-y-6">
            <div className="space-y-4">
              <div className="flex items-center justify-between gap-3">
                <Badge variant="success" className="font-mono uppercase tracking-wider text-[11px]">
                  Part 2 · Long Turn Speaking
                </Badge>
                <SpeakingCountdownBadge
                  key="part2-speak-timer"
                  durationSeconds={120}
                  variant="emerald"
                  onExpire={() => {
                    void handleFinishPart2();
                  }}
                />
              </div>

              <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                <Card>
                  <CardContent className="space-y-2.5 p-5">
                    <span className="block font-mono text-[10px] font-medium uppercase tracking-wider text-muted-foreground">
                      Cue Card Reference
                    </span>
                    <h3 className="text-sm font-semibold text-foreground">
                      {content.part2.cueCard.title}
                    </h3>
                    <ul className="list-inside list-disc space-y-1 pl-1 text-xs text-muted-foreground">
                      {content.part2.cueCard.prompts.map((p, idx) => (
                        <li key={idx}>{p}</li>
                      ))}
                    </ul>
                  </CardContent>
                </Card>

                <Card>
                  <CardContent className="space-y-2.5 p-5">
                    <span className="block font-mono text-[10px] font-medium uppercase tracking-wider text-muted-foreground">
                      Your Prepared Notes
                    </span>
                    <div className="max-h-32 overflow-y-auto overscroll-contain whitespace-pre-wrap font-mono text-xs text-foreground">
                      {prepNotes ? (
                        prepNotes
                      ) : (
                        <span className="italic text-muted-foreground">No notes entered.</span>
                      )}
                    </div>
                  </CardContent>
                </Card>
              </div>

              <Card className="bg-surface">
                <CardContent className="flex min-h-[168px] flex-col space-y-3 p-5">
                  <div className="flex items-center justify-between border-b border-border pb-2.5 text-xs">
                    <span className="font-mono text-[11px] font-medium uppercase tracking-wider text-muted-foreground">
                      Candidate Live Transcript
                    </span>
                    {isMicActive && (
                      <span className="flex items-center gap-1.5 font-mono text-[11px] font-medium text-rose-600 dark:text-rose-400">
                        <span className="h-2 w-2 rounded-full bg-rose-500 animate-pulse" />
                        Recording Spoken Turn...
                      </span>
                    )}
                  </div>

                  <div className="flex-1 text-sm sm:text-base leading-relaxed text-foreground">
                    {!isSpeechSupported ? (
                      <textarea
                        rows={4}
                        value={currentResponse}
                        onChange={(e) => setCurrentResponse(e.target.value)}
                        placeholder="Type your Part 2 response here..."
                        className="w-full rounded-md border border-input bg-background p-3 text-sm text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-1 focus:ring-ring"
                      />
                    ) : currentResponse ? (
                      <span>{currentResponse}</span>
                    ) : (
                      <span className="italic text-muted-foreground">
                        Speak clearly into your microphone—your 2-minute long turn is recording.
                      </span>
                    )}
                    {interimTranscript && (
                      <span className="italic text-muted-foreground"> {interimTranscript}</span>
                    )}
                  </div>
                </CardContent>
              </Card>
            </div>

            <div className="flex flex-col items-center justify-between gap-3 border-t border-border pt-4 sm:flex-row">
              <span className="text-xs text-muted-foreground">
                Recording stops automatically at 0:00, or advance early below.
              </span>

              <Button
                type="button"
                variant="outline"
                onClick={handleFinishPart2}
                className="w-full sm:w-auto gap-1.5"
              >
                <span>Done Speaking (Advance to Part 3)</span>
                <ChevronRight className="w-4 h-4" />
              </Button>
            </div>
          </div>
        )}

        {/* ================= 5. PART 3: DISCUSSION ================= */}
        {phase === 'PART_3' && (
          <div className="flex flex-1 flex-col justify-between space-y-6">
            <div className="space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <Badge variant="outline" className="font-mono uppercase tracking-wider text-[11px]">
                  Part 3 · Question {currentQIndex + 1} of {content.part3.questions.length}
                </Badge>
                <span className="text-xs text-muted-foreground">
                  Topic: <span className="font-medium text-foreground">{content.part3.topic}</span>
                </span>
              </div>

              <Card>
                <CardContent className="space-y-4 p-6 sm:p-8">
                  <div className="flex items-start gap-3.5">
                    <div className="mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border border-border bg-surface text-foreground">
                      <Volume2 className="h-4 w-4" />
                    </div>
                    <div className="space-y-1.5">
                      <span className="font-mono text-[11px] font-medium uppercase tracking-wider text-muted-foreground">
                        Examiner Discussion Prompt
                      </span>
                      <h2 className="text-lg sm:text-xl md:text-2xl font-semibold tracking-tight text-foreground leading-snug">
                        &ldquo;{content.part3.questions[currentQIndex]}&rdquo;
                      </h2>
                    </div>
                  </div>

                  <div>
                    <Button
                      type="button"
                      variant="ghost"
                      size="xs"
                      onClick={() => speakText(content.part3.questions[currentQIndex])}
                      className="gap-1.5"
                    >
                      <Volume2 className="h-3.5 w-3.5" />
                      <span>Repeat Question</span>
                    </Button>
                  </div>
                </CardContent>
              </Card>

              <Card className="bg-surface">
                <CardContent className="flex min-h-[168px] flex-col space-y-3 p-5">
                  <div className="flex items-center justify-between border-b border-border pb-2.5 text-xs">
                    <span className="font-mono text-[11px] font-medium uppercase tracking-wider text-muted-foreground">
                      Candidate Live Transcript
                    </span>
                    {isMicActive && (
                      <span className="flex items-center gap-1.5 font-mono text-[11px] font-medium text-emerald-600 dark:text-emerald-400">
                        <span className="h-2 w-2 rounded-full bg-emerald-500 animate-ping" />
                        Listening...
                      </span>
                    )}
                  </div>

                  <div className="flex-1 text-sm sm:text-base leading-relaxed text-foreground">
                    {!isSpeechSupported ? (
                      <textarea
                        rows={4}
                        value={currentResponse}
                        onChange={(e) => setCurrentResponse(e.target.value)}
                        placeholder="Type your Part 3 response here..."
                        className="w-full rounded-md border border-input bg-background p-3 text-sm text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-1 focus:ring-ring"
                      />
                    ) : currentResponse ? (
                      <span>{currentResponse}</span>
                    ) : (
                      <span className="italic text-muted-foreground">
                        Start speaking your analytical answer...
                      </span>
                    )}
                    {interimTranscript && (
                      <span className="italic text-muted-foreground"> {interimTranscript}</span>
                    )}
                  </div>
                </CardContent>
              </Card>
            </div>

            <div className="flex flex-col items-center justify-between gap-3 border-t border-border pt-4 sm:flex-row">
              <span className="text-xs text-muted-foreground">
                Provide reasoned arguments and real-world examples.
              </span>

              <Button
                type="button"
                onClick={handleNextPart3Question}
                className="w-full sm:w-auto gap-1.5"
              >
                <span>
                  {currentQIndex + 1 < content.part3.questions.length
                    ? 'Next Question'
                    : 'Complete Speaking Exam'}
                </span>
                <ChevronRight className="w-4 h-4" />
              </Button>
            </div>
          </div>
        )}

        {/* ================= 6. COMPLETED & AI REPORT CARD ================= */}
        {phase === 'COMPLETED' && (
          <div className="flex-1 space-y-6 pb-12">
            {!evaluation ? (
              <div className="space-y-6">
                <Card>
                  <CardContent className="flex flex-col items-center justify-between gap-6 p-6 sm:flex-row sm:p-8">
                    <div className="space-y-2 text-center sm:text-left">
                      <Badge variant="success" className="gap-1.5 font-mono uppercase tracking-wider text-[11px]">
                        <CheckCircle2 className="h-3 w-3" />
                        Interview Completed
                      </Badge>
                      <h1 className="text-2xl sm:text-3xl font-semibold tracking-tight text-foreground">
                        Full Speaking Transcript Summary
                      </h1>
                      <p className="max-w-xl text-xs sm:text-sm text-muted-foreground">
                        Review your transcribed turns and play back recordings below before submitting for AI examiner grading.
                      </p>
                    </div>

                    <Button
                      type="button"
                      size="lg"
                      loading={isGrading}
                      disabled={isGrading}
                      onClick={handleGetAIFeedback}
                      className="w-full sm:w-auto shrink-0 gap-2"
                    >
                      {!isGrading && <Sparkles className="h-4 w-4" />}
                      <span>
                        {isGrading ? 'Evaluating Band Score...' : 'Get Instant AI Feedback'}
                      </span>
                    </Button>
                  </CardContent>
                </Card>

                <div className="space-y-4">
                  {segments.map((seg, idx) => (
                    <Card key={idx}>
                      <CardContent className="space-y-3 p-5">
                        <div className="flex items-center justify-between text-xs text-muted-foreground">
                          <Badge variant="outline" className="font-mono text-[10px] uppercase">
                            {seg.part}
                          </Badge>
                          <span className="font-mono tabular-nums">Turn #{idx + 1}</span>
                        </div>

                        <div className="text-sm font-medium text-foreground">Q: {seg.question}</div>

                        <div className="rounded-lg border border-border bg-surface p-3.5 text-xs sm:text-sm leading-relaxed text-foreground">
                          {seg.response || (
                            <span className="italic text-muted-foreground">
                              (No response transcribed)
                            </span>
                          )}
                        </div>

                        {seg.audioUrl && (
                          <div className="pt-1">
                            <audio controls src={seg.audioUrl} className="h-9 w-full rounded-md" />
                          </div>
                        )}
                      </CardContent>
                    </Card>
                  ))}
                </div>
              </div>
            ) : (
              <div className="space-y-6">
                <Card>
                  <CardContent className="flex flex-col items-center justify-between gap-6 p-6 sm:p-8 md:flex-row">
                    <div className="space-y-2 text-center md:text-left">
                      <Badge variant="outline" className="gap-1.5 font-mono uppercase tracking-wider text-[11px]">
                        <Award className="h-3 w-3" />
                        IELTS Speaking Band Evaluation
                      </Badge>
                      <h1 className="text-2xl sm:text-3xl font-semibold tracking-tight text-foreground">
                        Examiner Speaking Scorecard
                      </h1>
                      <p className="text-xs sm:text-sm text-muted-foreground">
                        Words Spoken:{' '}
                        <strong className="font-mono tabular-nums text-foreground">
                          {evaluation.wordCount}
                        </strong>{' '}
                        &bull; Filler Words Detected:{' '}
                        <strong className="font-mono tabular-nums text-amber-600 dark:text-amber-400">
                          {evaluation.fillerWordsDetected?.length || 0}
                        </strong>
                      </p>
                    </div>

                    <div className="flex flex-col items-center">
                      <div
                        className={`flex h-24 w-24 sm:h-28 sm:w-28 flex-col items-center justify-center rounded-2xl border ${
                          evaluation.overallBand >= 7.0
                            ? 'border-emerald-500/40 bg-emerald-500/10 text-emerald-700 dark:text-emerald-300'
                            : evaluation.overallBand >= 6.0
                            ? 'border-amber-500/40 bg-amber-500/10 text-amber-700 dark:text-amber-300'
                            : 'border-rose-500/40 bg-rose-500/10 text-rose-700 dark:text-rose-300'
                        }`}
                      >
                        <span className="font-mono text-[10px] font-semibold uppercase tracking-wider opacity-80">
                          Band
                        </span>
                        <span className="font-mono tabular-nums text-3xl sm:text-4xl font-semibold tracking-tight">
                          {evaluation.overallBand.toFixed(1)}
                        </span>
                      </div>
                      <span className="mt-1.5 font-mono text-[11px] text-muted-foreground">
                        Overall Band
                      </span>
                    </div>
                  </CardContent>
                </Card>

                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
                  {(
                    [
                      { label: 'Fluency & Coherence', metric: evaluation.fluencyCoherence },
                      { label: 'Lexical Resource', metric: evaluation.lexicalResource },
                      { label: 'Grammatical Range', metric: evaluation.grammaticalRange },
                      { label: 'Pronunciation', metric: evaluation.pronunciation },
                    ] as const
                  ).map((item) => (
                    <Card key={item.label}>
                      <CardContent className="space-y-2 p-5">
                        <div className="flex items-center justify-between gap-2">
                          <span className="font-mono text-[10px] font-semibold uppercase tracking-wider text-muted-foreground">
                            {item.label}
                          </span>
                          <span className="font-mono tabular-nums text-lg font-semibold text-foreground">
                            {item.metric?.band?.toFixed(1) || 'N/A'}
                          </span>
                        </div>
                        <p className="text-xs leading-relaxed text-muted-foreground">
                          {item.metric?.feedback}
                        </p>
                      </CardContent>
                    </Card>
                  ))}
                </div>

                {evaluation.fillerWordsDetected && evaluation.fillerWordsDetected.length > 0 && (
                  <Card>
                    <CardContent className="space-y-3 p-5">
                      <h3 className="flex items-center gap-2 font-mono text-xs font-semibold uppercase tracking-wider text-amber-600 dark:text-amber-400">
                        <AlertCircle className="h-4 w-4" />
                        <span>Filler Words Detected · Practice Pausing Silently</span>
                      </h3>
                      <div className="flex flex-wrap gap-2">
                        {evaluation.fillerWordsDetected.map((w, idx) => (
                          <Badge key={idx} variant="warning" className="font-mono">
                            &ldquo;{w}&rdquo;
                          </Badge>
                        ))}
                      </div>
                    </CardContent>
                  </Card>
                )}

                {evaluation.modelAnswerExcerpt && (
                  <Card>
                    <CardHeader className="border-b border-border pb-4">
                      <CardTitle className="flex items-center gap-2 text-base">
                        <BookOpen className="h-4 w-4 text-foreground" />
                        <span>Band 8.5+ Spoken Model Excerpt</span>
                      </CardTitle>
                    </CardHeader>
                    <CardContent className="p-5">
                      <div className="whitespace-pre-wrap rounded-lg border border-border bg-surface p-4 text-sm leading-relaxed text-foreground">
                        {evaluation.modelAnswerExcerpt}
                      </div>
                    </CardContent>
                  </Card>
                )}

                {evaluation.actionableNextSteps && evaluation.actionableNextSteps.length > 0 && (
                  <Card>
                    <CardHeader className="border-b border-border pb-4">
                      <CardTitle className="flex items-center gap-2 text-base">
                        <CheckCircle2 className="h-4 w-4 text-emerald-600 dark:text-emerald-400" />
                        <span>Actionable Next Steps</span>
                      </CardTitle>
                      <CardDescription>
                        Focused habits to lift your next Speaking interview band.
                      </CardDescription>
                    </CardHeader>
                    <CardContent className="space-y-2.5 p-5">
                      {evaluation.actionableNextSteps.map((step, idx) => (
                        <div
                          key={idx}
                          className="flex items-start gap-3 rounded-lg border border-border bg-surface p-3 text-xs sm:text-sm text-foreground"
                        >
                          <span className="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full border border-border bg-card font-mono tabular-nums text-[11px] font-semibold text-foreground">
                            {idx + 1}
                          </span>
                          <span className="leading-relaxed text-muted-foreground">{step}</span>
                        </div>
                      ))}
                    </CardContent>
                  </Card>
                )}

                <div className="flex flex-wrap items-center justify-between gap-3 border-t border-border pt-4">
                  <Button
                    type="button"
                    variant="outline"
                    onClick={() => {
                      revokeAllBlobUrls();
                      setEvaluation(null);
                      setAttemptId(null);
                      setPrepNotes('');
                      setSegments([]);
                      setCurrentQIndex(0);
                      setCurrentResponse('');
                      setInterimTranscript('');
                      setPhase('INTRO');
                    }}
                  >
                    Practice Another Topic
                  </Button>

                  <div className="flex flex-wrap items-center gap-2.5">
                    {attemptId && (
                      <Button
                        type="button"
                        variant="outline"
                        className="gap-1.5"
                        onClick={() => router.push(`/exam/${testId}/results/${attemptId}`)}
                      >
                        <span>View Official Report</span>
                        <ExternalLink className="h-3.5 w-3.5" />
                      </Button>
                    )}

                    <Button type="button" onClick={() => router.push('/dashboard')}>
                      Return to Dashboard
                    </Button>
                  </div>
                </div>
              </div>
            )}
          </div>
        )}
      </main>

      {/* EXIT CONFIRMATION DIALOG */}
      <ConfirmDialog
        open={confirmExitOpen}
        onOpenChange={setConfirmExitOpen}
        title="Leave Speaking Interview?"
        description="Your current speaking interview is still in progress. Leaving now will discard your unsubmitted voice segments."
        confirmLabel="Leave Studio"
        cancelLabel="Stay in Interview"
        variant="destructive"
        onConfirm={handleConfirmExit}
      />

      {/* UPGRADE MODAL (403 RATE LIMIT) */}
      {showUpgradeModal && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="speaking-upgrade-title"
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4 backdrop-blur-xs"
        >
          <div className="w-full max-w-md space-y-5 rounded-xl border border-border bg-card p-6 text-card-foreground shadow-lg">
            <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-xl border border-amber-500/30 bg-amber-500/10 text-amber-600 dark:text-amber-400">
              <Lock className="h-5 w-5" />
            </div>

            <div className="space-y-1.5 text-center">
              <h3
                id="speaking-upgrade-title"
                className="text-lg font-semibold tracking-tight text-foreground"
              >
                AI Grading Limit Reached
              </h3>
              <p className="text-xs sm:text-sm leading-relaxed text-muted-foreground">
                {upgradeMessage}
              </p>
            </div>

            <div className="space-y-2 rounded-lg border border-border bg-surface p-4 text-xs text-muted-foreground">
              <span className="block font-mono text-[10px] font-semibold uppercase tracking-wider text-foreground">
                Included with Pro
              </span>
              <ul className="list-inside list-disc space-y-1">
                <li>Higher daily AI Speaking &amp; Writing evaluations</li>
                <li>Detailed fluency &amp; pronunciation rubric feedback</li>
                <li>Direct bKash &amp; Nagad checkout</li>
                <li>All Inspera mock tests &amp; Cambridge Graders</li>
              </ul>
            </div>

            <div className="flex items-center gap-2.5 pt-1">
              <Button
                type="button"
                variant="outline"
                className="w-1/2"
                onClick={() => setShowUpgradeModal(false)}
              >
                Close
              </Button>
              <Button
                type="button"
                className="w-1/2 gap-1.5"
                onClick={() => router.push('/pricing')}
              >
                <span>Upgrade to Pro</span>
                <ArrowRight className="h-3.5 w-3.5" />
              </Button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default function SpeakingExamPage() {
  return (
    <React.Suspense
      fallback={
        <div className="flex min-h-screen items-center justify-center bg-background text-foreground">
          <Loader2 className="h-6 w-6 animate-spin text-muted-foreground" />
        </div>
      }
    >
      <SpeakingExamContent />
    </React.Suspense>
  );
}
