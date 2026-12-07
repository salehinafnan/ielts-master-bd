'use client';

import React, { useState } from 'react';
import { BANNED_CLICHES_DICTIONARY } from '@/lib/banned-cliches';
import { Badge } from '@/components/ui/badge';
import { cn } from 'cn';
import { AlertTriangle, CheckCircle2, Sparkles } from 'lucide-react';

const HIGHLIGHT_STYLES = {
  cohesion: 'bg-emerald-500/15 text-emerald-800 dark:text-emerald-200 border-b border-emerald-500 px-1 rounded',
  lexical: 'bg-sky-500/15 text-sky-900 dark:text-sky-200 border-b border-sky-500 px-1 rounded',
  grammar: 'bg-amber-500/15 text-amber-900 dark:text-amber-200 border-b border-amber-500 px-1 rounded',
} as const;

function Highlight({
  kind,
  active,
  note,
  onSelect,
  children,
}: {
  kind: keyof typeof HIGHLIGHT_STYLES;
  active: boolean;
  note: string;
  onSelect: (note: string) => void;
  children: React.ReactNode;
}) {
  return (
    <span
      role="button"
      tabIndex={0}
      onClick={() => onSelect(note)}
      onKeyDown={(e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          onSelect(note);
        }
      }}
      className={cn('cursor-pointer', active && HIGHLIGHT_STYLES[kind])}
    >
      {children}
    </span>
  );
}

export default function Wt2ExaminerVisionAndClicheLab() {
  const [showCohesion, setShowCohesion] = useState(true);
  const [showLexical, setShowLexical] = useState(true);
  const [showGrammar, setShowGrammar] = useState(true);
  const [activeNote, setActiveNote] = useState<string>(
    'Click any highlighted phrase in the model paragraphs below to see what it does well.'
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
            Examiner Vision: model introduction and body paragraph (&quot;Compulsory Community Service&quot;)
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
          <p className="font-sans text-[11px] text-muted-foreground">
            Question: Some people think secondary school students should have to do unpaid work in their local
            community. To what extent do you agree or disagree?
          </p>
          <p>
            Some people argue that secondary school students should be required to do unpaid work in their local
            community.{' '}
            <Highlight
              kind="cohesion"
              active={showCohesion}
              onSelect={setActiveNote}
              note="TASK RESPONSE: the position is stated in the second sentence, and the two reasons preview the body paragraphs. Compare a weak opening such as &quot;This essay will discuss both sides&quot;, which gives no view."
            >
              I agree with this view, because such work teaches young people responsibility
            </Highlight>{' '}
            and gives them{' '}
            <Highlight
              kind="lexical"
              active={showLexical}
              onSelect={setActiveNote}
              note="LEXICAL RESOURCE: &quot;practical skills that classroom study cannot provide&quot; is precise and natural. Good vocabulary is accurate and suited to the topic, not rare or decorative."
            >
              practical skills that classroom study cannot provide
            </Highlight>
            .
          </p>
          <p>
            The main benefit of compulsory community service is that it helps teenagers understand the lives of people
            unlike themselves.{' '}
            <Highlight
              kind="grammar"
              active={showGrammar}
              onSelect={setActiveNote}
              note="GRAMMAR: a complex sentence with a relative clause (&quot;who spends a few hours …&quot;) and a precise example. Range comes from varied, accurate structures, not from long words."
            >
              A student who spends a few hours each week helping at a food bank, for example, sees at first hand the
              difficulties faced by families on low incomes.
            </Highlight>{' '}
            Experiences like this are more likely to make young people care about social problems than lessons about
            them.{' '}
            <Highlight
              kind="cohesion"
              active={showCohesion}
              onSelect={setActiveNote}
              note="COHESION: &quot;For this reason&quot; links the example back to the argument (the Link in PEEL), and &quot;rather than voluntary&quot; answers the question directly: why compulsory?"
            >
              For this reason, making the scheme compulsory rather than voluntary would ensure that every student, not
              only the most motivated, gains this understanding.
            </Highlight>
          </p>
          <p className="font-sans text-[11px] text-muted-foreground">
            An excerpt for teaching, not a complete essay: a full Task 2 answer needs at least 250 words. It has not been
            scored by an IELTS examiner.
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
