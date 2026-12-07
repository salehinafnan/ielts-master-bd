'use client';

import React, { useCallback, useMemo, useState } from 'react';
import { useShallow } from 'zustand/react/shallow';
import { X } from 'lucide-react';
import { useExamStore } from '@/store/useExamStore';
import { parseOption, type ExamQuestionGroup, type ParsedOption } from '@/lib/test-content';
import { CompletionLayoutView } from './CompletionLayoutView';
import { InlineRichText, QuestionBadge, useExamTheme, type QuestionFocusProps } from './shared';

const DRAG_TYPE = 'application/x-ielts-option';

/** Types where each option is used once, so a placed option leaves the list. */
const SINGLE_USE_TYPES = new Set(['MATCHING_HEADINGS', 'SENTENCE_ENDINGS', 'SUMMARY_WORD_LIST']);

const DEFAULT_LIST_TITLE: Record<string, string> = {
  MATCHING_HEADINGS: 'List of Headings',
  SENTENCE_ENDINGS: 'List of Endings',
  SUMMARY_WORD_LIST: 'List of Words',
};

interface DragPayload {
  value: string;
  /** Question number the option was dragged out of, if any. */
  from?: number;
}

function readPayload(e: React.DragEvent): DragPayload | null {
  try {
    const raw = e.dataTransfer.getData(DRAG_TYPE);
    if (raw) return JSON.parse(raw) as DragPayload;
  } catch {
    /* ignore malformed drag data */
  }
  const text = e.dataTransfer.getData('text/plain');
  return text ? { value: text } : null;
}

/**
 * Drag-and-drop matching, as in the computer-delivered test: drag an option
 * from the list into a gap, drag it back to remove it, or (keyboard and touch)
 * select an option and then a gap.
 */
