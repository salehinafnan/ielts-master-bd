'use client';

import * as React from 'react';
import { Clock, Flag, Highlighter } from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Tilt } from '@/components/motion/Tilt';
import { cn } from 'cn';

const BLINDSPOT_ROWS = [
  {
    code: 'L1-ART',
    pattern: 'Zero-article omission before singular countables',
    example: '"Government should build bridge" -> "a bridge"',
    impact: '+0.5 GRA',
    severity: 'warning' as const,
  },
  {
    code: 'L1-LOC',
    pattern: 'Locative "-এ / -তে" preposition transfer',
    example: '"on Dhaka University" -> "at Dhaka University"',
    impact: '+0.5 LR',
    severity: 'warning' as const,
  },
  {
    code: 'L1-PHO',
    pattern: 'F, V & Z consonant clarity',
    example: '"ferry" vs "very" & "zero" sound drill',
    impact: 'Listening P1',
    severity: 'info' as const,
  },
  {
    code: 'CD-WPM',
    pattern: 'Keyboard throughput for 250+ word Task 2',
    example: '38 WPM sustained · 6m 20s revision buffer',
    impact: 'On Target',
    severity: 'success' as const,
  },
] as const;

export function HeroShowcaseTabs() {
  return (
    <div
      className="mx-auto mt-12 max-w-5xl animate-fade-up"
      style={{ '--i': 14 } as React.CSSProperties}
    >
      <Tabs defaultValue="simulator" className="gap-0">
        <Tilt max={3} className="rounded-xl">
          <div className="overflow-hidden rounded-xl border border-border bg-card shadow-sm">
            {/* Window Header + Mode Tabs */}
            <div className="flex flex-col gap-3 border-b border-border bg-surface px-4 py-3 sm:flex-row sm:items-center sm:justify-between">
              <div className="flex items-center gap-2">
                <span className="size-2.5 rounded-full bg-border" aria-hidden="true" />
                <span className="size-2.5 rounded-full bg-border" aria-hidden="true" />
                <span className="size-2.5 rounded-full bg-border" aria-hidden="true" />
                <span className="ml-2 font-mono text-[11px] text-muted-foreground">
                  ieltsmaster.bd / exam-suite
                </span>
              </div>

              <TabsList className="w-full sm:w-auto">
                <TabsTrigger value="simulator" className="text-xs">
                  Inspera Simulator
                </TabsTrigger>
                <TabsTrigger value="radar" className="text-xs">
                  Bangla L1 Radar
                </TabsTrigger>
                <TabsTrigger value="examiner" className="text-xs">
                  Examiner Diff
                </TabsTrigger>
              </TabsList>
            </div>

            <div className="bg-background p-3 sm:p-5">
              {/* Tab 1: High-Craft Inspera CD-IELTS Mock Preview */}
              <TabsContent value="simulator">
                <div className="overflow-hidden rounded-lg border border-[#d0d7de] bg-white text-[#111827] shadow-2xs">
                  {/* Inspera Exam Header */}
                  <div className="flex items-center justify-between border-b border-[#e5e7eb] bg-[#f8fafc] px-4 py-2 text-xs">
                    <div className="flex items-center gap-3">
                      <span className="font-semibold tracking-tight text-[#0f172a]">
                        IELTS Academic Reading
                      </span>
                      <span className="hidden rounded bg-[#e2e8f0] px-2 py-0.5 font-mono text-[11px] text-[#334155] sm:inline-block">
                        Part 1 · Questions 1–13
                      </span>
                    </div>
                    <div className="flex items-center gap-3 font-mono text-xs tabular-nums text-[#0f172a]">
                      <span className="inline-flex items-center gap-1 rounded border border-[#cbd5e1] bg-white px-2 py-0.5">
                        <Clock className="size-3 text-[#475569]" />
                        58:14 left
                      </span>
                      <span className="hidden sm:inline-flex items-center gap-1 rounded border border-[#cbd5e1] bg-white px-2 py-0.5 text-[11px] text-[#334155]">
                        <Highlighter className="size-3" />
                        Highlight · Note
                      </span>
                    </div>
                  </div>

                  {/* Split-pane Reading Preview */}
                  <div className="grid grid-cols-1 divide-y divide-[#e5e7eb] md:grid-cols-2 md:divide-x md:divide-y-0">
                    <div className="p-4 sm:p-5 text-left">
                      <p className="text-[11px] font-semibold uppercase tracking-wider text-[#64748b]">
                        Passage 1 · Urban Microclimates in Dhaka
                      </p>
                      <h3 className="mt-1.5 text-sm font-semibold text-[#0f172a]">
                        Passive Cooling &amp; Monsoon Canopy Architecture
                      </h3>
                      <p className="mt-2.5 text-xs leading-relaxed text-[#334155]">
                        While concrete densification elevated ambient evening temperatures by{' '}
                        <mark className="rounded-xs bg-[#fef08a] px-0.5 text-[#0f172a]">
                          3.4°C across central wards between 1998 and 2022
                        </mark>
                        , shaded courtyard typologies consistently retained cross-ventilation
                        velocities sufficient for nocturnal cooling.
                      </p>
                      <div className="mt-3 inline-flex items-center gap-1.5 rounded border border-[#fde047] bg-[#fefce8] px-2 py-1 text-[11px] text-[#713f12]">
                        <span>Note attached: Contrast between concrete vs courtyard trend</span>
                      </div>
                    </div>

                    <div className="p-4 sm:p-5 text-left bg-[#fcfcfd]">
                      <div className="flex items-center justify-between">
                        <span className="text-xs font-semibold text-[#0f172a]">
                          Question 2 · TRUE / FALSE / NOT GIVEN
                        </span>
                        <span className="inline-flex items-center gap-1 text-[11px] font-medium text-[#b45309]">
                          <Flag className="size-3" />
                          Review
                        </span>
                      </div>
                      <p className="mt-2 text-xs leading-relaxed text-[#334155]">
                        Shaded courtyard designs prevented evening heat retention less
                        effectively than modern concrete blocks.
                      </p>
                      <div className="mt-3 grid grid-cols-3 gap-2">
                        {['TRUE', 'FALSE', 'NOT GIVEN'].map((choice) => {
                          const selected = choice === 'FALSE';
                          return (
                            <div
                              key={choice}
                              className={cn(
                                'rounded border px-2 py-1.5 text-center text-[11px] font-medium',
                                selected
                                  ? 'border-[#0f172a] bg-[#0f172a] text-white'
                                  : 'border-[#cbd5e1] bg-white text-[#334155]'
                              )}
                            >
                              {choice}
                            </div>
                          );
                        })}
                      </div>
                    </div>
                  </div>

                  {/* Inspera Footer Number Strip */}
                  <div className="flex flex-wrap items-center justify-between gap-2 border-t border-[#e5e7eb] bg-[#f8fafc] px-4 py-2">
                    <div className="flex items-center gap-1 font-mono text-[11px] tabular-nums">
                      {[1, 2, 3, 4, 5, 6, 7, 8].map((num) => (
                        <span
                          key={num}
                          className={cn(
                            'inline-flex size-6 items-center justify-center rounded border text-[11px]',
                            num === 1
                              ? 'border-[#0f172a] bg-[#0f172a] text-white'
                              : num === 2
                                ? 'border-[#d97706] bg-[#fef3c7] text-[#92400e]'
                                : 'border-[#cbd5e1] bg-white text-[#475569]'
                          )}
                        >
                          {num}
                        </span>
                      ))}
                      <span className="px-1 text-[#64748b]">… 40</span>
                    </div>
                    <span className="text-[11px] text-[#64748b]">
                      1:1 Inspera light paper fidelity · Auto-saved every keystroke
                    </span>
                  </div>
                </div>
              </TabsContent>

              {/* Tab 2: Bangla L1 Radar Preview */}
              <TabsContent value="radar" className="p-4 sm:p-5">
                <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                  {BLINDSPOT_ROWS.map((row) => (
                    <div
                      key={row.code}
                      className="flex flex-col justify-between gap-2 rounded-lg border border-border bg-background p-4 text-left"
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span className="font-mono text-[11px] font-medium text-muted-foreground">
                          {row.code}
                        </span>
                        <Badge variant={row.severity} className="tabular-nums">
                          {row.impact}
                        </Badge>
                      </div>
                      <div>
                        <p className="text-sm font-medium text-foreground">{row.pattern}</p>
                        <p className="mt-1 font-mono text-xs text-muted-foreground">
                          {row.example}
                        </p>
                      </div>
                    </div>
                  ))}
                </div>
              </TabsContent>

              {/* Tab 3: Examiner Diff Preview */}
              <TabsContent value="examiner" className="p-4 sm:p-5">
                <div className="grid grid-cols-1 gap-4 md:grid-cols-12">
                  <div className="rounded-lg border border-border bg-background p-4 text-left md:col-span-8">
                    <div className="flex items-center justify-between border-b border-border pb-2.5">
                      <span className="font-mono text-[11px] font-medium text-muted-foreground">
                        TASK 2 · CLICHÉ &amp; GRAMMAR DIFF
                      </span>
                      <Badge variant="warning">Coach Cliché Detected</Badge>
                    </div>
                    <div className="mt-3 space-y-3 text-xs leading-relaxed">
                      <div className="rounded-md border border-rose-500/20 bg-rose-500/5 px-3 py-2 text-muted-foreground">
                        <span className="font-mono text-[10px] uppercase tracking-wider text-rose-600 dark:text-rose-400">
                          Original Draft
                        </span>
                        <p className="mt-1 text-foreground">
                          <span className="line-through text-rose-600 dark:text-rose-400">
                            Every coin has two sides, and in this day and age, a plethora of
                          </span>{' '}
                          commuters depend on private vehicles.
                        </p>
                      </div>
                      <div className="rounded-md border border-emerald-500/20 bg-emerald-500/5 px-3 py-2 text-muted-foreground">
                        <span className="font-mono text-[10px] uppercase tracking-wider text-emerald-600 dark:text-emerald-400">
                          Band 7.5+ Revision
                        </span>
                        <p className="mt-1 text-foreground">
                          Despite expanding metro lines, a growing proportion of urban commuters still rely on private cars due to fragmented feeder transit.
                        </p>
                      </div>
                    </div>
                  </div>

                  <div className="flex flex-col justify-between rounded-lg border border-border bg-background p-4 text-left md:col-span-4">
                    <div>
                      <span className="font-mono text-[11px] font-medium text-muted-foreground">
                        ESTIMATED BAND
                      </span>
                      <div className="mt-1 flex items-baseline gap-2">
                        <span className="font-mono text-3xl font-semibold tracking-tight tabular-nums text-foreground">
                          7.5
                        </span>
                        <span className="text-xs text-muted-foreground">Cambridge Rubric</span>
                      </div>
                    </div>
                    <div className="mt-4 space-y-2 border-t border-border pt-3 text-xs">
                      {[
                        ['Task Response', '7.5'],
                        ['Coherence & Cohesion', '7.5'],
                        ['Lexical Resource', '7.0'],
                        ['Grammar Range & Acc.', '7.5'],
                      ].map(([label, score]) => (
                        <div key={label} className="flex items-center justify-between">
                          <span className="text-muted-foreground">{label}</span>
                          <span className="font-mono font-medium tabular-nums text-foreground">
                            {score}
                          </span>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              </TabsContent>
            </div>
          </div>
        </Tilt>
      </Tabs>
    </div>
  );
}
