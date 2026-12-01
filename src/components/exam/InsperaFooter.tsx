'use client';

import React from 'react';
import { Flag, ChevronLeft, ChevronRight } from 'lucide-react';
import { useExamStore, ExamContrast } from '@/store/useExamStore';
import { INSPERA_CONTRAST_THEMES, InsperaThemeTokens } from '@/components/exam/inspera-theme';

export interface SectionRange {
  start: number;
  end: number;
  label: string;
}

interface InsperaFooterProps {
  totalQuestions: number;
  sections: SectionRange[];
  currentQuestion: number;
  onNavigate: (questionNumber: number) => void;
}

const QuestionPaletteButton = React.memo(function QuestionPaletteButton({
  qNum,
  isActive,
  onNavigate,
  theme,
}: {
  qNum: number;
  isActive: boolean;
  onNavigate: (questionNumber: number) => void;
  theme: InsperaThemeTokens;
}) {
  const isAnswered = useExamStore((state) => Boolean(state.answers[qNum] && state.answers[qNum].trim() !== ''));
  const isFlagged = useExamStore((state) => state.flaggedQuestions.includes(qNum));

  let stateClasses = theme.paletteIdle;
  if (isActive) {
    stateClasses = theme.paletteCurrent;
  } else if (isAnswered) {
    stateClasses = theme.paletteAnswered;
  }

  return (
    <button
      type="button"
      onClick={() => onNavigate(qNum)}
      className={`relative w-7 h-7 sm:w-[30px] sm:h-[30px] rounded-[3px] text-[11px] sm:text-xs tabular-nums transition-colors flex items-center justify-center shrink-0 cursor-pointer ${stateClasses}`}
      title={`Question ${qNum}${isFlagged ? ' (Flagged for review)' : ''}`}
      aria-label={`Question ${qNum}`}
      aria-current={isActive ? 'step' : undefined}
    >
      {qNum}
      {isFlagged && (
        <span
          aria-hidden="true"
          className="absolute -top-1 -right-1 w-2.5 h-2.5 bg-amber-500 rounded-full border border-white"
        />
      )}
    </button>
  );
});

export const InsperaFooter = React.memo(function InsperaFooter({
  totalQuestions,
  sections,
  currentQuestion,
  onNavigate,
}: InsperaFooterProps) {
  const isCurrentFlagged = useExamStore((state) =>
    state.flaggedQuestions.includes(currentQuestion)
  );
  const toggleFlag = useExamStore((state) => state.toggleFlag);
  const examContrast: ExamContrast = useExamStore((state) => state.examContrast ?? 'white');
  const theme = INSPERA_CONTRAST_THEMES[examContrast];

  return (
    <footer
      className={`h-14 sm:h-15 border-t px-2.5 sm:px-4 flex items-center justify-between gap-2 shrink-0 select-none z-20 ${theme.header} ${theme.border}`}
    >
      {/* Review Flag Checkbox */}
      <div className="flex items-center shrink-0">
        <label
          className={`flex items-center gap-1.5 sm:gap-2 cursor-pointer select-none px-2.5 py-1.5 rounded-[4px] text-xs font-medium transition-colors ${theme.secondaryButton}`}
        >
          <input
            type="checkbox"
            checked={isCurrentFlagged}
            onChange={() => toggleFlag(currentQuestion)}
            className="w-3.5 h-3.5 rounded-[2px] border-current accent-[#d97706] cursor-pointer"
          />
          <Flag
            className={`w-3.5 h-3.5 ${
              isCurrentFlagged ? 'fill-amber-500 text-amber-600' : theme.mutedText
            }`}
          />
          <span className={`hidden sm:inline ${isCurrentFlagged ? 'font-bold' : ''}`}>
            Review
          </span>
        </label>
      </div>

      {/* Part-Grouped Flat Square Question Palette */}
      <div className="flex items-center gap-3 overflow-x-auto overscroll-x-contain py-1 px-1 flex-1 scrollbar-thin">
        {sections.map((section, idx) => (
          <div
            key={`${section.label}-${idx}`}
            className={`flex items-center gap-1.5 shrink-0 border-r pr-3 last:border-r-0 last:pr-0 ${theme.border}`}
          >
            <span
              className={`text-[11px] font-bold uppercase tracking-wide hidden xl:inline mr-1 whitespace-nowrap ${theme.mutedText}`}
            >
              {section.label}
            </span>
            <div className="flex items-center gap-1">
              {Array.from(
                { length: Math.max(0, section.end - section.start + 1) },
                (_, i) => section.start + i
              ).map((qNum) => (
                <QuestionPaletteButton
                  key={qNum}
                  qNum={qNum}
                  isActive={currentQuestion === qNum}
                  onNavigate={onNavigate}
                  theme={theme}
                />
              ))}
            </div>
          </div>
        ))}
      </div>

      {/* Prev / Next Controls */}
      <div className="flex items-center gap-1.5 shrink-0">
        <button
          type="button"
          onClick={() => onNavigate(Math.max(1, currentQuestion - 1))}
          disabled={currentQuestion <= 1}
          className={`h-8 px-2 sm:px-2.5 rounded-[4px] disabled:opacity-35 disabled:cursor-not-allowed text-xs font-medium inline-flex items-center gap-1 transition-colors cursor-pointer ${theme.secondaryButton}`}
          title="Previous Question"
          aria-label="Previous Question"
        >
          <ChevronLeft className="w-4 h-4" />
          <span className="hidden sm:inline">Prev</span>
        </button>
        <button
          type="button"
          onClick={() => onNavigate(Math.min(totalQuestions, currentQuestion + 1))}
          disabled={currentQuestion >= totalQuestions}
          className={`h-8 px-2 sm:px-2.5 rounded-[4px] disabled:opacity-35 disabled:cursor-not-allowed text-xs font-medium inline-flex items-center gap-1 transition-colors cursor-pointer ${theme.secondaryButton}`}
          title="Next Question"
          aria-label="Next Question"
        >
          <span className="hidden sm:inline">Next</span>
          <ChevronRight className="w-4 h-4" />
        </button>
      </div>
    </footer>
  );
});