export function MatchingGroup({ group, currentQuestion, onFocusQuestion }: { group: ExamQuestionGroup } & QuestionFocusProps) {
  const { theme, size } = useExamTheme();
  const options = useMemo<ParsedOption[]>(() => (group.options ?? []).map(parseOption), [group.options]);
  const numbers = useMemo(() => group.questions.map((q) => q.questionNumber), [group.questions]);
  const answers = useExamStore(useShallow((s) => numbers.map((n) => s.answers[n] ?? '')));
  const setAnswer = useExamStore((s) => s.setAnswer);

  const [armed, setArmed] = useState<string | null>(null);
  const [dragTarget, setDragTarget] = useState<number | 'list' | null>(null);

  const singleUse = !group.optionsReusable && SINGLE_USE_TYPES.has(group.category);
  const inlineGaps = group.category === 'SUMMARY_WORD_LIST' && Boolean(group.layout);

  const findOption = useCallback(
    (value: string) => options.find((o) => o.value.toLowerCase() === value.trim().toLowerCase()),
    [options]
  );

  const usedValues = new Set(answers.filter(Boolean).map((v) => v.trim().toLowerCase()));
  const listOptions = singleUse ? options.filter((o) => !usedValues.has(o.value.toLowerCase())) : options;

  const place = (questionNumber: number, value: string, from?: number) => {
    if (from !== undefined && from !== questionNumber) setAnswer(from, '');
    if (singleUse) {
      numbers.forEach((n, i) => {
        if (n !== questionNumber && n !== from && answers[i].trim().toLowerCase() === value.toLowerCase()) {
          setAnswer(n, '');
        }
      });
    }
    setAnswer(questionNumber, value);
    onFocusQuestion(questionNumber);
  };

  const clear = (questionNumber: number) => setAnswer(questionNumber, '');

  const startDrag = (e: React.DragEvent, value: string, from?: number) => {
    const payload: DragPayload = { value, from };
    e.dataTransfer.setData(DRAG_TYPE, JSON.stringify(payload));
    e.dataTransfer.setData('text/plain', value);
    e.dataTransfer.effectAllowed = 'move';
    setArmed(null);
  };

  const dropOnGap = (e: React.DragEvent, questionNumber: number) => {
    e.preventDefault();
    setDragTarget(null);
    const payload = readPayload(e);
    if (!payload || !findOption(payload.value)) return;
    if (payload.from === questionNumber) return;
    place(questionNumber, findOption(payload.value)!.value, payload.from);
  };

  const dropOnList = (e: React.DragEvent) => {
    e.preventDefault();
    setDragTarget(null);
    const payload = readPayload(e);
    if (payload?.from !== undefined) clear(payload.from);
  };

  const activateGap = (questionNumber: number) => {
    if (armed) {
      place(questionNumber, armed);
      setArmed(null);
    } else {
      onFocusQuestion(questionNumber);
    }
  };

  const renderGap = (questionNumber: number, inline: boolean) => {
    const idx = numbers.indexOf(questionNumber);
    if (idx === -1) return <span className="font-bold">[{questionNumber}]</span>;
    const value = answers[idx];
    const option = value ? findOption(value) : undefined;
    const isActive = currentQuestion === questionNumber;
    const isTarget = dragTarget === questionNumber;
    const shown = option ? (inline ? option.text : option.label) : value;

    return (
      <span className={`${inline ? 'mx-1 inline-flex align-baseline' : 'flex w-full'} items-stretch gap-1`}>
        <span
          id={`question-${questionNumber}`}
          role="button"
          tabIndex={0}
          aria-label={
            shown
              ? `Question ${questionNumber}: ${shown}`
              : `Question ${questionNumber}: empty. Drop an option here${armed ? ', or press Enter to place the selected option' : ''}.`
          }
          onClick={() => activateGap(questionNumber)}
          onKeyDown={(e) => {
            if (e.key === 'Enter' || e.key === ' ') {
              e.preventDefault();
              activateGap(questionNumber);
            } else if ((e.key === 'Delete' || e.key === 'Backspace') && value) {
              e.preventDefault();
              clear(questionNumber);
            }
          }}
          onDragOver={(e) => {
            e.preventDefault();
            e.dataTransfer.dropEffect = 'move';
            if (dragTarget !== questionNumber) setDragTarget(questionNumber);
          }}
          onDragLeave={() => setDragTarget(null)}
          onDrop={(e) => dropOnGap(e, questionNumber)}
          className={`${inline ? 'min-w-28 justify-center' : 'flex-1 min-h-9'} inline-flex items-center gap-2 px-2.5 py-1 rounded-[3px] border cursor-pointer transition-colors ${
            size.input
          } ${
            shown ? `${theme.optionActive} border-solid` : `${theme.optionIdle} border-dashed`
          } ${isActive || isTarget ? 'ring-2 ring-[#0052cc]/40' : ''} ${armed && !shown ? 'border-[#0052cc]' : ''}`}
        >
          {shown ? (
            <span
              draggable
              onDragStart={(e) => startDrag(e, option ? option.value : value, questionNumber)}
              onDragEnd={() => setDragTarget(null)}
              className="cursor-grab active:cursor-grabbing leading-snug"
            >
              {shown}
            </span>
          ) : (
            <span className="font-bold opacity-70 tabular-nums">{questionNumber}</span>
          )}
        </span>
        {shown && (
          <button
            type="button"
            onClick={() => clear(questionNumber)}
            aria-label={`Clear answer to question ${questionNumber}`}
            className={`shrink-0 px-1 rounded-[3px] cursor-pointer ${theme.mutedText} hover:text-rose-600`}
          >
            <X className="w-3.5 h-3.5" />
          </button>
        )}
      </span>
    );
  };

  const optionList = (
    <div
      onDragOver={(e) => {
        e.preventDefault();
        if (dragTarget !== 'list') setDragTarget('list');
      }}
      onDragLeave={() => setDragTarget(null)}
      onDrop={dropOnList}
      className={`rounded-[4px] border p-3 sm:p-4 ${theme.border} ${theme.cardMuted} ${
        dragTarget === 'list' ? 'ring-2 ring-[#0052cc]/30' : ''
      }`}
    >
      <h4 className={`mb-2 font-bold ${size.question}`}>
        <InlineRichText text={group.title ?? DEFAULT_LIST_TITLE[group.category] ?? 'List of Options'} />
      </h4>
      <div className={`flex ${inlineGaps ? 'flex-row flex-wrap' : 'flex-col'} gap-1.5`}>
        {listOptions.map((opt) => {
          const isArmed = armed === opt.value;
          return (
            <div
              key={opt.value}
              role="button"
              tabIndex={0}
              draggable
              aria-pressed={isArmed}
              onDragStart={(e) => startDrag(e, opt.value)}
              onDragEnd={() => setDragTarget(null)}
              onClick={() => setArmed(isArmed ? null : opt.value)}
              onKeyDown={(e) => {
                if (e.key === 'Enter' || e.key === ' ') {
                  e.preventDefault();
                  setArmed(isArmed ? null : opt.value);
                } else if (e.key === 'Escape') {
                  setArmed(null);
                }
              }}
              className={`px-2.5 py-1.5 rounded-[3px] border cursor-grab active:cursor-grabbing leading-snug transition-colors ${
                size.input
              } ${isArmed ? `${theme.optionActive} font-semibold` : theme.optionIdle}`}
            >
              {opt.label}
            </div>
          );
        })}
        {listOptions.length === 0 && (
          <p className={`text-xs italic ${theme.mutedText}`}>All options have been placed.</p>
        )}
      </div>
      <p className={`mt-2 text-[11px] ${theme.mutedText}`}>
        Drag an option into a gap, or select an option and then a gap. Drag it back here to remove it.
      </p>
    </div>
  );

  if (inlineGaps && group.layout) {
    return (
      <div className="space-y-3">
        <CompletionLayoutView layout={group.layout} renderGap={(n) => renderGap(n, true)} />
        {optionList}
      </div>
    );
  }

  const rows = (
    <div className="space-y-2">
      {group.questions.map((q) => {
        const isActive = currentQuestion === q.questionNumber;
        const stacked = q.promptText.length > 40;
        return (
          <div
            key={q.questionNumber}
            className={`flex gap-2 ${stacked ? 'flex-col' : 'flex-col sm:flex-row sm:items-center'}`}
          >
            <div className={`flex items-start gap-2.5 ${stacked ? '' : 'sm:w-44 sm:shrink-0'}`}>
              <QuestionBadge label={q.questionNumber} isActive={isActive} />
              <span className={`pt-0.5 select-text ${size.question}`}>
                <InlineRichText text={q.promptText} />
              </span>
            </div>
            <div className={`flex-1 min-w-0 ${stacked ? 'pl-9' : ''}`}>{renderGap(q.questionNumber, false)}</div>
          </div>
        );
      })}
    </div>
  );

  return group.category === 'MATCHING_HEADINGS' ? (
    <div className="space-y-4">
      {optionList}
      {rows}
    </div>
  ) : (
    <div className="space-y-4">
      {rows}
      {optionList}
    </div>
  );
}
