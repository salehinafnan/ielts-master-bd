'use client';

import React, { useState } from 'react';
import { TOP_10_LETHAL_SPELLINGS } from '@/lib/lethal-spellings';
import { Badge } from '@/components/ui/badge';
import { cn } from 'cn';
import { CheckCircle2, XCircle, Volume2 } from 'lucide-react';

export default function L3AudioSyncAndSpellingLab() {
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
