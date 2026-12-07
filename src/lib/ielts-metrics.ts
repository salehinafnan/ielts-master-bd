import {
  combineWritingTaskBands,
  getMinimumRawForObjectiveBand,
  roundIeltsBand,
} from '@/lib/ielts-scoring';

export type IeltsModule = 'listening' | 'reading' | 'writing' | 'speaking';

export const IELTS_MODULES: readonly IeltsModule[] = [
  'listening',
  'reading',
  'writing',
  'speaking',
] as const;

export const MODULE_DISPLAY_LABELS: Record<IeltsModule, string> = {
  listening: 'Listening',
  reading: 'Reading',
  writing: 'Writing',
  speaking: 'Speaking',
};

export const TARGET_BAND_PRESETS = [6.5, 7.0, 7.5, 8.0, 8.5, 9.0] as const;
export const DEFAULT_TARGET_BAND = 7.0;

export interface RawAttemptRecord {
  id: string;
  test_id: string;
  module_type: string;
  band_score: number | string | null;
  raw_score: number | string | null;
  completed_at: string;
  test_title?: string;
  weakness_breakdown_json?: unknown;
  /** Writing attempts are one task each: 1 or 2. */
  writing_task?: number | null;
  /** Graded against an answer key that has since been withdrawn. */
  excluded_from_analytics?: boolean;
}

export interface ModulePerformance {
  module: IeltsModule;
  label: string;
  averageBand: number | null;
  latestBand: number | null;
  latestRawScore: number | null;
  attemptCount: number;
  recentWindowCount: number;
  gapToTarget: number | null;
  nextModuleMilestone: number | null;
  targetRawScore: number | null;
  nextRawScore: number | null;
  status: 'untested' | 'on_target' | 'close' | 'needs_work';
}

export interface CefrEquivalent {
  code: 'C2' | 'C1' | 'B2' | 'B1' | 'A2';
  label: string;
  bandRange: string;
}

export interface StudentPerformanceMetrics {
  targetBand: number;
  targetCefr: CefrEquivalent;
  currentOverallBand: number | null;
  currentCefr: CefrEquivalent | null;
  assessedModuleCount: number;
  isOfficialFourSkill: boolean;
  totalAttempts: number;
  totalAssessedPoints: number | null;
  minSumForTarget: number;
  pointsNeededForTarget: number | null;
  nextMilestoneBand: number | null;
  pointsNeededForNextMilestone: number | null;
  modules: ModulePerformance[];
  weakestModule: ModulePerformance | null;
  belowTargetModuleCount: number;
}

export interface WeaknessCategorySummary {
  category: string;
  name: string;
  accuracy: number;
  correct: number;
  total: number;
  tip: string;
}

export const CATEGORY_DISPLAY_NAMES: Record<string, string> = {
  TFNG: 'True / False / Not Given',
  YNNG: 'Yes / No / Not Given',
  MCQ_SINGLE: 'Multiple Choice (Single Answer)',
  MCQ_MULTIPLE: 'Multiple Choice (Multiple Answers)',
  MATCHING_HEADINGS: 'Matching Headings',
  FILL_BLANKS: 'Sentence & Note Completion',
  SUMMARY_COMPLETION: 'Summary Completion',
};

export const CATEGORY_STUDY_TIPS: Record<string, string> = {
  TFNG: 'Pay close attention to qualifiers like "all", "some", and "always". If the passage neither confirms nor contradicts the statement, select NOT GIVEN.',
  YNNG: "Focus on distinguishing the writer's personal arguments and perspective rather than merely searching for explicit factual data.",
  MCQ_SINGLE:
    'Eliminate distractor choices that lift identical words from the passage but distort the logical meaning.',
  MCQ_MULTIPLE:
    'Verify each selected option independently against the passage so partial overlaps do not trap you.',
  MATCHING_HEADINGS:
    'Skim the introductory and concluding sentences of each paragraph to identify main ideas before reading the options.',
  FILL_BLANKS:
    'Check grammatical agreement and ensure you never exceed the instructed word and number limits.',
  SUMMARY_COMPLETION:
    'Predict the required part of speech for each blank and search the text for synonyms and paraphrases.',
};

