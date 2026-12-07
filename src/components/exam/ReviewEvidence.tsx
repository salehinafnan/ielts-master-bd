'use client';

import React, { useEffect, useRef } from 'react';
import { Dialog } from '@base-ui/react/dialog';
import { FileSearch, X } from 'lucide-react';
import { findEvidenceRange } from '@/lib/test-content';
import type { ReviewSource } from '@/lib/test-marking';

function sourceName(source: ReviewSource): string {
  return source.kind === 'passage'
    ? `Passage ${source.sectionNumber}`
    : `the Part ${source.sectionNumber} script`;
}

/** The quoted words that give the answer, with a button to see them in context. */
export function EvidenceQuote({
  evidence,
  source,
  onShow,
}: {
  evidence: string;
  source?: ReviewSource;
  onShow: () => void;
}) {
  return (
    <div className="rounded-lg border border-sky-500/30 bg-sky-500/5 p-3">
      <span className="mb-1 block font-mono text-[11px] font-medium uppercase tracking-wider text-foreground">
        Where the answer is
      </span>
      <blockquote className="border-l-2 border-sky-500/60 pl-3 leading-relaxed text-foreground">
        &ldquo;{evidence}&rdquo;
      </blockquote>
      {source && (
        <button
          type="button"
          onClick={onShow}
          className="mt-2 inline-flex items-center gap-1.5 text-[11px] font-semibold text-sky-700 hover:underline dark:text-sky-300 print:hidden"
        >
          <FileSearch className="h-3.5 w-3.5" />
          <span>Show it in {sourceName(source)}</span>
        </button>
      )}
    </div>
  );
}

function HighlightedText({ text, evidence }: { text: string; evidence?: string }) {
  const range = evidence ? findEvidenceRange(text, evidence) : null;
  if (!range) return <>{text}</>;
  return (
    <>
      {text.slice(0, range[0])}
      <mark data-evidence className="rounded-xs bg-amber-300/70 px-0.5 text-inherit dark:bg-amber-400/40">
        {text.slice(range[0], range[1])}
      </mark>
      {text.slice(range[1])}
    </>
  );
}

/** The full passage or script with the evidence highlighted and scrolled into view. */
export function ReviewSourceDialog({
  source,
  evidence,
  questionNumber,
  onClose,
}: {
  source: ReviewSource | null;
  evidence?: string;
  questionNumber?: number;
  onClose: () => void;
}) {
  const bodyRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!source) return;
    const id = window.setTimeout(() => {
      bodyRef.current?.querySelector('mark[data-evidence]')?.scrollIntoView({ block: 'center' });
    }, 60);
    return () => window.clearTimeout(id);
  }, [source, evidence]);

  return (
    <Dialog.Root open={source !== null} onOpenChange={(open) => !open && onClose()}>
      <Dialog.Portal>
        <Dialog.Backdrop className="fixed inset-0 z-50 bg-black/50 transition-opacity data-[starting-style]:opacity-0 data-[ending-style]:opacity-0" />
        <Dialog.Popup className="fixed left-1/2 top-1/2 z-50 flex max-h-[85dvh] w-[calc(100%-2rem)] max-w-3xl -translate-x-1/2 -translate-y-1/2 flex-col rounded-xl border border-border bg-card text-card-foreground shadow-lg outline-none">
          {source && (
            <>
              <div className="flex items-start justify-between gap-3 border-b border-border px-5 py-4">
                <div>
                  <Dialog.Title className="text-sm font-semibold text-foreground">
                    {source.kind === 'passage' ? `Reading Passage ${source.sectionNumber}` : `Listening Part ${source.sectionNumber}: script`}
                    {source.title ? ` · ${source.title.replace(/^(Section|Part|Passage)\s*\d+\s*[:.–-]\s*/i, '')}` : ''}
                  </Dialog.Title>
                  {questionNumber !== undefined && (
                    <Dialog.Description className="mt-0.5 text-xs text-muted-foreground">
                      The highlighted words give the answer to Question {questionNumber}.
                    </Dialog.Description>
                  )}
                </div>
                <Dialog.Close
                  aria-label="Close"
                  className="rounded-md p-1 text-muted-foreground hover:bg-accent hover:text-foreground"
                >
                  <X className="h-4 w-4" />
                </Dialog.Close>
              </div>
              <div ref={bodyRef} className="overflow-y-auto px-5 py-4 text-sm leading-relaxed text-foreground">
                {source.kind === 'passage' ? (
                  <div className="space-y-3">
                    {source.blocks.map((block, idx) => (
                      <p key={idx}>
                        <HighlightedText text={block.text} evidence={evidence} />
                      </p>
                    ))}
                  </div>
                ) : (
                  <dl className="space-y-2">
                    {source.blocks.map((block, idx) => (
                      <div key={idx} className="grid grid-cols-[6.5rem_1fr] gap-3">
                        <dt className="text-xs font-semibold uppercase tracking-wide text-muted-foreground pt-0.5">
                          {block.speaker ?? ''}
                        </dt>
                        <dd>
                          <HighlightedText text={block.text} evidence={evidence} />
                        </dd>
                      </div>
                    ))}
                  </dl>
                )}
              </div>
            </>
          )}
        </Dialog.Popup>
      </Dialog.Portal>
    </Dialog.Root>
  );
}
