'use client';

import React, { useState } from 'react';
import { Badge } from '@/components/ui/badge';
import { cn } from 'cn';

export default function Wt1ReportDeconstructorLab() {
  const [selectedPara, setSelectedPara] = useState<number>(1);

  const paragraphs = [
    {
      num: 1,
      label: 'Paragraph 1: Introduction (29 words)',
      badge: 'Paraphrase Prompt',
      text: 'The line graph illustrates the weekly per capita intake of three varieties of meat—beef, chicken, and fish—in a European nation over a 40-year period from 1980 to 2020.',
      examinerNote:
        'Swaps "consumption" for "weekly per capita intake" and "between 1980 and 2020" for "over a 40-year period from 1980 to 2020".',
    },
    {
      num: 2,
      label: 'Paragraph 2: The Overview (46 words — CRITICAL)',
      badge: 'Zero Numbers Rule',
      text: 'Overall, it is readily apparent that chicken experienced significant growth over the period, eventually replacing beef as the most consumed meat. In stark contrast, beef consumption witnessed a precipitous decline, while fish intake remained remarkably stable at comparatively low levels throughout the timeline.',
      examinerNote:
        'Secures Band 8+ Task Achievement by summarizing all 3 macro trajectories (chicken rose, beef fell, fish stayed flat) without quoting a single number.',
    },
    {
      num: 3,
      label: 'Paragraph 3: Body 1 — Dominant & Declining Trend (47 words)',
      badge: 'Exact Data + Prepositions',
      text: 'In 1980, beef was by far the most popular protein source, standing at approximately 220 grams per person per week, compared to roughly 150 grams for chicken. Over the subsequent two decades, beef consumption declined steadily before plummeting to a low of approximately 100 grams by 2020.',
      examinerNote:
        'Uses high-precision prepositions: "standing at 220 grams", "compared to 150 grams", "plummeting to a low of 100 grams".',
    },
    {
      num: 4,
      label: 'Paragraph 4: Body 2 — Overtaking & Stable Trends (56 words)',
      badge: 'Complex Comparison',
      text: 'Conversely, the figures for chicken saw an uninterrupted upward trajectory. Chicken overtook beef around the turn of the millennium at roughly 180 grams, continuing its ascent to reach a peak of 250 grams per person weekly at the close of the period. Throughout this duration, fish consumption demonstrated minimal variation, fluctuating narrowly between 50 and 60 grams per week.',
      examinerNote:
        'Highlights the intersection point ("overtook beef... at roughly 180 grams") and pairs "fluctuating narrowly between 50 and 60 grams".',
    },
  ];

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap gap-2">
        {paragraphs.map((p) => (
          <button
            key={p.num}
            type="button"
            onClick={() => setSelectedPara(p.num)}
            className={cn(
              'px-3 py-1.5 rounded-lg text-xs font-medium border transition-colors cursor-pointer',
              selectedPara === p.num
                ? 'bg-primary text-primary-foreground border-primary'
                : 'bg-surface border-border text-muted-foreground hover:text-foreground'
            )}
          >
            Paragraph {p.num}
          </button>
        ))}
      </div>

      {paragraphs
        .filter((p) => p.num === selectedPara)
        .map((p) => (
          <div
            key={p.num}
            className="p-5 rounded-xl border border-border bg-surface space-y-3"
          >
            <div className="flex items-center justify-between gap-2">
              <span className="text-xs font-semibold text-foreground">{p.label}</span>
              <Badge variant="info">{p.badge}</Badge>
            </div>
            <p className="text-sm text-foreground leading-relaxed font-serif bg-background p-4 rounded-lg border border-border">
              {p.text}
            </p>
            <div className="p-3 rounded-lg bg-emerald-500/10 border border-emerald-500/20 text-xs text-emerald-700 dark:text-emerald-300 leading-relaxed">
              <strong>Examiner Analysis:</strong> {p.examinerNote}
            </div>
          </div>
        ))}
    </div>
  );
}
