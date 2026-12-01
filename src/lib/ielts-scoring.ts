import {
  AIWritingEvaluation,
  AISpeakingEvaluation,
  QuestionCategory,
  QuestionItem,
} from '@/lib/types';

/**
 * Clamp and round any band estimate using official British Council / IDP rules
 * (.25 rounds up to .5; .75 rounds up to the next whole band; bounded [0, 9]).
 */
export function roundIeltsBand(val: number): number {
  if (!Number.isFinite(val) || val <= 0) return 0;
  if (val >= 9) return 9.0;
  const normalized = Math.round(val * 1_000_000) / 1_000_000;
  const base = Math.floor(normalized);
  const frac = normalized - base;
  if (frac < 0.25) return Math.min(9.0, base);
  if (frac < 0.75) return Math.min(9.0, base + 0.5);
  return Math.min(9.0, base + 1.0);
}

/**
 * Clamp a raw 40-question objective score to a valid integer in [0, 40].
 */
export function clampObjectiveRawScore(rawScore: number): number {
  if (!Number.isFinite(rawScore)) return 0;
  return Math.max(0, Math.min(40, Math.round(rawScore)));
}

export function calculateListeningBand(rawScore: number): number {
  const score = clampObjectiveRawScore(rawScore);
  if (score >= 39) return 9.0;
  if (score >= 37) return 8.5;
  if (score >= 35) return 8.0;
  if (score >= 32) return 7.5;
  if (score >= 30) return 7.0;
  if (score >= 26) return 6.5;
  if (score >= 23) return 6.0;
  if (score >= 18) return 5.5;
  if (score >= 16) return 5.0;
  if (score >= 13) return 4.5;
  if (score >= 11) return 4.0;
  if (score >= 8) return 3.5;
  if (score >= 6) return 3.0;
  if (score >= 4) return 2.5;
  if (score === 3) return 2.0;
  if (score === 2) return 1.0;
  return 0.0;
}

export function calculateAcademicReadingBand(rawScore: number): number {
  const score = clampObjectiveRawScore(rawScore);
  if (score >= 39) return 9.0;
  if (score >= 37) return 8.5;
  if (score >= 35) return 8.0;
  if (score >= 33) return 7.5;
  if (score >= 30) return 7.0;
  if (score >= 27) return 6.5;
  if (score >= 23) return 6.0;
  if (score >= 19) return 5.5;
  if (score >= 15) return 5.0;
  if (score >= 13) return 4.5;
  if (score >= 10) return 4.0;
  if (score >= 8) return 3.5;
  if (score >= 6) return 3.0;
  if (score >= 4) return 2.5;
  if (score === 3) return 2.0;
  if (score === 2) return 1.0;
  return 0.0;
}

export function calculateGeneralReadingBand(rawScore: number): number {
  const score = clampObjectiveRawScore(rawScore);
  if (score === 40) return 9.0;
  if (score === 39) return 8.5;
  if (score >= 37) return 8.0;
  if (score === 36) return 7.5;
  if (score >= 34) return 7.0;
  if (score >= 32) return 6.5;
  if (score >= 30) return 6.0;
  if (score >= 27) return 5.5;
  if (score >= 23) return 5.0;
  if (score >= 19) return 4.5;
  if (score >= 15) return 4.0;
  if (score >= 12) return 3.5;
  if (score >= 9) return 3.0;
  if (score >= 6) return 2.5;
  return 0.0;
}

/**
 * Derive the minimum raw score (/40) required to achieve a target band
 * directly from the official grading tables so UI guidance never diverges from grading.
 */
export function getMinimumRawForObjectiveBand(
  moduleType: 'listening' | 'reading',
  targetBand: number
): number | null {
  const clampedTarget = roundIeltsBand(targetBand);
  if (clampedTarget <= 0) return 0;
  const calc =
    moduleType === 'listening' ? calculateListeningBand : calculateAcademicReadingBand;
  for (let raw = 0; raw <= 40; raw++) {
    if (calc(raw) >= clampedTarget) {
      return raw;
    }
  }
  return null;
}

