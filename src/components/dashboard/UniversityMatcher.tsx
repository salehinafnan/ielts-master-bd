'use client';

import React, { useEffect, useState, useMemo } from 'react';
import { createClient } from '@/lib/supabase/client';
import { Card } from '@/components/ui/card';
import { Badge, BadgeProps } from '@/components/ui/badge';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
} from '@/components/ui/select';
import {
  GraduationCap,
  CheckCircle2,
  AlertCircle,
  Loader2,
} from 'lucide-react';

interface University {
  id: string;
  name: string;
  country: string;
  min_overall_band: number;
  min_listening: number;
  min_reading: number;
  min_writing: number;
  min_speaking: number;
}

const FALLBACK_UNIVERSITIES: University[] = [
  {
    id: '1',
    name: 'University of Toronto',
    country: 'Canada',
    min_overall_band: 6.5,
    min_listening: 6.0,
    min_reading: 6.0,
    min_writing: 6.0,
    min_speaking: 6.0,
  },
  {
    id: '2',
    name: 'Monash University',
    country: 'Australia',
    min_overall_band: 6.5,
    min_listening: 6.0,
    min_reading: 6.0,
    min_writing: 6.0,
    min_speaking: 6.0,
  },
  {
    id: '3',
    name: 'TU Munich (TUM)',
    country: 'Germany',
    min_overall_band: 6.5,
    min_listening: 6.0,
    min_reading: 6.0,
    min_writing: 6.0,
    min_speaking: 6.0,
  },
  {
    id: '4',
    name: 'University of Manchester',
    country: 'UK',
    min_overall_band: 7.0,
    min_listening: 6.5,
    min_reading: 6.5,
    min_writing: 6.5,
    min_speaking: 6.5,
  },
  {
    id: '5',
    name: 'Arizona State University',
    country: 'USA',
    min_overall_band: 6.5,
    min_listening: 6.0,
    min_reading: 6.0,
    min_writing: 6.0,
    min_speaking: 6.0,
  },
];

function roundIeltsBand(val: number): number {
  const base = Math.floor(val);
  const frac = val - base;
  if (frac < 0.25) return base;
  if (frac < 0.75) return base + 0.5;
  return base + 1.0;
}

