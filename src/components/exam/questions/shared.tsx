'use client';

import React from 'react';
import { useExamStore, type ExamContrast, type ExamTextSize } from '@/store/useExamStore';
import { INSPERA_CONTRAST_THEMES, INSPERA_TEXT_SIZES } from '@/components/exam/inspera-theme';

export function useExamTheme() {
  const contrast: ExamContrast = useExamStore((s) => s.examContrast ?? 'white');
  const textSize: ExamTextSize = useExamStore((s) => s.examTextSize ?? 'standard');
  return { theme: INSPERA_CONTRAST_THEMES[contrast], size: INSPERA_TEXT_SIZES[textSize] };
}

/** Props every question view gets from the page. */
export interface QuestionFocusProps {
  currentQuestion: number;
  onFocusQuestion: (questionNumber: number) => void;
}

/** Renders **bold** inside a single line of text. */
export function InlineRichText({ text }: { text: string }) {
  const parts = text.split(/(\*\*[^*]+\*\*)/g);
  return (
    <>
      {parts.map((part, idx) =>
        part.startsWith('**') && part.endsWith('**') && part.length > 4 ? (
          <strong key={idx} className="font-bold">
            {part.slice(2, -2)}
          </strong>
        ) : (
          <React.Fragment key={idx}>{part}</React.Fragment>
        )
      )}
    </>
  );
}

/** Instructions: one paragraph per line, **bold** supported. */
export function RichParagraphs({ text, className = '' }: { text: string; className?: string }) {
  return (
    <div className={`space-y-1 ${className}`}>
      {text
        .split('\n')
        .filter((line) => line.trim() !== '')
        .map((line, idx) => (
          <p key={idx}>
            <InlineRichText text={line} />
          </p>
        ))}
    </div>
  );
}

const GAP_SPLIT = /(\{\{\s*\d{1,2}\s*\}\}|_{4,})/g;

/**
 * Text with answer gaps: {{n}} becomes the gap for question n, and a plain
 * __________ becomes the gap for `fallbackQuestion` (older content).
 */
export function TextWithGaps({
  text,
  renderGap,
  fallbackQuestion,
}: {
  text: string;
  renderGap: (questionNumber: number) => React.ReactNode;
  fallbackQuestion?: number;
}) {
  const parts = text.split(GAP_SPLIT);
  // Only the first plain blank becomes the fallback question's gap.
  const fallbackIdx =
    fallbackQuestion === undefined ? -1 : parts.findIndex((part) => /^_{4,}$/.test(part));
  return (
    <>
      {parts.map((part, idx) => {
        const token = part.match(/^\{\{\s*(\d{1,2})\s*\}\}$/);
        if (token) return <React.Fragment key={idx}>{renderGap(Number(token[1]))}</React.Fragment>;
        if (idx === fallbackIdx && fallbackQuestion !== undefined) {
          return <React.Fragment key={idx}>{renderGap(fallbackQuestion)}</React.Fragment>;
        }
        return <InlineRichText key={idx} text={part} />;
      })}
    </>
  );
}

export function hasGap(text: string): boolean {
  return /\{\{\s*\d{1,2}\s*\}\}|_{4,}/.test(text);
}

/** A typed-answer box. The question number shows inside it until the student types. */
export const TextGap = React.memo(function TextGap({
  questionNumber,
  isActive,
  onFocusQuestion,
  block = false,
}: {
  questionNumber: number;
  isActive: boolean;
  onFocusQuestion: (questionNumber: number) => void;
  block?: boolean;
}) {
  const value = useExamStore((s) => s.answers[questionNumber] ?? '');
  const setAnswer = useExamStore((s) => s.setAnswer);
  const { theme, size } = useExamTheme();

  return (
    <input
      id={`question-${questionNumber}`}
      type="text"
      value={value}
      onChange={(e) => setAnswer(questionNumber, e.target.value)}
      onFocus={() => onFocusQuestion(questionNumber)}
      placeholder={String(questionNumber)}
      aria-label={`Question ${questionNumber}`}
      spellCheck={false}
      autoComplete="off"
      autoCorrect="off"
      autoCapitalize="off"
      maxLength={120}
      className={`${
        block ? 'mt-2 block w-full sm:max-w-xs' : 'mx-1 inline-block w-36 sm:w-44 align-baseline'
      } px-2 py-0.5 border rounded-[3px] text-center select-text placeholder:font-bold placeholder:opacity-80 focus:outline-none ${
        size.input
      } ${theme.input} ${isActive ? 'ring-2 ring-[#0052cc]/40' : ''}`}
    />
  );
});

/** The small numbered square shown next to a question. */
export function QuestionBadge({ label, isActive }: { label: string | number; isActive: boolean }) {
  const { theme } = useExamTheme();
  return (
    <span
      className={`shrink-0 min-w-7 h-7 px-1 rounded-[4px] font-bold text-xs tabular-nums flex items-center justify-center ${
        isActive ? theme.qBadgeActive : theme.qBadge
      }`}
    >
      {label}
    </span>
  );
}