function roundTenth(val: number): number {
  return Math.round(val * 10) / 10;
}

export function normalizeTargetBand(rawTarget: unknown): number {
  if (rawTarget === null || rawTarget === undefined || rawTarget === '') {
    return DEFAULT_TARGET_BAND;
  }
  const num = typeof rawTarget === 'number' ? rawTarget : Number(rawTarget);
  if (!Number.isFinite(num) || num <= 0) {
    return DEFAULT_TARGET_BAND;
  }
  const rounded = roundIeltsBand(num);
  return Math.min(9.0, Math.max(5.5, rounded));
}

export function parseValidBandScore(rawBand: unknown): number | null {
  if (rawBand === null || rawBand === undefined || rawBand === '') return null;
  const num = typeof rawBand === 'number' ? rawBand : Number(rawBand);
  if (!Number.isFinite(num) || num < 0 || num > 9) return null;
  return roundIeltsBand(num);
}

export function parseValidRawScore(rawScore: unknown): number | null {
  if (rawScore === null || rawScore === undefined || rawScore === '') return null;
  const num = typeof rawScore === 'number' ? rawScore : Number(rawScore);
  if (!Number.isFinite(num) || num < 0 || num > 40) return null;
  return Math.round(num);
}

export function getCefrEquivalent(band: number): CefrEquivalent {
  const b = roundIeltsBand(band);
  if (b >= 8.5) {
    return { code: 'C2', label: 'Mastery', bandRange: '8.5–9.0' };
  }
  if (b >= 7.0) {
    return { code: 'C1', label: 'Operational Proficiency', bandRange: '7.0–8.0' };
  }
  if (b >= 5.5) {
    return { code: 'B2', label: 'Upper-Intermediate', bandRange: '5.5–6.5' };
  }
  if (b >= 4.0) {
    return { code: 'B1', label: 'Intermediate', bandRange: '4.0–5.0' };
  }
  return { code: 'A2', label: 'Foundation', bandRange: '0.0–3.5' };
}

/**
 * Exact British Council 4-skill sum threshold required for rounded Overall >= targetBand:
 * roundIeltsBand(sum / 4) >= T  <==>  sum >= 4 * T - 1
 */
export function getMinSumForOverallBand(targetBand: number): number {
  const clamped = Math.min(9.0, Math.max(0.5, roundIeltsBand(targetBand)));
  return roundTenth(4 * clamped - 1);
}

function normalizeModuleName(raw: string): IeltsModule | null {
  const clean = (raw || '').trim().toLowerCase();
  if (clean === 'listening' || clean === 'reading' || clean === 'writing' || clean === 'speaking') {
    return clean;
  }
  return null;
}

function parseTimestamp(iso: string): number {
  const ms = Date.parse(iso);
  return Number.isFinite(ms) ? ms : 0;
}

/**
 * Single source of truth computing module averages (last 3 attempts per module;
 * Writing combines the last 3 Task 1 and last 3 Task 2 attempts, Task 2 weighted double),
 * official/provisional overall band, next +0.5 milestone math, raw-score targets,
 * and CEFR equivalence from test_attempts.
 */
