'use client';

import React from 'react';
import { ArrowDown } from 'lucide-react';
import type { CompletionLayout } from '@/lib/types';
import { InlineRichText, TextWithGaps, useExamTheme } from './shared';

/**
 * Notes, form, table, flow chart or summary with answer gaps inside the text,
 * laid out the way the real test shows them.
 */
export function CompletionLayoutView({
  layout,
  renderGap,
}: {
  layout: CompletionLayout;
  renderGap: (questionNumber: number) => React.ReactNode;
}) {
  const { theme, size } = useExamTheme();
  const title = layout.title ? (
    <h4 className={`mb-3 text-center font-bold ${size.question}`}>
      <InlineRichText text={layout.title} />
    </h4>
  ) : null;

  switch (layout.kind) {
    case 'notes':
      return (
        <div className={`rounded-[4px] border p-4 sm:p-5 ${theme.border} ${size.question}`}>
          {title}
          <div className="space-y-2 leading-loose">
            {layout.lines.map((raw, idx) => {
              const line = typeof raw === 'string' ? { text: raw } : raw;
              const indent = line.indent ?? 0;
              if (line.heading) {
                return (
                  <p key={idx} className="pt-1 font-bold">
                    <TextWithGaps text={line.text} renderGap={renderGap} />
                  </p>
                );
              }
              return (
                <p
                  key={idx}
                  className={`flex gap-2 ${indent >= 2 ? 'pl-8' : indent === 1 ? 'pl-3' : ''}`}
                >
                  {indent > 0 && (
                    <span aria-hidden="true" className="shrink-0 select-none">
                      {indent >= 2 ? '–' : '•'}
                    </span>
                  )}
                  <span className="min-w-0">
                    <TextWithGaps text={line.text} renderGap={renderGap} />
                  </span>
                </p>
              );
            })}
          </div>
        </div>
      );

    case 'form':
      return (
        <div className={`rounded-[4px] border p-4 sm:p-5 ${theme.border} ${size.question}`}>
          {title}
          <dl className="grid grid-cols-1 sm:grid-cols-[minmax(0,14rem)_1fr] gap-x-4 gap-y-2 leading-loose">
            {layout.rows.map((row, idx) => (
              <React.Fragment key={idx}>
                <dt className="font-semibold">
                  <InlineRichText text={row.label} />
                </dt>
                <dd>
                  <TextWithGaps text={row.value} renderGap={renderGap} />
                </dd>
              </React.Fragment>
            ))}
          </dl>
        </div>
      );

    case 'table':
      return (
        <div className={size.question}>
          {title}
          <div className="overflow-x-auto overscroll-x-contain">
            <table className={`w-full border-collapse text-left leading-loose ${theme.border}`}>
              {layout.columns.length > 0 && (
                <thead>
                  <tr>
                    {layout.columns.map((col, idx) => (
                      <th key={idx} className={`border px-3 py-2 font-bold align-top ${theme.border} ${theme.cardMuted}`}>
                        <InlineRichText text={col} />
                      </th>
                    ))}
                  </tr>
                </thead>
              )}
              <tbody>
                {layout.rows.map((row, rIdx) => (
                  <tr key={rIdx}>
                    {row.map((cell, cIdx) => (
                      <td key={cIdx} className={`border px-3 py-2 align-top ${theme.border}`}>
                        <TextWithGaps text={cell} renderGap={renderGap} />
                      </td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      );

    case 'flowchart':
      return (
        <div className={size.question}>
          {title}
          <ol className="flex flex-col items-center gap-1">
            {layout.steps.map((step, idx) => (
              <li key={idx} className="flex w-full flex-col items-center gap-1">
                <div className={`w-full max-w-xl rounded-[4px] border px-4 py-2.5 text-center leading-loose ${theme.border} ${theme.card}`}>
                  <TextWithGaps text={step} renderGap={renderGap} />
                </div>
                {idx < layout.steps.length - 1 && (
                  <ArrowDown aria-hidden="true" className={`h-4 w-4 ${theme.mutedText}`} />
                )}
              </li>
            ))}
          </ol>
        </div>
      );

    case 'summary':
      return (
        <div className={`rounded-[4px] border p-4 sm:p-5 ${theme.border} ${size.question}`}>
          {title}
          <div className="space-y-3 leading-loose">
            {layout.paragraphs.map((para, idx) => (
              <p key={idx}>
                <TextWithGaps text={para} renderGap={renderGap} />
              </p>
            ))}
          </div>
        </div>
      );
  }
}