export default function UniversityMatcher() {
  const [universities, setUniversities] = useState<University[]>([]);
  const [selectedUniId, setSelectedUniId] = useState<string>('');
  const [loading, setLoading] = useState(true);
  const [userId, setUserId] = useState<string | null>(null);

  const [moduleScores, setModuleScores] = useState<{
    listening: number | null;
    reading: number | null;
    writing: number | null;
    speaking: number | null;
    overall: number | null;
  }>({
    listening: null,
    reading: null,
    writing: null,
    speaking: null,
    overall: null,
  });

  useEffect(() => {
    async function loadData() {
      try {
        setLoading(true);
        const supabase = createClient();
        const {
          data: { user },
        } = await supabase.auth.getUser();

        if (user) {
          setUserId(user.id);
        }

        const { data: uniData } = await supabase
          .from('universities')
          .select('*')
          .order('name', { ascending: true });

        const list =
          uniData && uniData.length > 0 ? (uniData as University[]) : FALLBACK_UNIVERSITIES;
        setUniversities(list);

        let targetId = list[0]?.id;

        if (user) {
          const { data: prof } = await supabase
            .from('profiles')
            .select('target_university_id')
            .eq('id', user.id)
            .maybeSingle();

          if (prof?.target_university_id && list.some((u) => u.id === prof.target_university_id)) {
            targetId = prof.target_university_id;
          }
        }
        setSelectedUniId(targetId);

        if (user) {
          const { data: attempts } = await supabase
            .from('test_attempts')
            .select('module_type, band_score, completed_at')
            .eq('user_id', user.id)
            .order('completed_at', { ascending: false });

          if (attempts && attempts.length > 0) {
            const grouped: Record<string, number[]> = {
              listening: [],
              reading: [],
              writing: [],
              speaking: [],
            };

            for (const att of attempts) {
              const mod = (att.module_type || '').toLowerCase();
              if (grouped[mod] && grouped[mod].length < 3 && typeof att.band_score === 'number') {
                grouped[mod].push(Number(att.band_score));
              }
            }

            const calcAvg = (arr: number[]): number | null => {
              if (arr.length === 0) return null;
              const avg = arr.reduce((a, b) => a + b, 0) / arr.length;
              return roundIeltsBand(avg);
            };

            const lScore = calcAvg(grouped.listening);
            const rScore = calcAvg(grouped.reading);
            const wScore = calcAvg(grouped.writing);
            const sScore = calcAvg(grouped.speaking);

            const valid = [lScore, rScore, wScore, sScore].filter((v): v is number => v !== null);
            const oScore =
              valid.length > 0
                ? roundIeltsBand(valid.reduce((a, b) => a + b, 0) / valid.length)
                : null;

            setModuleScores({
              listening: lScore,
              reading: rScore,
              writing: wScore,
              speaking: sScore,
              overall: oScore,
            });
          }
        }
      } catch (err) {
        console.error('Error loading university matcher:', err);
      } finally {
        setLoading(false);
      }
    }

    loadData();
  }, []);

  const selectedUniversity = useMemo(() => {
    return universities.find((u) => u.id === selectedUniId) || universities[0] || null;
  }, [universities, selectedUniId]);

  const rows = useMemo(() => {
    if (!selectedUniversity) return [];

    const items = [
      {
        key: 'overall',
        label: 'Overall Band',
        userScore: moduleScores.overall,
        required: Number(selectedUniversity.min_overall_band),
      },
      {
        key: 'listening',
        label: 'Listening',
        userScore: moduleScores.listening,
        required: Number(selectedUniversity.min_listening),
      },
      {
        key: 'reading',
        label: 'Reading',
        userScore: moduleScores.reading,
        required: Number(selectedUniversity.min_reading),
      },
      {
        key: 'writing',
        label: 'Writing',
        userScore: moduleScores.writing,
        required: Number(selectedUniversity.min_writing),
      },
      {
        key: 'speaking',
        label: 'Speaking',
        userScore: moduleScores.speaking,
        required: Number(selectedUniversity.min_speaking),
      },
    ];

    return items.map((item) => {
      const score = item.userScore ?? 0;
      const isMet = item.userScore !== null && score >= item.required;
      const gap = item.required - score;

      return {
        ...item,
        isMet,
        gap: gap > 0 ? Number(gap.toFixed(1)) : 0,
      };
    });
  }, [selectedUniversity, moduleScores]);

  const unmetCount = useMemo(() => {
    return rows.filter((r) => !r.isMet).length;
  }, [rows]);

  const handleUniversityChange = async (newId: string) => {
    setSelectedUniId(newId);
    if (userId) {
      try {
        const supabase = createClient();
        await supabase
          .from('profiles')
          .update({ target_university_id: newId })
          .eq('id', userId);
      } catch {
        // silent catch
      }
    }
  };

  if (loading) {
    return (
      <Card className="flex h-44 items-center justify-center p-6">
        <Loader2 className="h-5 w-5 animate-spin text-muted-foreground" />
      </Card>
    );
  }

  if (!selectedUniversity) {
    return null;
  }

  const getScoreVariant = (userScore: number | null, isMet: boolean): BadgeProps['variant'] => {
    if (userScore === null) return 'secondary';
    return isMet ? 'success' : 'destructive';
  };

  return (
    <Card className="overflow-hidden">
      {/* Top Header / University Selector */}
      <div className="flex flex-col gap-3 border-b border-border px-5 py-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-center gap-3">
          <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border border-border bg-muted text-foreground">
            <GraduationCap className="h-4 w-4" />
          </div>
          <div>
            <h2 className="text-sm sm:text-base font-semibold tracking-tight text-foreground">
              Target University Matcher
            </h2>
            <p className="text-xs text-muted-foreground">
              Benchmark your recent 3-test average against official minimum band requirements
            </p>
          </div>
        </div>

        <div className="flex flex-col xs:flex-row xs:items-center gap-2 shrink-0">
          <span className="text-xs font-medium text-muted-foreground shrink-0">
            Target University
          </span>
          <Select
            value={selectedUniId}
            onValueChange={(value) => {
              if (value) void handleUniversityChange(value);
            }}
          >
            <SelectTrigger
              aria-label="Select target university"
              className="w-full xs:w-64 font-medium"
            >
              {selectedUniversity.name} ({selectedUniversity.country})
            </SelectTrigger>
            <SelectContent>
              {universities.map((uni) => (
                <SelectItem key={uni.id} value={uni.id}>
                  {uni.name} ({uni.country})
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
      </div>

      {/* Overall Verdict Banner */}
      <div className="px-5 pt-4">
        {unmetCount === 0 ? (
          <div className="flex items-center gap-2.5 rounded-lg border border-emerald-500/20 bg-emerald-500/10 px-3.5 py-2.5 text-emerald-700 dark:text-emerald-400">
            <CheckCircle2 className="h-4 w-4 shrink-0" />
            <div className="text-xs sm:text-sm font-medium">
              You qualify! Your average scores satisfy all official minimum entry criteria for{' '}
              <span className="font-semibold text-foreground">{selectedUniversity.name}</span>.
            </div>
          </div>
        ) : (
          <div className="flex items-center gap-2.5 rounded-lg border border-amber-500/20 bg-amber-500/10 px-3.5 py-2.5 text-amber-800 dark:text-amber-300">
            <AlertCircle className="h-4 w-4 shrink-0" />
            <div className="text-xs sm:text-sm font-medium">
              <span className="font-mono tabular-nums font-semibold">{unmetCount}</span>{' '}
              {unmetCount === 1 ? 'module needs' : 'modules need'} improvement to meet the entry threshold for{' '}
              <span className="font-semibold text-foreground">{selectedUniversity.name}</span>.
            </div>
          </div>
        )}
      </div>

      {/* Comparison Rows */}
      <div className="p-5">
        <div className="grid grid-cols-1 gap-2.5 sm:hidden">
          {rows.map((row) => {
            const scoreText =
              row.userScore !== null ? Number(row.userScore).toFixed(1) : 'No tests';
            return (
              <div
                key={row.key}
                className="rounded-lg border border-border bg-surface p-3 flex items-center justify-between gap-2"
              >
                <div>
                  <div className="text-xs font-medium text-foreground">
                    {row.label}
                  </div>
                  <div className="text-[11px] text-muted-foreground mt-0.5">
                    {row.isMet ? 'Requirement met' : `Need +${row.gap.toFixed(1)} band`}
                  </div>
                </div>
                <div className="text-right">
                  <Badge
                    variant={getScoreVariant(row.userScore, row.isMet)}
                    className="font-mono tabular-nums"
                  >
                    {scoreText}
                  </Badge>
                  <div className="font-mono tabular-nums text-[10px] text-muted-foreground mt-1">
                    Min {row.required.toFixed(1)}
                  </div>
                </div>
              </div>
            );
          })}
        </div>

        <div className="hidden sm:block overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead>
              <tr className="border-b border-border text-[11px] font-mono uppercase tracking-wider text-muted-foreground">
                <th className="pb-2.5 pl-2 font-medium">Module</th>
                <th className="pb-2.5 text-center font-medium">Your Score</th>
                <th className="pb-2.5 text-center font-medium">Required</th>
                <th className="pb-2.5 pl-4 font-medium">Status &amp; Gap Analysis</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              {rows.map((row) => {
                const scoreText =
                  row.userScore !== null ? Number(row.userScore).toFixed(1) : 'No tests';
                return (
                  <tr key={row.key} className="hover:bg-surface transition-colors">
                    <td className="py-3 pl-2 font-medium text-foreground">
                      {row.label}
                    </td>
                    <td className="py-3 text-center">
                      <Badge
                        variant={getScoreVariant(row.userScore, row.isMet)}
                        className="font-mono tabular-nums"
                      >
                        {scoreText}
                      </Badge>
                    </td>
                    <td className="py-3 text-center font-mono tabular-nums font-medium text-foreground">
                      {row.required.toFixed(1)}
                    </td>
                    <td className="py-3 pl-4">
                      {row.isMet ? (
                        <div className="flex items-center gap-1.5 text-xs font-medium text-emerald-600 dark:text-emerald-400">
                          <CheckCircle2 className="h-3.5 w-3.5 shrink-0" />
                          <span>You meet this requirement</span>
                        </div>
                      ) : (
                        <div className="flex items-center gap-1.5 text-xs font-medium text-rose-600 dark:text-rose-400">
                          <AlertCircle className="h-3.5 w-3.5 shrink-0" />
                          <span>
                            Need +{row.gap.toFixed(1)} in {row.label} to qualify for{' '}
                            {selectedUniversity.name}
                          </span>
                        </div>
                      )}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>
    </Card>
  );
}