export function computeStudentMetrics(
  attempts: RawAttemptRecord[],
  rawTargetBand?: unknown
): StudentPerformanceMetrics {
  const targetBand = normalizeTargetBand(rawTargetBand);
  const targetCefr = getCefrEquivalent(targetBand);
  const minSumForTarget = getMinSumForOverallBand(targetBand);

  const sorted = [...attempts].sort(
    (a, b) => parseTimestamp(b.completed_at) - parseTimestamp(a.completed_at)
  );

  const perModule: Record<
    IeltsModule,
    {
      allBands: number[];
      latestRawScore: number | null;
    }
  > = {
    listening: { allBands: [], latestRawScore: null },
    reading: { allBands: [], latestRawScore: null },
    writing: { allBands: [], latestRawScore: null },
    speaking: { allBands: [], latestRawScore: null },
  };
  // Writing is graded one task at a time; Task 2 counts double in the band.
  const writingTaskBands: { task1: number[]; task2: number[] } = { task1: [], task2: [] };

  let totalValidAttempts = 0;

  for (const att of sorted) {
    if (att.excluded_from_analytics) continue;
    const mod = normalizeModuleName(att.module_type);
    const band = parseValidBandScore(att.band_score);
    if (!mod || band === null) continue;

    totalValidAttempts += 1;
    perModule[mod].allBands.push(band);
    if (perModule[mod].allBands.length === 1) {
      perModule[mod].latestRawScore = parseValidRawScore(att.raw_score);
    }
    if (mod === 'writing') {
      // Attempts saved before task numbers were read default to Task 2.
      (Number(att.writing_task) === 1 ? writingTaskBands.task1 : writingTaskBands.task2).push(band);
    }
  }

  const meanOfRecent = (bands: number[]): number | null => {
    const recent = bands.slice(0, 3);
    return recent.length > 0 ? recent.reduce((sum, v) => sum + v, 0) / recent.length : null;
  };

  const modules: ModulePerformance[] = IELTS_MODULES.map((mod) => {
    const bucket = perModule[mod];
    const recentWindow = bucket.allBands.slice(0, 3);
    const recentMean = meanOfRecent(bucket.allBands);
    const averageBand =
      mod === 'writing'
        ? combineWritingTaskBands(
            meanOfRecent(writingTaskBands.task1),
            meanOfRecent(writingTaskBands.task2)
          )
        : recentMean !== null
          ? roundIeltsBand(recentMean)
          : null;
    const latestBand = bucket.allBands.length > 0 ? bucket.allBands[0] : null;
    const gapToTarget =
      averageBand !== null ? Math.max(0, roundTenth(targetBand - averageBand)) : null;

    const nextModuleMilestone =
      averageBand !== null && averageBand < 9.0
        ? roundTenth(Math.min(9.0, averageBand + 0.5))
        : null;

    const isObjective = mod === 'listening' || mod === 'reading';
    const targetRawScore = isObjective ? getMinimumRawForObjectiveBand(mod, targetBand) : null;
    const nextRawScore =
      isObjective && nextModuleMilestone !== null
        ? getMinimumRawForObjectiveBand(mod, nextModuleMilestone)
        : null;

    let status: ModulePerformance['status'] = 'untested';
    if (averageBand !== null && gapToTarget !== null) {
      if (gapToTarget === 0) status = 'on_target';
      else if (gapToTarget <= 0.5) status = 'close';
      else status = 'needs_work';
    }

    return {
      module: mod,
      label: MODULE_DISPLAY_LABELS[mod],
      averageBand,
      latestBand,
      latestRawScore: isObjective ? bucket.latestRawScore : null,
      attemptCount: bucket.allBands.length,
      recentWindowCount: recentWindow.length,
      gapToTarget,
      nextModuleMilestone,
      targetRawScore,
      nextRawScore,
      status,
    };
  });

  const assessedModules = modules.filter((m) => m.averageBand !== null);
  const assessedModuleCount = assessedModules.length;
  const isOfficialFourSkill = assessedModuleCount === 4;

  const currentOverallBand =
    assessedModuleCount > 0
      ? roundIeltsBand(
          assessedModules.reduce((sum, m) => sum + (m.averageBand ?? 0), 0) / assessedModuleCount
        )
      : null;

  const currentCefr = currentOverallBand !== null ? getCefrEquivalent(currentOverallBand) : null;

  const totalAssessedPoints =
    assessedModuleCount > 0
      ? roundTenth(assessedModules.reduce((sum, m) => sum + (m.averageBand ?? 0), 0))
      : null;

  const pointsNeededForTarget =
    isOfficialFourSkill && totalAssessedPoints !== null
      ? currentOverallBand !== null && currentOverallBand >= targetBand
        ? 0
        : Math.max(0.5, roundTenth(minSumForTarget - totalAssessedPoints))
      : null;

  const nextMilestoneBand =
    currentOverallBand !== null && currentOverallBand < 9.0
      ? roundTenth(Math.min(9.0, currentOverallBand + 0.5))
      : null;

  const pointsNeededForNextMilestone =
    isOfficialFourSkill && totalAssessedPoints !== null && nextMilestoneBand !== null
      ? Math.max(0.5, roundTenth(getMinSumForOverallBand(nextMilestoneBand) - totalAssessedPoints))
      : null;

  let weakestModule: ModulePerformance | null = null;
  if (assessedModules.length > 0) {
    const tieOrder: Record<IeltsModule, number> = {
      writing: 0,
      speaking: 1,
      reading: 2,
      listening: 3,
    };
    weakestModule = [...assessedModules].sort((a, b) => {
      const diff = (a.averageBand ?? 9) - (b.averageBand ?? 9);
      if (diff !== 0) return diff;
      return tieOrder[a.module] - tieOrder[b.module];
    })[0];
  }

  const belowTargetModuleCount = modules.filter(
    (m) => m.averageBand === null || (m.gapToTarget ?? 0) > 0
  ).length;

  return {
    targetBand,
    targetCefr,
    currentOverallBand,
    currentCefr,
    assessedModuleCount,
    isOfficialFourSkill,
    totalAttempts: totalValidAttempts,
    totalAssessedPoints,
    minSumForTarget,
    pointsNeededForTarget,
    nextMilestoneBand,
    pointsNeededForNextMilestone,
    modules,
    weakestModule,
    belowTargetModuleCount,
  };
}

