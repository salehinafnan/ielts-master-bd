'use client';

import React, { useState } from 'react';
import { cn } from 'cn';

export default function Bg1ArticleAndPrepositionLab() {
  const [selectedFixes, setSelectedFixes] = useState<Record<number, string>>({});

  const slots = [
    {
      id: 1,
      before: '',
      options: ['The pollution', 'Pollution', 'A pollution'],
      correct: 'Pollution',
      after: ' is ',
    },
    {
      id: 2,
      before: '',
      options: ['major challenge', 'a major challenge', 'the major challenge'],
      correct: 'a major challenge',
      after: ' in ',
    },
    {
      id: 3,
      before: '',
      options: ['the developing cities.', 'developing cities.', 'a developing cities.'],
      correct: 'developing cities.',
      after: ' When ',
    },
    {
      id: 4,
      before: '',
      options: [
        'citizen uses private vehicle,',
        'a citizen uses a private vehicle,',
        'the citizen uses vehicle,',
      ],
      correct: 'a citizen uses a private vehicle,',
      after: ' carbon emissions increase ',
    },
    {
      id: 5,
      before: '',
      options: ['with 20%.', 'by 20%.', 'on 20%.'],
      correct: 'by 20%.',
      after: '',
    },
  ];

  return (
    <div className="rounded-xl border border-border bg-surface p-4 sm:p-6 space-y-4">
      <div>
        <h4 className="text-sm font-semibold text-foreground">
          Interactive Bangla-to-English Article &amp; Preposition Diagnostic
        </h4>
        <p className="text-xs text-muted-foreground mt-1">
          Select the grammatically accurate English phrase for each numbered slot below:
        </p>
      </div>

      <div className="space-y-3">
        {slots.map((slot) => {
          const chosen = selectedFixes[slot.id];
          const isRight = chosen === slot.correct;
          return (
            <div
              key={slot.id}
              className="p-3 rounded-lg border border-border bg-background flex flex-col sm:flex-row sm:items-center justify-between gap-2.5 text-xs"
            >
              <div className="flex flex-wrap items-center gap-1.5">
                <span className="font-mono font-medium text-muted-foreground mr-1">
                  #{slot.id}
                </span>
                {slot.options.map((opt) => (
                  <button
                    key={opt}
                    type="button"
                    onClick={() => setSelectedFixes((p) => ({ ...p, [slot.id]: opt }))}
                    className={cn(
                      'px-2.5 py-1 rounded-md font-medium border transition-colors cursor-pointer',
                      chosen === opt
                        ? isRight
                          ? 'bg-emerald-600 text-white border-emerald-600'
                          : 'bg-rose-600 text-white border-rose-600'
                        : 'bg-surface text-muted-foreground border-border hover:text-foreground'
                    )}
                  >
                    {opt}
                  </button>
                ))}
              </div>
              {chosen && (
                <span
                  className={cn(
                    'font-medium shrink-0',
                    isRight
                      ? 'text-emerald-600 dark:text-emerald-400'
                      : 'text-rose-600 dark:text-rose-400'
                  )}
                >
                  {isRight ? '✓ Band 9 Grammar' : `✗ Use: "${slot.correct}"`}
                </span>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}
