'use client';

import React, { useCallback } from 'react';
import { QuestionItem } from '@/lib/types';
import { extractOptionToken } from '@/lib/ielts-scoring';
import { useExamStore, ExamContrast, ExamTextSize } from '@/store/useExamStore';
import { INSPERA_CONTRAST_THEMES, INSPERA_TEXT_SIZES } from '@/components/exam/inspera-theme';

interface QuestionRendererProps {
  question: QuestionItem;
  questionNumber: number;
  isActive?: boolean;
}

function getOptionValue(opt: string): string {
  const trimmed = opt.trim();
  const match = trimmed.match(/^([A-Za-z]{1,4})\s*[.):-]\s+.+$/);
  return match ? match[1] : trimmed;
}

export const QuestionRenderer = React.memo(function QuestionRenderer({
  question,
  questionNumber,
  isActive = false,
}: QuestionRendererProps) {
  const rawAnswer = useExamStore((state) => state.answers[questionNumber]);
  const answer = rawAnswer || '';
  const setAnswer = useExamStore((state) => state.setAnswer);
  const examContrast: ExamContrast = useExamStore((state) => state.examContrast ?? 'white');
  const examTextSize: ExamTextSize = useExamStore((state) => state.examTextSize ?? 'standard');

  const theme = INSPERA_CONTRAST_THEMES[examContrast];
  const sizeTokens = INSPERA_TEXT_SIZES[examTextSize];

  const handleSelectOption = useCallback(
    (val: string) => {
      setAnswer(questionNumber, val);
    },
    [questionNumber, setAnswer]
  );

  const renderInputControl = () => {
    switch (question.category) {
      case 'TFNG': {
        const options = ['TRUE', 'FALSE', 'NOT GIVEN'];
        return (
          <div className="flex flex-col sm:flex-row gap-2 mt-2.5">
            {options.map((opt) => {
              const isChecked = answer.toUpperCase() === opt;
              return (
                <label
                  key={opt}
                  className={`flex items-center gap-2 px-3 py-1.5 rounded-[4px] border cursor-pointer transition-colors ${
                    sizeTokens.input
                  } ${isChecked ? `${theme.optionActive} font-semibold` : theme.optionIdle}`}
                >
                  <input
                    type="radio"
                    name={`q-${questionNumber}`}
                    value={opt}
                    checked={isChecked}
                    onChange={() => handleSelectOption(opt)}
                    className="w-3.5 h-3.5 accent-[#0052cc] cursor-pointer"
                  />
                  <span>{opt}</span>
                </label>
              );
            })}
          </div>
        );
      }

      case 'YNNG': {
        const options = ['YES', 'NO', 'NOT GIVEN'];
        return (
          <div className="flex flex-col sm:flex-row gap-2 mt-2.5">
            {options.map((opt) => {
              const isChecked = answer.toUpperCase() === opt;
              return (
                <label
                  key={opt}
                  className={`flex items-center gap-2 px-3 py-1.5 rounded-[4px] border cursor-pointer transition-colors ${
                    sizeTokens.input
                  } ${isChecked ? `${theme.optionActive} font-semibold` : theme.optionIdle}`}
                >
                  <input
                    type="radio"
                    name={`q-${questionNumber}`}
                    value={opt}
                    checked={isChecked}
                    onChange={() => handleSelectOption(opt)}
                    className="w-3.5 h-3.5 accent-[#0052cc] cursor-pointer"
                  />
                  <span>{opt}</span>
                </label>
              );
            })}
          </div>
        );
      }

      case 'MCQ_SINGLE': {
        const options = question.options || [];
        return (
          <div className="space-y-1.5 mt-2.5">
            {options.map((opt, idx) => {
              const optValue = getOptionValue(opt);
              const isChecked =
                answer === opt ||
                answer === optValue ||
                (answer !== '' && extractOptionToken(answer) === extractOptionToken(opt));
              return (
                <label
                  key={idx}
                  className={`flex items-start gap-2.5 p-2.5 rounded-[4px] border cursor-pointer transition-colors ${
                    sizeTokens.input
                  } ${isChecked ? `${theme.optionActive} font-medium` : theme.optionIdle}`}
                >
                  <input
                    type="radio"
                    name={`q-${questionNumber}`}
                    value={optValue}
                    checked={isChecked}
                    onChange={() => handleSelectOption(optValue)}
                    className="w-3.5 h-3.5 mt-0.5 accent-[#0052cc] cursor-pointer shrink-0"
                  />
                  <span className="leading-snug">{opt}</span>
                </label>
              );
            })}
          </div>
        );
      }

      case 'MCQ_MULTIPLE': {
        const options = question.options || [];
        const selectedList = answer
          .split(',')
          .map((s) => s.trim())
          .filter(Boolean);

        const toggleMultiOption = (optVal: string) => {
          const exists = selectedList.includes(optVal);
          const next = exists
            ? selectedList.filter((item) => item !== optVal)
            : [...selectedList, optVal].sort();
          handleSelectOption(next.join(', '));
        };

        return (
          <div className="space-y-1.5 mt-2.5">
            {options.map((opt, idx) => {
              const optValue = getOptionValue(opt);
              const isChecked = selectedList.includes(optValue);
              return (
                <label
                  key={idx}
                  className={`flex items-start gap-2.5 p-2.5 rounded-[4px] border cursor-pointer transition-colors ${
                    sizeTokens.input
                  } ${isChecked ? `${theme.optionActive} font-medium` : theme.optionIdle}`}
                >
                  <input
                    type="checkbox"
                    checked={isChecked}
                    onChange={() => toggleMultiOption(optValue)}
                    className="w-3.5 h-3.5 mt-0.5 rounded-[2px] accent-[#0052cc] cursor-pointer shrink-0"
                  />
                  <span className="leading-snug">{opt}</span>
                </label>
              );
            })}
          </div>
        );
      }

      case 'MATCHING_HEADINGS': {
        const options = question.options || [];
        const normalizedCurrent = answer ? getOptionValue(answer) : '';
        return (
          <div className="mt-2.5">
            <select
              value={normalizedCurrent}
              onChange={(e) => handleSelectOption(e.target.value)}
              className={`w-full sm:max-w-md px-2.5 py-2 border rounded-[4px] focus:outline-none ${sizeTokens.input} ${theme.input}`}
            >
              <option value="">-- Select Heading --</option>
              {options.map((opt, idx) => {
                const optValue = getOptionValue(opt);
                return (
                  <option key={idx} value={optValue}>
                    {opt}
                  </option>
                );
              })}
            </select>
          </div>
        );
      }

      case 'FILL_BLANKS':
      case 'SUMMARY_COMPLETION':
      default: {
        return (
          <div className="mt-2.5">
            <input
              type="text"
              spellCheck={false}
              autoComplete="off"
              value={answer}
              onChange={(e) => handleSelectOption(e.target.value)}
              placeholder="Type your answer here..."
              className={`w-full sm:max-w-sm px-2.5 py-1.5 border rounded-[4px] focus:outline-none ${sizeTokens.input} ${theme.input}`}
            />
          </div>
        );
      }
    }
  };

  return (
    <div
      id={`question-${questionNumber}`}
      className={`p-3.5 sm:p-4 rounded-[4px] transition-colors ${theme.card} ${
        isActive ? 'ring-1 ring-[#0052cc]' : ''
      }`}
    >
      <div className="flex items-start gap-3">
        <span
          className={`shrink-0 w-7 h-7 rounded-[4px] font-bold text-xs tabular-nums flex items-center justify-center ${
            isActive ? theme.qBadgeActive : theme.qBadge
          }`}
        >
          {questionNumber}
        </span>
        <div className="flex-1 min-w-0 pt-0.5">
          <p className={`font-medium select-text ${sizeTokens.question}`}>
            {question.promptText}
          </p>
          {renderInputControl()}
        </div>
      </div>
    </div>
  );
});
