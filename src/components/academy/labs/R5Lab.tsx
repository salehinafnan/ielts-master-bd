'use client';

import React, { useState } from 'react';
import { Button } from '@/components/ui/button';
import { cn } from 'cn';
import { Eye } from 'lucide-react';

/** Shown only when the student turns on evidence links, so answers never leak. */
function EvidenceTag({ label }: { label: string }) {
  return (
    <span className="mr-1 font-mono text-[10px] font-semibold uppercase tracking-wider">
      [{label}]
    </span>
  );
}

export default function R5TfngSplitScreenLab() {
  const [revealEvidence, setRevealEvidence] = useState(false);
  const [answers, setAnswers] = useState<Record<number, string>>({});

  const questions = [
    {
      num: 1,
      stem: 'Early commercial flights using turbo-propeller engines were unable to travel across whole continents without landing.',
      correct: 'FALSE',
      evidenceQuote: 'permitted non-stop travel across continental distances',
      reason:
        'Direct contradiction: "non-stop travel" directly contradicts "unable to travel... without landing".',
    },
    {
      num: 2,
      stem: 'The Boeing 747 was cheaper to manufacture than earlier commercial aircraft.',
      correct: 'NOT GIVEN',
      evidenceQuote: 'economies of scale reduced airfares sufficiently',
      reason:
        'The text mentions lower ticket airfares, NOT factory manufacturing costs.',
    },
    {
      num: 3,
      stem: 'Before 1970, international holiday travel was unaffordable for average-income households.',
      correct: 'TRUE',
      evidenceQuote: 'exclusive luxury of high-net-worth individuals... until 1970',
      reason:
        '100% semantic alignment: exclusive to high-net-worth individuals until 1970 = unaffordable for average households before 1970.',
    },
  ];

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between gap-2">
        <span className="font-mono text-[11px] uppercase tracking-wider text-muted-foreground">
          Split-Screen Reading Verification Lab
        </span>
        <Button
          type="button"
          size="sm"
          variant={revealEvidence ? 'default' : 'outline'}
          onClick={() => setRevealEvidence((p) => !p)}
        >
          <Eye className="w-3.5 h-3.5" />
          <span>{revealEvidence ? 'Evidence Links Active' : 'Reveal Evidence Links'}</span>
        </Button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        <div className="p-4 sm:p-5 rounded-xl border border-border bg-surface space-y-3 text-xs sm:text-sm leading-relaxed text-muted-foreground">
          <div className="font-mono text-[11px] uppercase tracking-wider text-foreground">
            Passage Excerpt: Commercial Aviation
          </div>
          <p>
            The development of commercial aviation in the mid-twentieth century dramatically reshaped international tourism. Initial operations relied on turbo-propeller airliners, which, although significantly slower than modern aircraft,{' '}
            <span
              className={
                revealEvidence
                  ? 'bg-rose-500/15 text-rose-700 dark:text-rose-300 px-1 rounded font-medium border-b border-rose-500'
                  : ''
              }
            >
              {revealEvidence && <EvidenceTag label="Q1 evidence" />}
              permitted non-stop travel across continental distances
            </span>
            . Early market penetration was severely constrained by exorbitant operating costs, meaning that{' '}
            <span
              className={
                revealEvidence
                  ? 'bg-emerald-500/15 text-emerald-700 dark:text-emerald-300 px-1 rounded font-medium border-b border-emerald-500'
                  : ''
              }
            >
              {revealEvidence && <EvidenceTag label="Q3 evidence" />}
              foreign excursions remained the exclusive luxury of high-net-worth individuals
            </span>
            . It was not until the introduction of wide-body jet airliners, such as the Boeing 747 in 1970, that{' '}
            <span
              className={
                revealEvidence
                  ? 'bg-amber-500/15 text-amber-800 dark:text-amber-300 px-1 rounded font-medium border-b border-amber-500'
                  : ''
              }
            >
              {revealEvidence && <EvidenceTag label="Q2 trap" />}
              economies of scale reduced airfares sufficiently to allow middle-income families to travel internationally
            </span>
            .
          </p>
        </div>

        <div className="space-y-3">
          {questions.map((q) => {
            const selected = answers[q.num];
            const isCorrect = selected === q.correct;

            return (
              <div
                key={q.num}
                className="p-4 rounded-xl border border-border bg-surface space-y-2.5 text-xs"
              >
                <div className="font-medium text-foreground">
                  <span className="font-mono text-muted-foreground mr-1">{q.num}.</span>
                  {q.stem}
                </div>
                <div className="flex flex-wrap gap-2">
                  {(['TRUE', 'FALSE', 'NOT GIVEN'] as const).map((opt) => (
                    <button
                      key={opt}
                      type="button"
                      onClick={() => setAnswers((p) => ({ ...p, [q.num]: opt }))}
                      className={cn(
                        'px-3 py-1.5 rounded-lg font-mono text-[11px] font-medium border transition-colors cursor-pointer',
                        selected === opt
                          ? 'bg-primary text-primary-foreground border-primary'
                          : 'bg-background text-muted-foreground border-border hover:text-foreground'
                      )}
                    >
                      {opt}
                    </button>
                  ))}
                </div>

                {(selected || revealEvidence) && (
                  <div
                    className={cn(
                      'p-2.5 rounded-lg border text-xs leading-relaxed',
                      isCorrect
                        ? 'bg-emerald-500/10 border-emerald-500/20 text-emerald-700 dark:text-emerald-300'
                        : 'bg-amber-500/10 border-amber-500/20 text-amber-800 dark:text-amber-300'
                    )}
                  >
                    <strong>Answer ({q.correct}):</strong> {q.reason}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
