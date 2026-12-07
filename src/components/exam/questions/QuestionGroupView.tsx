'use client';

import React, { useMemo } from 'react';
import { useShallow } from 'zustand/react/shallow';
import { useExamStore } from '@/store/useExamStore';
import { extractOptionToken } from '@/lib/ielts-scoring';
import { getAnswerMode } from '@/lib/question-types';
import { parseOption, type ExamQuestionGroup } from '@/lib/test-content';
import type { QuestionItem } from '@/lib/types';
import { CompletionLayoutView } from './CompletionLayoutView';
import { MatchingGroup } from './MatchingGroup';
import {
  InlineRichText,
  QuestionBadge,
  RichParagraphs,
  TextGap,
  TextWithGaps,
  hasGap,
  useExamTheme,
  type QuestionFocusProps,
} from './shared';

const MATCHING_TYPES = new Set([
  'MATCHING_HEADINGS',
  'MATCHING_INFORMATION',
  'MATCHING_FEATURES',
  'SENTENCE_ENDINGS',
  'SUMMARY_WORD_LIST',
]);

function sameOption(answer: string, value: string): boolean {
  return answer !== '' && extractOptionToken(answer) === extractOptionToken(value);
}

/** One radio choice, styled like the computer-delivered test. */
function RadioOption({
  name,
  label,
  checked,
  onSelect,
  compact = false,
}: {
  name: string;
  label: React.ReactNode;
  checked: boolean;
  onSelect: () => void;
  compact?: boolean;
}) {
  const { theme, size } = useExamTheme();
  return (
    <label
      className={`flex items-start gap-2.5 ${compact ? 'px-3 py-1.5' : 'p-2.5'} rounded-[4px] border cursor-pointer transition-colors ${
        size.input
      } ${checked ? `${theme.optionActive} font-medium` : theme.optionIdle}`}
    >
      <input
        type="radio"
        name={name}
        checked={checked}
        onChange={onSelect}
        className="w-3.5 h-3.5 mt-0.5 accent-[#0052cc] cursor-pointer shrink-0"
      />
      <span className="leading-snug">{label}</span>
    </label>
  );
}

