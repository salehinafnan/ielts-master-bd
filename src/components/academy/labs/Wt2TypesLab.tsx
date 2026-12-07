'use client';

import React, { useState } from 'react';
import { CheckCircle2, XCircle } from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { cn } from 'cn';
import { ESSAY_TYPE_LABELS, type EssayType } from '@/lib/writing-content';

interface TypeItem {
  prompt: string;
  type: EssayType;
  /** Every part of the question the essay must answer. */
  mustAnswer: string[];
  plan: string[];
}

const ITEMS: TypeItem[] = [
  {
    prompt:
      'Some people think that governments should spend more money on public transport, while others believe that building new roads is more important. Discuss both these views and give your own opinion.',
    type: 'discussion',
    mustAnswer: ['the case for public transport', 'the case for roads', 'your own opinion'],
    plan: [
      'Introduction: paraphrase the two views and state your opinion.',
      'Body 1: why some people want more spending on public transport.',
      'Body 2: why others think new roads matter more.',
      'Conclusion: your opinion again, with the main reason. (Your view can also have its own body paragraph.)',
    ],
  },
  {
    prompt:
      'Many young people now spend several hours a day on social media. What problems does this cause, and what can be done to reduce them?',
    type: 'problem_solution',
    mustAnswer: ['the problems', 'solutions to those problems'],
    plan: [
      'Introduction: paraphrase the situation and say you will cover problems and solutions.',
      'Body 1: two problems, e.g. less sleep and anxiety caused by comparing themselves with others.',
      'Body 2: a solution for each problem you named, e.g. phone-free bedrooms; lessons on how social media is designed.',
      'Conclusion: summarise the main problem and the most practical solution.',
    ],
  },
  {
    prompt:
      'In some countries, more and more people are choosing to live alone. Do the advantages of this outweigh the disadvantages?',
    type: 'advantages_disadvantages',
    mustAnswer: ['the advantages', 'the disadvantages', 'a judgement: which is greater'],
    plan: [
      'Introduction: say clearly whether the advantages outweigh the disadvantages.',
      'Body 1: the advantages, e.g. independence and freedom to organise your own life.',
      'Body 2: the disadvantages, e.g. loneliness and higher living costs per person.',
      'Conclusion: repeat your judgement and the deciding reason.',
    ],
  },
  {
    prompt: 'Some people believe that university education should be free for everyone. To what extent do you agree or disagree?',
    type: 'opinion',
    mustAnswer: ['your position, held all the way through'],
    plan: [
      'Introduction: state your position: agree, disagree, or partly agree.',
      'Body 1 and Body 2: one main reason in each, explained and supported with an example.',
      'If you partly agree: one paragraph for each side, with your overall view clear from the start.',
      'Conclusion: the same position, in different words.',
    ],
  },
  {
    prompt: 'Many people now prefer to shop online rather than in shops. Why is this the case? Is this a positive or negative development?',
    type: 'two_part',
    mustAnswer: ['why people prefer online shopping', 'whether this is positive or negative'],
    plan: [
      'Introduction: paraphrase the trend and give a short answer to both questions.',
      'Body 1: the reasons, e.g. convenience, lower prices and wider choice.',
      'Body 2: your view, positive or negative, and why, e.g. good for shoppers but harmful to town centres.',
      'Conclusion: both answers, briefly.',
    ],
  },
];

const TYPES = Object.keys(ESSAY_TYPE_LABELS) as EssayType[];

export default function Wt2QuestionTypeLab() {
  const [answers, setAnswers] = useState<Record<number, EssayType>>({});
  const score = ITEMS.filter((item, idx) => answers[idx] === item.type).length;
  const done = Object.keys(answers).length;

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between text-xs text-muted-foreground">
        <span>Choose the type of each question. The plan appears once you choose.</span>
        <span className="font-mono tabular-nums">
          {score}/{done} correct
        </span>
      </div>

      {ITEMS.map((item, idx) => {
        const chosen = answers[idx];
        const isRight = chosen === item.type;
        return (
          <div key={idx} className="rounded-xl border border-border bg-surface p-4 sm:p-5 space-y-3">
            <p className="text-sm leading-relaxed text-foreground font-serif">
              <span className="font-sans font-semibold mr-1.5">{idx + 1}.</span>
              {item.prompt}
            </p>
            <div className="flex flex-wrap gap-2">
              {TYPES.map((type) => (
                <button
                  key={type}
                  type="button"
                  onClick={() => setAnswers((prev) => ({ ...prev, [idx]: type }))}
                  className={cn(
                    'rounded-lg border px-2.5 py-1.5 text-xs font-medium transition-colors cursor-pointer',
                    chosen === type
                      ? isRight
                        ? 'border-emerald-500 bg-emerald-500/15 text-emerald-800 dark:text-emerald-200'
                        : 'border-rose-500 bg-rose-500/10 text-rose-700 dark:text-rose-300'
                      : 'border-border bg-background text-muted-foreground hover:text-foreground'
                  )}
                >
                  {ESSAY_TYPE_LABELS[type]}
                </button>
              ))}
            </div>

            {chosen && (
              <div className="space-y-2 rounded-lg border border-border bg-background p-3 text-xs">
                <div className="flex items-center gap-2">
                  {isRight ? (
                    <CheckCircle2 className="h-4 w-4 text-emerald-600" />
                  ) : (
                    <XCircle className="h-4 w-4 text-rose-600" />
                  )}
                  <span className="font-semibold text-foreground">
                    {isRight ? 'Correct' : 'Not quite'}: {ESSAY_TYPE_LABELS[item.type]}
                  </span>
                </div>
                <div className="flex flex-wrap items-center gap-1.5">
                  <span className="text-muted-foreground">Must answer:</span>
                  {item.mustAnswer.map((part) => (
                    <Badge key={part} variant="outline">
                      {part}
                    </Badge>
                  ))}
                </div>
                <ol className="list-decimal space-y-1 pl-4 text-muted-foreground">
                  {item.plan.map((line) => (
                    <li key={line}>{line}</li>
                  ))}
                </ol>
              </div>
            )}
          </div>
        );
      })}
    </div>
  );
}