/**
 * Enforce criterion half-band clamping and official 4-criterion average rounding
 * for AI Writing evaluations before saving or rendering.
 */
export function normalizeWritingEvaluation(evalData: AIWritingEvaluation): AIWritingEvaluation {
  const criteria = [
    evalData.taskResponse,
    evalData.coherenceCohesion,
    evalData.lexicalResource,
    evalData.grammaticalRange,
  ];
  const bands = criteria
    .map((c) => (c && Number.isFinite(Number(c.band)) ? roundIeltsBand(Number(c.band)) : null))
    .filter((b): b is number => b !== null);

  const computedOverall =
    bands.length === 4
      ? roundIeltsBand(bands.reduce((acc, b) => acc + b, 0) / 4)
      : roundIeltsBand(Number(evalData.overallBand));

  return {
    ...evalData,
    overallBand: computedOverall,
    taskResponse: evalData.taskResponse
      ? { ...evalData.taskResponse, band: roundIeltsBand(Number(evalData.taskResponse.band)) }
      : evalData.taskResponse,
    coherenceCohesion: evalData.coherenceCohesion
      ? {
          ...evalData.coherenceCohesion,
          band: roundIeltsBand(Number(evalData.coherenceCohesion.band)),
        }
      : evalData.coherenceCohesion,
    lexicalResource: evalData.lexicalResource
      ? { ...evalData.lexicalResource, band: roundIeltsBand(Number(evalData.lexicalResource.band)) }
      : evalData.lexicalResource,
    grammaticalRange: evalData.grammaticalRange
      ? {
          ...evalData.grammaticalRange,
          band: roundIeltsBand(Number(evalData.grammaticalRange.band)),
        }
      : evalData.grammaticalRange,
  };
}

/**
 * Enforce criterion half-band clamping and official 4-criterion average rounding
 * for AI Speaking evaluations before saving or rendering.
 */
export function normalizeSpeakingEvaluation(evalData: AISpeakingEvaluation): AISpeakingEvaluation {
  const criteria = [
    evalData.fluencyCoherence,
    evalData.lexicalResource,
    evalData.grammaticalRange,
    evalData.pronunciation,
  ];
  const bands = criteria
    .map((c) => (c && Number.isFinite(Number(c.band)) ? roundIeltsBand(Number(c.band)) : null))
    .filter((b): b is number => b !== null);

  const computedOverall =
    bands.length === 4
      ? roundIeltsBand(bands.reduce((acc, b) => acc + b, 0) / 4)
      : roundIeltsBand(Number(evalData.overallBand));

  return {
    ...evalData,
    overallBand: computedOverall,
    fluencyCoherence: evalData.fluencyCoherence
      ? {
          ...evalData.fluencyCoherence,
          band: roundIeltsBand(Number(evalData.fluencyCoherence.band)),
        }
      : evalData.fluencyCoherence,
    lexicalResource: evalData.lexicalResource
      ? { ...evalData.lexicalResource, band: roundIeltsBand(Number(evalData.lexicalResource.band)) }
      : evalData.lexicalResource,
    grammaticalRange: evalData.grammaticalRange
      ? {
          ...evalData.grammaticalRange,
          band: roundIeltsBand(Number(evalData.grammaticalRange.band)),
        }
      : evalData.grammaticalRange,
    pronunciation: evalData.pronunciation
      ? { ...evalData.pronunciation, band: roundIeltsBand(Number(evalData.pronunciation.band)) }
      : evalData.pronunciation,
  };
}

function cleanAnswer(val: string): string {
  return val.trim().toLowerCase().replace(/[.,]+$/, '').trim();
}

function normalizeMultiAnswerTokens(val: string): string[] | null {
  if (!val.includes(',') && !val.includes('/')) {
    return null;
  }
  const parts = val
    .split(/[,/]+/)
    .map((p) => extractOptionToken(p))
    .filter(Boolean);
  if (parts.length < 2) {
    return null;
  }
  return Array.from(new Set(parts)).sort();
}

