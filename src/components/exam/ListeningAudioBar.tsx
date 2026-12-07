'use client';

import React, { useEffect, useState } from 'react';
import { Volume2, VolumeX, Lock, Play, Radio, Clock } from 'lucide-react';
import type { InsperaThemeTokens } from '@/components/exam/inspera-theme';

function formatAudioTime(sec: number) {
  const safe = Number.isFinite(sec) ? Math.max(0, sec) : 0;
  const mins = Math.floor(safe / 60);
  const secs = Math.floor(safe % 60);
  return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
}

/**
 * Status strip for the Listening recording. There is no play, pause or seek
 * control: the recording plays once, as in the real test. Only the volume can
 * be changed.
 */
export const ListeningAudioBar = React.memo(function ListeningAudioBar({
  audioRef,
  duration,
  theme,
  volume,
  onVolumeChange,
  playingPartLabel,
  status,
  onResume,
  resumeDisabled,
}: {
  audioRef: React.RefObject<HTMLAudioElement | null>;
  duration: number;
  theme: InsperaThemeTokens;
  volume: number;
  onVolumeChange: (volume: number) => void;
  playingPartLabel: string | null;
  /** playing, stopped (needs a click to continue), or finished (checking time). */
  status: 'playing' | 'stopped' | 'finished';
  onResume: () => void;
  resumeDisabled: boolean;
}) {
  const [currentTime, setCurrentTime] = useState(0);

  // Track playback here so the rest of the page doesn't re-render every tick.
  useEffect(() => {
    const audio = audioRef.current;
    if (!audio) return;
    const update = () => setCurrentTime(audio.currentTime);
    audio.addEventListener('timeupdate', update);
    return () => audio.removeEventListener('timeupdate', update);
  }, [audioRef]);

  const shownTime = status === 'finished' ? duration : currentTime;
  const progressPercent = duration > 0 ? Math.min(100, (shownTime / duration) * 100) : 0;

  return (
    <div className={`px-3 sm:px-5 py-2 flex flex-wrap items-center justify-between gap-3 shrink-0 ${theme.audioBar}`}>
      <div className="flex items-center gap-3 min-w-0 flex-1 max-w-2xl">
        {status === 'stopped' ? (
          <button
            type="button"
            onClick={onResume}
            disabled={resumeDisabled}
            className={`h-8 px-3 rounded-[4px] inline-flex items-center gap-1.5 text-xs font-semibold shrink-0 cursor-pointer disabled:opacity-50 disabled:cursor-wait ${theme.accentButton}`}
          >
            <Play className="w-3.5 h-3.5" />
            Continue recording
          </button>
        ) : status === 'finished' ? (
          <span className="inline-flex items-center gap-1.5 text-xs font-semibold shrink-0">
            <Clock className="w-3.5 h-3.5 text-amber-600" />
            Recording finished
          </span>
        ) : (
          <span className="inline-flex items-center gap-1.5 text-xs font-semibold shrink-0" aria-live="polite">
            <Radio className="w-3.5 h-3.5 text-rose-600 animate-pulse" />
            {playingPartLabel ? `Now playing: ${playingPartLabel}` : 'Playing'}
          </span>
        )}

        <div className="font-mono tabular-nums text-xs shrink-0">
          <span className="font-semibold">{formatAudioTime(shownTime)}</span>
          <span className={`mx-1 ${theme.mutedText}`}>/</span>
          <span className={theme.mutedText}>{formatAudioTime(duration)}</span>
        </div>

        <div
          aria-hidden="true"
          className={`hidden sm:block flex-1 h-1.5 rounded-full overflow-hidden border ${theme.border} bg-black/10`}
        >
          <div className="h-full bg-[#0052cc] transition-[width] duration-200" style={{ width: `${progressPercent}%` }} />
        </div>
      </div>

      <div className={`hidden md:inline-flex items-center gap-1.5 text-[11px] px-2.5 py-1 rounded-[4px] font-medium ${theme.cardMuted}`}>
        <Lock className="w-3 h-3 text-amber-600" />
        <span>Plays once · no pause</span>
      </div>

      <div className="flex items-center gap-2 shrink-0">
        <button
          type="button"
          onClick={() => onVolumeChange(volume === 0 ? 1 : 0)}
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
          onChange={(e) => onVolumeChange(parseFloat(e.target.value))}
          aria-label="Volume"
          className="w-16 sm:w-24 h-1.5 rounded-lg cursor-pointer accent-[#0052cc]"
        />
      </div>
    </div>
  );
});
