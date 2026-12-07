'use client';

import React, { useState } from 'react';
import { Badge } from '@/components/ui/badge';
import { Task1Chart } from '@/components/exam/Task1Chart';
import type { Task1Visual } from '@/lib/writing-content';
import { cn } from 'cn';

const PROMPT =
  'The graph below shows the average amount of beef, chicken and fish eaten per person per week in a European country between 1980 and 2020.';

const VISUAL: Task1Visual = {
  kind: 'line',
  title: 'Average weekly consumption per person (grams), 1980–2020',
  unit: 'grams',
  max: 300,
  xLabels: ['1980', '1985', '1990', '1995', '2000', '2005', '2010', '2015', '2020'],
  series: [
    { name: 'Beef', values: [220, 212, 203, 192, 180, 152, 128, 112, 100] },
    { name: 'Chicken', values: [150, 157, 165, 172, 180, 195, 215, 235, 250] },
    { name: 'Fish', values: [55, 52, 58, 54, 60, 56, 53, 58, 57] },
  ],
};

const PARAGRAPHS = [
  {
    name: 'Introduction',
    badge: 'Paraphrase the prompt',
    text: 'The line graph compares how much beef, chicken and fish people in a European country ate each week, on average, over the forty years from 1980 to 2020.',
    note: 'Rewords the prompt ("compares how much … people ate" for "shows the average amount … eaten"; "over the forty years from" for "between") without copying it, and adds no data.',
  },
  {
    name: 'Overview',
    badge: 'Main trends, no numbers',
    text: 'Overall, chicken consumption rose steadily throughout the period and replaced beef as the most popular of the three foods, while beef consumption fell sharply. Fish was eaten in much smaller quantities, and the amount hardly changed.',
    note: 'Covers all three main trends (chicken up, beef down, fish stable) and the key change in ranking, with no figures. A clear overview of the main trends is required for Task Achievement at Band 7 and above.',
  },
  {
    name: 'Body 1',
    badge: 'Data with accurate prepositions',
    text: 'In 1980, beef was by far the most popular, at about 220 grams per person per week, compared with around 150 grams of chicken. Beef consumption fell gradually over the next twenty years, to about 180 grams in 2000, and then dropped more quickly, reaching around 100 grams by 2020.',
    note: 'Gives the starting point, the change and the end point, with "at about 220 grams", "fell … to about 180 grams" and "reaching around 100 grams by 2020". "About" and "around" are right because the values are read from a graph.',
  },
  {
    name: 'Body 2',
    badge: 'Comparison and contrast',
    text: 'Chicken consumption, by contrast, rose throughout the period. It overtook beef in about 2000, when both stood at roughly 180 grams, and continued to climb to 250 grams by 2020. Fish consumption, meanwhile, stayed between 50 and 60 grams per week for the whole forty years.',
    note: 'Highlights the point where the lines cross ("overtook beef in about 2000, when both stood at roughly 180 grams") and describes the flat line simply and exactly ("stayed between 50 and 60 grams").',
  },
];

function countWords(text: string): number {
  return text.trim().split(/\s+/).filter(Boolean).length;
}

export default function Wt1ReportDeconstructorLab() {
  const [selected, setSelected] = useState(0);
  const total = PARAGRAPHS.reduce((sum, p) => sum + countWords(p.text), 0);
  const para = PARAGRAPHS[selected];

  return (
    <div className="space-y-4">
      <div className="space-y-2 rounded-xl border border-border bg-surface p-4">
        <span className="font-mono text-[11px] uppercase tracking-wider text-muted-foreground">The task</span>
        <p className="text-sm leading-relaxed text-foreground">
          {PROMPT} Summarise the information by selecting and reporting the main features, and make comparisons where
          relevant. Write at least 150 words.
        </p>
        <Task1Chart visual={VISUAL} />
      </div>

      <div className="flex flex-wrap items-center gap-2">
        {PARAGRAPHS.map((p, idx) => (
          <button
            key={p.name}
            type="button"
            onClick={() => setSelected(idx)}
            className={cn(
              'px-3 py-1.5 rounded-lg text-xs font-medium border transition-colors cursor-pointer',
              selected === idx
                ? 'bg-primary text-primary-foreground border-primary'
                : 'bg-surface border-border text-muted-foreground hover:text-foreground'
            )}
          >
            {p.name}
          </button>
        ))}
        <span className="ml-auto font-mono text-[11px] tabular-nums text-muted-foreground">
          Model answer: {total} words
        </span>
      </div>

      <div className="p-5 rounded-xl border border-border bg-surface space-y-3">
        <div className="flex items-center justify-between gap-2">
          <span className="text-xs font-semibold text-foreground">
            {para.name} ({countWords(para.text)} words)
          </span>
          <Badge variant="info">{para.badge}</Badge>
        </div>
        <p className="text-sm text-foreground leading-relaxed font-serif bg-background p-4 rounded-lg border border-border">
          {para.text}
        </p>
        <div className="p-3 rounded-lg bg-emerald-500/10 border border-emerald-500/20 text-xs text-emerald-700 dark:text-emerald-300 leading-relaxed">
          <strong>Why it works:</strong> {para.note}
        </div>
      </div>

      <p className="text-[11px] leading-relaxed text-muted-foreground">
        This model shows structure and language for a line graph. It was written for teaching and has not been scored by
        an IELTS examiner.
      </p>
    </div>
  );
}