/**
 * Aggregate question-category accuracy from the last 5 Reading & Listening attempts
 * using identical attempt ordering and validation as dashboard performance metrics.
 */
export function computeWeaknessSummary(attempts: RawAttemptRecord[]): {
  hasObjectiveWeaknessData: boolean;
  weaknesses: WeaknessCategorySummary[];
} {
  const objectiveAttempts = [...attempts]
    .sort((a, b) => parseTimestamp(b.completed_at) - parseTimestamp(a.completed_at))
    .filter((att) => {
      if (att.excluded_from_analytics) return false;
      const mod = normalizeModuleName(att.module_type);
      return (
        (mod === 'reading' || mod === 'listening') &&
        att.weakness_breakdown_json !== null &&
        typeof att.weakness_breakdown_json === 'object'
      );
    })
    .slice(0, 5);

  if (objectiveAttempts.length === 0) {
    return { hasObjectiveWeaknessData: false, weaknesses: [] };
  }

  const categoryStats: Record<string, { correct: number; total: number }> = {};

  for (const att of objectiveAttempts) {
    const breakdown = att.weakness_breakdown_json as Record<string, unknown>;
    for (const [cat, rawVal] of Object.entries(breakdown)) {
      if (!rawVal || typeof rawVal !== 'object') continue;
      const item = rawVal as { correct?: unknown; total?: unknown };
      const total = Number(item.total);
      const correct = Number(item.correct);
      if (!Number.isFinite(total) || total <= 0 || !Number.isFinite(correct)) continue;
      const safeTotal = Math.round(total);
      const safeCorrect = Math.max(0, Math.min(safeTotal, Math.round(correct)));

      if (!categoryStats[cat]) {
        categoryStats[cat] = { correct: 0, total: 0 };
      }
      categoryStats[cat].correct += safeCorrect;
      categoryStats[cat].total += safeTotal;
    }
  }

  const weaknesses = Object.entries(categoryStats)
    .filter(([, s]) => s.total > 0)
    .map(([cat, s]) => ({
      category: cat,
      name: CATEGORY_DISPLAY_NAMES[cat] || cat,
      accuracy: Math.round((s.correct / s.total) * 100),
      correct: s.correct,
      total: s.total,
      tip:
        CATEGORY_STUDY_TIPS[cat] ||
        'Review your errors carefully and practice focused question drills for this specific type.',
    }))
    .sort((a, b) => a.accuracy - b.accuracy || b.total - a.total)
    .slice(0, 3);

  return {
    hasObjectiveWeaknessData: objectiveAttempts.length > 0,
    weaknesses,
  };
}
