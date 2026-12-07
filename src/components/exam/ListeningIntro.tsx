'use client';

import React, { useState } from 'react';
import { Headphones, Volume2, Loader2, CheckCircle2, AlertCircle, Play } from 'lucide-react';
import type { InsperaThemeTokens } from '@/components/exam/inspera-theme';

const SOUND_CHECK_TEXT =
  'This is a sound check for the IELTS Listening test. You should be able to hear this clearly. If not, adjust the volume now.';

/**
 * Plays a short tone, then a spoken sentence with the browser's speech voice,
 * so the student can check headphones and volume without hearing the test.
 */
function playSoundCheck(volume: number, onDone: () => void) {
  let finished = false;
  const done = () => {
    if (!finished) {
      finished = true;
      onDone();
    }
  };

  try {
    const AudioCtx =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
    if (AudioCtx) {
      const ctx = new AudioCtx();
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.frequency.value = 660;
      gain.gain.setValueAtTime(0.0001, ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(Math.max(0.0002, 0.25 * volume), ctx.currentTime + 0.05);
      gain.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + 0.7);
      osc.connect(gain).connect(ctx.destination);
      osc.start();
      osc.stop(ctx.currentTime + 0.75);
      osc.onended = () => void ctx.close();
    }
  } catch {
    /* no Web Audio: the spoken check below still runs */
  }

  if ('speechSynthesis' in window) {
    const utterance = new SpeechSynthesisUtterance(SOUND_CHECK_TEXT);
    utterance.lang = 'en-GB';
    utterance.volume = volume;
    utterance.onend = done;
    utterance.onerror = done;
    window.speechSynthesis.cancel();
    setTimeout(() => window.speechSynthesis.speak(utterance), 800);
    // Some browsers never fire onend; don't leave the button stuck.
    setTimeout(done, 12000);
  } else {
    setTimeout(done, 900);
  }
}

export function ListeningIntro({
  theme,
  testTitle,
  partCount,
  questionCount,
  duration,
  hasAudio,
  audioReady,
  audioError,
  bufferProgress,
  volume,
  onVolumeChange,
  onStart,
  onBack,
}: {
  theme: InsperaThemeTokens;
  testTitle: string;
  partCount: number;
  questionCount: number;
  duration: number;
  hasAudio: boolean;
  audioReady: boolean;
  audioError: string | null;
  /** 0–1 while the recording downloads, null when the size is unknown. */
  bufferProgress: number | null;
  volume: number;
  onVolumeChange: (volume: number) => void;
  onStart: () => void;
  onBack: () => void;
}) {
  const [checking, setChecking] = useState(false);
  const [checkedOnce, setCheckedOnce] = useState(false);
  const minutes = duration > 0 ? Math.round(duration / 60) : null;

  let audioStatus: React.ReactNode;
  if (!hasAudio) {
    audioStatus = (
      <span className="inline-flex items-center gap-1.5 text-rose-600">
        <AlertCircle className="w-4 h-4" /> The recording for this test isn&apos;t available yet.
      </span>
    );
  } else if (audioError) {
    audioStatus = (
      <span className="inline-flex items-center gap-1.5 text-rose-600">
        <AlertCircle className="w-4 h-4" /> {audioError}
      </span>
    );
  } else if (audioReady) {
    audioStatus = (
      <span className="inline-flex items-center gap-1.5 text-emerald-700 dark:text-emerald-400">
        <CheckCircle2 className="w-4 h-4" /> Recording loaded
      </span>
    );
  } else {
    audioStatus = (
      <span className={`inline-flex items-center gap-1.5 ${theme.mutedText}`}>
        <Loader2 className="w-4 h-4 animate-spin" />
        Loading the recording
        {bufferProgress !== null ? ` (${Math.round(bufferProgress * 100)}%)` : '…'}
      </span>
    );
  }

  return (
    <main className="flex-1 overflow-y-auto overscroll-y-contain p-4 sm:p-8">
      <div className={`max-w-2xl mx-auto p-5 sm:p-7 rounded-[6px] space-y-6 ${theme.modal}`}>
        <div>
          <p className={`text-[11px] font-bold uppercase tracking-wider ${theme.accentText}`}>IELTS Listening</p>
          <h1 className="text-xl font-bold mt-1">{testTitle}</h1>
        </div>

        <section className="space-y-3">
          <h2 className="font-bold flex items-center gap-2">
            <Headphones className="w-4 h-4" /> Test your sound
          </h2>
          <p className={`text-sm ${theme.mutedText}`}>
            Put on your headphones and select <strong>Play sound</strong>. Adjust the volume until you
            can hear clearly. You can still change the volume during the test.
          </p>
          <div className="flex flex-wrap items-center gap-3">
            <button
              type="button"
              disabled={checking}
              onClick={() => {
                setChecking(true);
                playSoundCheck(volume, () => {
                  setChecking(false);
                  setCheckedOnce(true);
                });
              }}
              className={`h-9 px-4 rounded-[4px] inline-flex items-center gap-2 text-sm font-semibold cursor-pointer disabled:opacity-60 disabled:cursor-wait ${theme.secondaryButton}`}
            >
              {checking ? <Loader2 className="w-4 h-4 animate-spin" /> : <Volume2 className="w-4 h-4" />}
              {checking ? 'Playing…' : 'Play sound'}
            </button>
            <label className="flex items-center gap-2 text-sm">
              <span className={theme.mutedText}>Volume</span>
              <input
                type="range"
                min="0"
                max="1"
                step="0.05"
                value={volume}
                onChange={(e) => onVolumeChange(parseFloat(e.target.value))}
                className="w-32 h-1.5 cursor-pointer accent-[#0052cc]"
              />
            </label>
            {checkedOnce && <span className={`text-xs ${theme.mutedText}`}>Didn&apos;t hear it? Check your headphones and try again.</span>}
          </div>
        </section>

        <section className="space-y-2">
          <h2 className="font-bold">Before you start</h2>
          <ul className={`list-disc pl-5 space-y-1 text-sm ${theme.mutedText}`}>
            <li>
              There are {partCount} parts and {questionCount} questions
              {minutes ? `. The recording lasts about ${minutes} minutes` : ''}.
            </li>
            <li>
              <strong>The recording plays once.</strong> It starts as soon as you select Start test, and
              you can&apos;t pause, stop or replay it.
            </li>
            <li>You&apos;ll have time to read the questions before each part, and you can answer as you listen.</li>
            <li>When the recording ends, you&apos;ll have 2 minutes to check your answers.</li>
          </ul>
        </section>

        <div className={`flex flex-col sm:flex-row sm:items-center justify-between gap-3 pt-4 border-t ${theme.border}`}>
          <div className="text-sm">{audioStatus}</div>
          <div className="flex gap-2">
            <button
              type="button"
              onClick={onBack}
              className={`h-10 px-4 rounded-[4px] text-sm font-semibold cursor-pointer ${theme.secondaryButton}`}
            >
              Back
            </button>
            <button
              type="button"
              onClick={onStart}
              disabled={!hasAudio || !audioReady || duration <= 0}
              className={`h-10 px-5 rounded-[4px] inline-flex items-center gap-2 text-sm font-semibold cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed ${theme.accentButton}`}
            >
              <Play className="w-4 h-4" /> Start test
            </button>
          </div>
        </div>
      </div>
    </main>
  );
}