export function extractOptionToken(val: string): string {
  const trimmed = val.trim();
  const match = trimmed.match(/^([A-Za-z]{1,4})\s*[.):-]\s+.+$/);
  if (match) {
    return match[1].toLowerCase();
  }
  return cleanAnswer(trimmed);
}

export function checkObjectiveAnswer(userAnswer: string, acceptableAnswers: string[]): boolean {
  if (!userAnswer || !acceptableAnswers || acceptableAnswers.length === 0) {
    return false;
  }
  const cleanedUser = cleanAnswer(userAnswer);
  if (!cleanedUser) {
    return false;
  }

  const userToken = extractOptionToken(userAnswer);
  const userMulti = normalizeMultiAnswerTokens(userAnswer);

  if (userMulti && acceptableAnswers.length > 1) {
    const normalizedAcceptables = Array.from(
      new Set(acceptableAnswers.map((a) => extractOptionToken(a)).filter(Boolean))
    ).sort();
    if (
      normalizedAcceptables.length === userMulti.length &&
      normalizedAcceptables.every((tok, idx) => tok === userMulti[idx])
    ) {
      return true;
    }
  }

  return acceptableAnswers.some((acceptable) => {
    const cleanedAcc = cleanAnswer(acceptable);
    const accToken = extractOptionToken(acceptable);
    if (
      cleanedAcc === cleanedUser ||
      accToken === userToken ||
      cleanedAcc === userToken ||
      accToken === cleanedUser
    ) {
      return true;
    }

    const accMulti = normalizeMultiAnswerTokens(acceptable);
    if (userMulti && accMulti && userMulti.length === accMulti.length) {
      return userMulti.every((tok, idx) => tok === accMulti[idx]);
    }
    return false;
  });
}

const CATEGORY_RECOMMENDATIONS: Record<QuestionCategory, string> = {
  TFNG: 'Practice skimming for True/False/Not Given — focus on identifying keywords that match or contradict the passage.',
  YNNG: "Focus on understanding the writer's claims and arguments rather than looking solely for factual data.",
  MCQ_SINGLE: 'Eliminate unlikely options first and look out for absolute qualifying words such as always or never.',
  MCQ_MULTIPLE: 'Verify each selected option independently against the passage rather than relying on general impressions.',
  MATCHING_HEADINGS: 'Read the topic sentences and concluding sentences of paragraphs before checking the heading list.',
  FILL_BLANKS: 'Check grammatical agreement and make sure you do not exceed the stated word or number limit.',
  SUMMARY_COMPLETION: 'Determine the expected part of speech for each gap and search for paraphrased expressions.',
};

export function generateWeaknessBreakdown(
  questions: QuestionItem[],
  userAnswers: Record<number, string>
): Record<string, { correct: number; total: number; percentage: number; recommendation: string }> {
  const breakdown: Record<
    string,
    { correct: number; total: number; percentage: number; recommendation: string }
  > = {};

  for (const q of questions) {
    if (!breakdown[q.category]) {
      breakdown[q.category] = { correct: 0, total: 0, percentage: 0, recommendation: '' };
    }
    breakdown[q.category].total += 1;
    const answer = userAnswers[q.questionNumber];
    if (answer && checkObjectiveAnswer(answer, q.correctAnswers)) {
      breakdown[q.category].correct += 1;
    }
  }

  for (const category of Object.keys(breakdown)) {
    const item = breakdown[category];
    const percentage = item.total > 0 ? Math.round((item.correct / item.total) * 100) : 0;
    item.percentage = percentage;
    if (percentage < 60) {
      item.recommendation =
        CATEGORY_RECOMMENDATIONS[category as QuestionCategory] ??
        'Review errors and practice focused drills for this question type.';
    }
  }

  return breakdown;
}
