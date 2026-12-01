'use client';

import React, { useState } from 'react';
import { BANNED_CLICHES_DICTIONARY } from '@/lib/banned-cliches';
import { Badge } from '@/components/ui/badge';
import { cn } from 'cn';
import { AlertTriangle, CheckCircle2, Sparkles } from 'lucide-react';

export default function Wt2ExaminerVisionAndClicheLab() {
  const [showCohesion, setShowCohesion] = useState(true);
  const [showLexical, setShowLexical] = useState(true);
  const [showGrammar, setShowGrammar] = useState(true);
  const [activeNote, setActiveNote] = useState<string>(
    'Click any highlighted segment in the Band 9 essay below to inspect why it scores Band 9 vs. Band 6.'
  );
  const [draftCheck, setDraftCheck] = useState(
    'Since the dawn of human civilization, this topic has a plethora of merits because every coin has two sides.'
  );

  const detectedCliches = BANNED_CLICHES_DICTIONARY.filter((c) =>
    draftCheck.toLowerCase().includes(c.phrase.toLowerCase())
  );

  return (
    <div className="space-y-6">
      <div className="rounded-xl border border-border bg-surface p-4 sm:p-6 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-border">
          <span className="font-mono text-[11px] uppercase tracking-wider text-muted-foreground">
            Examiner Vision: Band 9 Essay Lab (&quot;Compulsory Community Service&quot;)
          </span>
          <div className="flex flex-wrap items-center gap-2 text-xs">
            <button
              type="button"
              onClick={() => setShowCohesion((p) => !p)}
              className={cn(
                'px-2.5 py-1 rounded-lg font-medium border cursor-pointer transition-colors',
                showCohesion
                  ? 'bg-emerald-500/15 border-emerald-500/30 text-emerald-700 dark:text-emerald-300'
                  : 'bg-background border-border text-muted-foreground'
              )}
            >
              {showCohesion ? '✓ ' : ''}Cohesion
            </button>
            <button
              type="button"
              onClick={() => setShowLexical((p) => !p)}
              className={cn(
                'px-2.5 py-1 rounded-lg font-medium border cursor-pointer transition-colors',
                showLexical
                  ? 'bg-sky-500/15 border-sky-500/30 text-sky-700 dark:text-sky-300'
                  : 'bg-background border-border text-muted-foreground'
              )}
            >
              {showLexical ? '✓ ' : ''}Lexical Resource
            </button>
            <button
              type="button"
              onClick={() => setShowGrammar((p) => !p)}
              className={cn(
                'px-2.5 py-1 rounded-lg font-medium border cursor-pointer transition-colors',
                showGrammar
                  ? 'bg-amber-500/15 border-amber-500/30 text-amber-800 dark:text-amber-300'
                  : 'bg-background border-border text-muted-foreground'
              )}
            >
              {showGrammar ? '✓ ' : ''}Complex Grammar
            </button>
          </div>
        </div>

        <div className="text-xs sm:text-sm leading-relaxed text-foreground space-y-3 font-serif bg-background p-4 rounded-lg border border-border">
          <p>
            It is often suggested that voluntary work within the community should be instituted as a mandatory component of secondary school curricula.{' '}
            <span
              onClick={() =>
                setActiveNote(
                  'COHESION & TASK RESPONSE (Band 9): "I wholeheartedly agree with this proposition" establishes an unmistakable, unambiguous position in Sentence 2 (Band 6 equivalent: "This essay will discuss both sides").'
                )
              }
              className={
                showCohesion
                  ? 'bg-emerald-500/15 text-emerald-800 dark:text-emerald-200 border-b border-emerald-500 px-1 rounded cursor-pointer'
                  : 'cursor-pointer'
              }
            >
              I wholeheartedly agree with this proposition
            </span>
            , as mandatory service{' '}
            <span
              onClick={() =>
                setActiveNote(
                  'COMPLEX GRAMMAR & LEXICAL RESOURCE (Band 9): Non-finite participial clause ("while imparting indispensable real-world competencies") combines two high-level ideas seamlessly.'
                )
              }
              className={
                showGrammar
                  ? 'bg-amber-500/15 text-amber-900 dark:text-amber-200 border-b border-amber-500 px-1 rounded cursor-pointer'
                  : 'cursor-pointer'
              }
            >
              cultivates civic responsibility in adolescents while imparting indispensable real-world competencies
            </span>{' '}
            that traditional academic study cannot provide.
          </p>

          <p>
            The primary rationale for making public service compulsory is that it{' '}
            <span
              onClick={() =>
                setActiveNote(
                  'LEXICAL RESOURCE (Band 9): Precise academic collocations ("nurtures social empathy", "marginalized segments of society") replace repetitive Band 6 words like "helps poor people".'
                )
              }
              className={
                showLexical
                  ? 'bg-sky-500/15 text-sky-900 dark:text-sky-200 border-b border-sky-500 px-1 rounded cursor-pointer'
                  : 'cursor-pointer'
              }
            >
              nurtures social empathy and civic mindedness from an early age
            </span>
            . By participating in organized community initiatives—such as assisting at food distribution centers—students gain firsthand exposure to societal challenges.{' '}
            <span
              onClick={() =>
                setActiveNote(
                  'COHESION (Band 9): "Consequently, institutionalizing this requirement..." links the concrete example directly back to the overarching thesis (PEEL Link).'
                )
              }
              className={
                showCohesion
                  ? 'bg-emerald-500/15 text-emerald-800 dark:text-emerald-200 border-b border-emerald-500 px-1 rounded cursor-pointer'
                  : 'cursor-pointer'
              }
            >
              Consequently, institutionalizing this requirement ensures that schools develop socially conscious citizens.
            </span>
          </p>
        </div>

        <div className="p-3.5 rounded-lg border border-border bg-primary text-primary-foreground text-xs flex items-start gap-2.5">
          <Sparkles className="w-4 h-4 shrink-0 mt-0.5 opacity-80" />
          <div>
            <span className="font-mono text-[10px] uppercase tracking-wider block opacity-75 mb-0.5">
              Examiner Inspection Drawer
            </span>
            <span className="leading-relaxed">{activeNote}</span>
          </div>
        </div>
      </div>

      <div className="rounded-xl border border-border bg-surface p-4 sm:p-5 space-y-3">
        <div className="flex items-center justify-between gap-2">
          <h4 className="text-sm font-semibold text-foreground flex items-center gap-2">
            <AlertTriangle className="w-4 h-4 text-amber-500" />
            <span>Live Banned Clich&eacute; &amp; Bangla L1 Scanner</span>
          </h4>
          <span className="font-mono tabular-nums text-xs text-muted-foreground">
            {detectedCliches.length} flagged
          </span>
        </div>

        <textarea
          rows={2}
          value={draftCheck}
          onChange={(e) => setDraftCheck(e.target.value)}
          placeholder="Paste or type a sentence to scan for banned coaching clichés..."
          className="w-full rounded-lg border border-border bg-background p-3 text-xs sm:text-sm text-foreground placeholder:text-muted-foreground focus:border-foreground focus:outline-none"
        />

        {detectedCliches.length > 0 ? (
          <div className="space-y-2">
            {detectedCliches.map((c) => (
              <div
                key={c.phrase}
                className="p-3 rounded-lg bg-amber-500/10 border border-amber-500/20 text-xs flex flex-col sm:flex-row sm:items-center justify-between gap-2"
              >
                <div>
                  <span className="font-semibold text-rose-600 dark:text-rose-400 line-through mr-2">
                    &ldquo;{c.phrase}&rdquo;
                  </span>
                  <span className="text-muted-foreground">{c.reason}</span>
                </div>
                <Badge variant="success" className="shrink-0">
                  Use: {c.replacement}
                </Badge>
              </div>
            ))}
          </div>
        ) : (
          <div className="text-xs text-emerald-600 dark:text-emerald-400 font-medium flex items-center gap-1.5">
            <CheckCircle2 className="w-4 h-4" />
            <span>Zero banned templates or L1 preposition traps detected!</span>
          </div>
        )}
      </div>
    </div>
  );
}