/** TRUE / FALSE / NOT GIVEN and YES / NO / NOT GIVEN statements. */
function JudgementItem({
  question,
  values,
  isActive,
  onFocusQuestion,
}: {
  question: QuestionItem;
  values: string[];
  isActive: boolean;
  onFocusQuestion: (n: number) => void;
}) {
  const answer = useExamStore((s) => s.answers[question.questionNumber] ?? '');
  const setAnswer = useExamStore((s) => s.setAnswer);
  const { theme, size } = useExamTheme();
  return (
    <div
      id={`question-${question.questionNumber}`}
      className={`p-3 rounded-[4px] ${theme.card} ${isActive ? 'ring-1 ring-[#0052cc]' : ''}`}
    >
      <div className="flex items-start gap-3">
        <QuestionBadge label={question.questionNumber} isActive={isActive} />
        <div className="flex-1 min-w-0 pt-0.5">
          <p className={`font-medium select-text ${size.question}`}>
            <InlineRichText text={question.promptText} />
          </p>
          <div className="flex flex-col sm:flex-row gap-2 mt-2.5">
            {values.map((value) => (
              <RadioOption
                key={value}
                compact
                name={`q-${question.questionNumber}`}
                label={value}
                checked={answer.trim().toUpperCase() === value}
                onSelect={() => {
                  setAnswer(question.questionNumber, value);
                  onFocusQuestion(question.questionNumber);
                }}
              />
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}

/** Multiple choice with one answer. */
function SingleChoiceItem({
  question,
  options,
  isActive,
  onFocusQuestion,
}: {
  question: QuestionItem;
  options: string[];
  isActive: boolean;
  onFocusQuestion: (n: number) => void;
}) {
  const answer = useExamStore((s) => s.answers[question.questionNumber] ?? '');
  const setAnswer = useExamStore((s) => s.setAnswer);
  const { theme, size } = useExamTheme();
  return (
    <div
      id={`question-${question.questionNumber}`}
      className={`p-3 rounded-[4px] ${theme.card} ${isActive ? 'ring-1 ring-[#0052cc]' : ''}`}
    >
      <div className="flex items-start gap-3">
        <QuestionBadge label={question.questionNumber} isActive={isActive} />
        <div className="flex-1 min-w-0 pt-0.5">
          <p className={`font-medium select-text ${size.question}`}>
            <InlineRichText text={question.promptText} />
          </p>
          <div className="space-y-1.5 mt-2.5">
            {options.map((opt) => {
              const { value } = parseOption(opt);
              return (
                <RadioOption
                  key={opt}
                  name={`q-${question.questionNumber}`}
                  label={opt}
                  checked={sameOption(answer, value)}
                  onSelect={() => {
                    setAnswer(question.questionNumber, value);
                    onFocusQuestion(question.questionNumber);
                  }}
                />
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
}

/**
 * "Choose TWO letters": one set of checkboxes worth one mark per correct
 * letter. The chosen letters fill the group's question numbers in order.
 */
function ChooseSeveralGroup({ group, currentQuestion, onFocusQuestion }: { group: ExamQuestionGroup } & QuestionFocusProps) {
  const numbers = useMemo(() => group.questions.map((q) => q.questionNumber), [group.questions]);
  const answers = useExamStore(useShallow((s) => numbers.map((n) => s.answers[n] ?? '')));
  const setAnswer = useExamStore((s) => s.setAnswer);
  const { theme, size } = useExamTheme();
  const chosen = answers.filter(Boolean);
  const limit = numbers.length;
  const isActive = numbers.includes(currentQuestion);

  const toggle = (value: string) => {
    const isChosen = chosen.some((c) => sameOption(c, value));
    if (!isChosen && chosen.length >= limit) return;
    const next = (isChosen ? chosen.filter((c) => !sameOption(c, value)) : [...chosen, value]).sort();
    numbers.forEach((n, idx) => setAnswer(n, next[idx] ?? ''));
    onFocusQuestion(numbers[Math.min(next.length, numbers.length) - 1] ?? numbers[0]);
  };

  return (
    <div
      id={`question-${numbers[0]}`}
      className={`p-3 rounded-[4px] ${theme.card} ${isActive ? 'ring-1 ring-[#0052cc]' : ''}`}
    >
      {numbers.slice(1).map((n) => (
        <span key={n} id={`question-${n}`} aria-hidden="true" />
      ))}
      <div className="flex items-start gap-3">
        <QuestionBadge label={`${numbers[0]}–${numbers[numbers.length - 1]}`} isActive={isActive} />
        <div className="flex-1 min-w-0 pt-0.5">
          {group.prompt && (
            <p className={`font-medium select-text ${size.question}`}>
              <InlineRichText text={group.prompt} />
            </p>
          )}
          <p className={`mt-1 text-xs ${theme.mutedText}`} aria-live="polite">
            {chosen.length} of {limit} chosen
          </p>
          <div className="space-y-1.5 mt-2">
            {(group.options ?? []).map((opt) => {
              const { value } = parseOption(opt);
              const isChosen = chosen.some((c) => sameOption(c, value));
              const disabled = !isChosen && chosen.length >= limit;
              return (
                <label
                  key={opt}
                  className={`flex items-start gap-2.5 p-2.5 rounded-[4px] border transition-colors ${size.input} ${
                    isChosen ? `${theme.optionActive} font-medium` : theme.optionIdle
                  } ${disabled ? 'opacity-50 cursor-not-allowed' : 'cursor-pointer'}`}
                >
                  <input
                    type="checkbox"
                    checked={isChosen}
                    disabled={disabled}
                    onChange={() => toggle(value)}
                    className="w-3.5 h-3.5 mt-0.5 rounded-xs accent-[#0052cc] cursor-pointer shrink-0 disabled:cursor-not-allowed"
                  />
                  <span className="leading-snug">{opt}</span>
                </label>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
}

/** Older content: one question whose answer is a set of letters ("A, C"). */
function LegacyMultiChoiceItem({
  question,
  options,
  isActive,
  onFocusQuestion,
}: {
  question: QuestionItem;
  options: string[];
  isActive: boolean;
  onFocusQuestion: (n: number) => void;
}) {
  const answer = useExamStore((s) => s.answers[question.questionNumber] ?? '');
  const setAnswer = useExamStore((s) => s.setAnswer);
  const { theme, size } = useExamTheme();
  const selected = answer.split(',').map((s) => s.trim()).filter(Boolean);

  const toggle = (value: string) => {
    const next = selected.includes(value) ? selected.filter((v) => v !== value) : [...selected, value].sort();
    setAnswer(question.questionNumber, next.join(', '));
    onFocusQuestion(question.questionNumber);
  };

  return (
    <div
      id={`question-${question.questionNumber}`}
      className={`p-3 rounded-[4px] ${theme.card} ${isActive ? 'ring-1 ring-[#0052cc]' : ''}`}
    >
      <div className="flex items-start gap-3">
        <QuestionBadge label={question.questionNumber} isActive={isActive} />
        <div className="flex-1 min-w-0 pt-0.5">
          <p className={`font-medium select-text ${size.question}`}>
            <InlineRichText text={question.promptText} />
          </p>
          <div className="space-y-1.5 mt-2.5">
            {options.map((opt) => {
              const { value } = parseOption(opt);
              const isChosen = selected.includes(value);
              return (
                <label
                  key={opt}
                  className={`flex items-start gap-2.5 p-2.5 rounded-[4px] border cursor-pointer transition-colors ${size.input} ${
                    isChosen ? `${theme.optionActive} font-medium` : theme.optionIdle
                  }`}
                >
                  <input
                    type="checkbox"
                    checked={isChosen}
                    onChange={() => toggle(value)}
                    className="w-3.5 h-3.5 mt-0.5 rounded-xs accent-[#0052cc] cursor-pointer shrink-0"
                  />
                  <span className="leading-snug">{opt}</span>
                </label>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
}

/** Map or plan labelling: the image, then a grid of places against letters. */
function MapLabellingGroup({ group, currentQuestion, onFocusQuestion }: { group: ExamQuestionGroup } & QuestionFocusProps) {
  const numbers = useMemo(() => group.questions.map((q) => q.questionNumber), [group.questions]);
  const answers = useExamStore(useShallow((s) => numbers.map((n) => s.answers[n] ?? '')));
  const setAnswer = useExamStore((s) => s.setAnswer);
  const { theme, size } = useExamTheme();
  const letters = (group.options ?? []).map((o) => parseOption(o).value);

  return (
    <div className="space-y-3">
      {group.image && <GroupImage image={group.image} />}
      <div className="overflow-x-auto overscroll-x-contain">
        <table className={`border-collapse ${size.input}`}>
          <thead>
            <tr>
              <th className={`border px-2 py-1.5 ${theme.border}`} />
              {letters.map((l) => (
                <th key={l} className={`border px-2 py-1.5 font-bold w-9 text-center ${theme.border} ${theme.cardMuted}`}>
                  {l}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {group.questions.map((q, idx) => {
              const isActive = currentQuestion === q.questionNumber;
              return (
                <tr key={q.questionNumber} id={`question-${q.questionNumber}`} className={isActive ? theme.optionActive : ''}>
                  <th scope="row" className={`border px-2.5 py-1.5 text-left font-medium ${theme.border}`}>
                    <span className="inline-flex items-center gap-2">
                      <span className="font-bold tabular-nums">{q.questionNumber}</span>
                      <InlineRichText text={q.promptText} />
                    </span>
                  </th>
                  {letters.map((l) => (
                    <td key={l} className={`border text-center ${theme.border}`}>
                      <input
                        type="radio"
                        name={`q-${q.questionNumber}`}
                        aria-label={`Question ${q.questionNumber}: ${l}`}
                        checked={sameOption(answers[idx], l)}
                        onChange={() => {
                          setAnswer(q.questionNumber, l);
                          onFocusQuestion(q.questionNumber);
                        }}
                        className="w-3.5 h-3.5 accent-[#0052cc] cursor-pointer"
                      />
                    </td>
                  ))}
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
}

function GroupImage({ image, children }: { image: { src: string; alt: string }; children?: React.ReactNode }) {
  const { theme } = useExamTheme();
  return (
    <div className={`relative w-full max-w-2xl rounded-[4px] border overflow-hidden bg-white ${theme.border}`}>
      {/* Content images come from admin uploads on any host, so next/image's domain list can't be used. */}
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src={image.src} alt={image.alt} className="block w-full h-auto select-none" draggable={false} />
      {children}
    </div>
  );
}

/** Diagram labelling: gaps placed on the diagram, or listed under it. */
function DiagramGroup({ group, currentQuestion, onFocusQuestion }: { group: ExamQuestionGroup } & QuestionFocusProps) {
  const { size } = useExamTheme();
  const placed = group.questions.every((q) => q.position);
  return (
    <div className="space-y-3">
      {group.image && (
        <GroupImage image={group.image}>
          {placed &&
            group.questions.map((q) => (
              <span
                key={q.questionNumber}
                className="absolute -translate-x-1/2 -translate-y-1/2"
                style={{ left: `${q.position!.x}%`, top: `${q.position!.y}%` }}
              >
                <TextGap
                  questionNumber={q.questionNumber}
                  isActive={currentQuestion === q.questionNumber}
                  onFocusQuestion={onFocusQuestion}
                />
              </span>
            ))}
        </GroupImage>
      )}
      {!placed && (
        <div className={`space-y-2 ${size.question}`}>
          {group.questions.map((q) => (
            <TypedItem key={q.questionNumber} question={q} currentQuestion={currentQuestion} onFocusQuestion={onFocusQuestion} />
          ))}
        </div>
      )}
    </div>
  );
}

/** A sentence with an inline gap, or a short-answer question with a box under it. */
function TypedItem({ question, currentQuestion, onFocusQuestion }: { question: QuestionItem } & QuestionFocusProps) {
  const { size } = useExamTheme();
  const isActive = currentQuestion === question.questionNumber;
  const gap = (n: number) => (
    <TextGap questionNumber={n} isActive={currentQuestion === n} onFocusQuestion={onFocusQuestion} />
  );
  if (hasGap(question.promptText)) {
    return (
      <p className={`leading-loose select-text ${size.question}`}>
        <TextWithGaps text={question.promptText} renderGap={gap} fallbackQuestion={question.questionNumber} />
      </p>
    );
  }
  return (
    <div className={size.question}>
      <p className="select-text">
        <span className="mr-2 font-bold tabular-nums">{question.questionNumber}</span>
        <InlineRichText text={question.promptText} />
      </p>
      <TextGap questionNumber={question.questionNumber} isActive={isActive} onFocusQuestion={onFocusQuestion} block />
    </div>
  );
}

function GroupBody({ group, currentQuestion, onFocusQuestion }: { group: ExamQuestionGroup } & QuestionFocusProps) {
  const focus = { currentQuestion, onFocusQuestion };

  if (group.category === 'TFNG' || group.category === 'YNNG') {
    const values = group.category === 'TFNG' ? ['TRUE', 'FALSE', 'NOT GIVEN'] : ['YES', 'NO', 'NOT GIVEN'];
    return (
      <div className="space-y-2.5">
        {group.questions.map((q) => (
          <JudgementItem
            key={q.questionNumber}
            question={q}
            values={values}
            isActive={currentQuestion === q.questionNumber}
            onFocusQuestion={onFocusQuestion}
          />
        ))}
      </div>
    );
  }

  if (group.category === 'MCQ_MULTIPLE') {
    if (group.questions.length > 1) return <ChooseSeveralGroup group={group} {...focus} />;
    return (
      <div className="space-y-2.5">
        {group.questions.map((q) => (
          <LegacyMultiChoiceItem
            key={q.questionNumber}
            question={q}
            options={q.options ?? group.options ?? []}
            isActive={currentQuestion === q.questionNumber}
            onFocusQuestion={onFocusQuestion}
          />
        ))}
      </div>
    );
  }

  if (group.category === 'MCQ_SINGLE') {
    return (
      <div className="space-y-2.5">
        {group.questions.map((q) => (
          <SingleChoiceItem
            key={q.questionNumber}
            question={q}
            options={q.options ?? group.options ?? []}
            isActive={currentQuestion === q.questionNumber}
            onFocusQuestion={onFocusQuestion}
          />
        ))}
      </div>
    );
  }

  if (group.category === 'MAP_LABELLING') return <MapLabellingGroup group={group} {...focus} />;
  if (MATCHING_TYPES.has(group.category)) return <MatchingGroup group={group} {...focus} />;
  if (group.category === 'DIAGRAM_LABELLING') return <DiagramGroup group={group} {...focus} />;

  // Typed answers
  if (group.layout) {
    return (
      <CompletionLayoutView
        layout={group.layout}
        renderGap={(n) => (
          <TextGap questionNumber={n} isActive={currentQuestion === n} onFocusQuestion={onFocusQuestion} />
        )}
      />
    );
  }
  return (
    <div className="space-y-3">
      {group.questions.map((q) => (
        <TypedItem key={q.questionNumber} question={q} {...focus} />
      ))}
    </div>
  );
}

/** A block of questions with its "Questions 1–7" heading and instructions. */
export const QuestionGroupView = React.memo(function QuestionGroupView({
  group,
  currentQuestion,
  onFocusQuestion,
}: { group: ExamQuestionGroup } & QuestionFocusProps) {
  const { theme, size } = useExamTheme();
  // Only re-render for focus changes inside this group.
  const inGroup = currentQuestion >= group.firstQuestion && currentQuestion <= group.lastQuestion;
  const activeQuestion = inGroup ? currentQuestion : -1;
  const isTyped = getAnswerMode(group.category) === 'typed';

  return (
    <section aria-label={group.heading} className="space-y-3">
      <header className={`space-y-1.5 ${size.question}`}>
        <h3 className="font-bold">{group.heading}</h3>
        <RichParagraphs text={group.instructions} className={theme.mutedText} />
      </header>
      <div className={isTyped && !group.layout ? `p-3.5 rounded-[4px] ${theme.card}` : ''}>
        <GroupBody group={group} currentQuestion={activeQuestion} onFocusQuestion={onFocusQuestion} />
      </div>
    </section>
  );
}, (prev, next) => {
  if (prev.group !== next.group || prev.onFocusQuestion !== next.onFocusQuestion) return false;
  const wasIn = prev.currentQuestion >= prev.group.firstQuestion && prev.currentQuestion <= prev.group.lastQuestion;
  const isIn = next.currentQuestion >= next.group.firstQuestion && next.currentQuestion <= next.group.lastQuestion;
  return !wasIn && !isIn;
});
