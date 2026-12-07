import type {
  AIWritingEvaluation,
  AISpeakingEvaluation,
  AnswerWordLimit,
  QuestionCategory,
  QuestionItem,
  ReadingVariant,
} from './types';
import { getAnswerMode, getQuestionTypeTip } from './question-types';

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
/** Raw score to band for one Reading or Listening paper. */
export function calculateObjectiveBand(
  moduleType: 'listening' | 'reading',
  rawScore: number,
  readingVariant: ReadingVariant = 'academic'
): number {
  if (moduleType === 'listening') return calculateListeningBand(rawScore);
  return readingVariant === 'general_training'
    ? calculateGeneralReadingBand(rawScore)
    : calculateAcademicReadingBand(rawScore);
}

export function getMinimumRawForObjectiveBand(
  moduleType: 'listening' | 'reading',
  targetBand: number,
  readingVariant: ReadingVariant = 'academic'
): number | null {
  const clampedTarget = roundIeltsBand(targetBand);
  if (clampedTarget <= 0) return 0;
  const calc = (raw: number) => calculateObjectiveBand(moduleType, raw, readingVariant);
  for (let raw = 0; raw <= 40; raw++) {
    if (calc(raw) >= clampedTarget) {
      return raw;
    }
  }
  return null;
}

/**
 * IELTS examiners award each Writing/Speaking criterion as a WHOLE band (0–9).
 * Clamp to [0, 9] and round to the nearest whole band, with an exact .5 going
 * down so the AI never inflates a borderline criterion.
 */
export function roundCriterionBand(val: number): number {
  if (!Number.isFinite(val) || val <= 0) return 0;
  if (val >= 9) return 9;
  return Math.ceil(val - 0.5);
}

type CriterionScore = { band: number; feedback: string };

function normalizeCriterion<T extends CriterionScore | undefined | null>(c: T): T {
  if (!c) return c;
  return { ...c, band: roundCriterionBand(Number(c.band)) };
}

/**
 * The overall band for a set of four criteria is their mean, rounded with the
 * official .25 / .75 rule.
 */
function averageCriteria(criteria: Array<CriterionScore | undefined | null>, fallback: unknown): number {
  const bands = criteria
    .map((c) => (c && Number.isFinite(Number(c.band)) ? roundCriterionBand(Number(c.band)) : null))
    .filter((b): b is number => b !== null);
  return bands.length === 4
    ? roundIeltsBand(bands.reduce((acc, b) => acc + b, 0) / 4)
    : roundIeltsBand(Number(fallback));
}

/**
 * Enforce whole-band criterion scores and the 4-criterion average for one
 * AI-graded Writing task before saving or rendering.
 *
 * Note: `taskResponse` holds Task Achievement for Task 1 and Task Response for
 * Task 2 (one field, two official criterion names).
 */
export function normalizeWritingEvaluation(evalData: AIWritingEvaluation): AIWritingEvaluation {
  return {
    ...evalData,
    overallBand: averageCriteria(
      [
        evalData.taskResponse,
        evalData.coherenceCohesion,
        evalData.lexicalResource,
        evalData.grammaticalRange,
      ],
      evalData.overallBand
    ),
    taskResponse: normalizeCriterion(evalData.taskResponse),
    coherenceCohesion: normalizeCriterion(evalData.coherenceCohesion),
    lexicalResource: normalizeCriterion(evalData.lexicalResource),
    grammaticalRange: normalizeCriterion(evalData.grammaticalRange),
  };
}

/**
 * Enforce whole-band criterion scores and the official 4-criterion average for
 * AI Speaking evaluations before saving or rendering.
 */
export function normalizeSpeakingEvaluation(evalData: AISpeakingEvaluation): AISpeakingEvaluation {
  return {
    ...evalData,
    overallBand: averageCriteria(
      [
        evalData.fluencyCoherence,
        evalData.lexicalResource,
        evalData.grammaticalRange,
        evalData.pronunciation,
      ],
      evalData.overallBand
    ),
    fluencyCoherence: normalizeCriterion(evalData.fluencyCoherence),
    lexicalResource: normalizeCriterion(evalData.lexicalResource),
    grammaticalRange: normalizeCriterion(evalData.grammaticalRange),
    pronunciation: normalizeCriterion(evalData.pronunciation),
  };
}

/**
 * Combine Task 1 and Task 2 into one Writing band. Task 2 carries twice the
 * weight of Task 1. IELTS does not publish its exact Writing rounding rule, so
 * this uses the standard half-band rounding as an approximation.
 */
export function combineWritingTaskBands(task1Band: number | null, task2Band: number | null): number | null {
  if (task1Band === null && task2Band === null) return null;
  if (task1Band === null) return roundIeltsBand(task2Band as number);
  if (task2Band === null) return roundIeltsBand(task1Band);
  return roundIeltsBand((task1Band + 2 * task2Band) / 3);
}

/** Question types where the student picks from a fixed list (letters, numerals, T/F/NG). */
export function isOptionCategory(category: QuestionCategory | string | undefined): boolean {
  return category !== undefined && getAnswerMode(category) !== 'typed';
}

function cleanAnswer(val: string): string {
  return val.trim().toLowerCase().replace(/[.,]+$/, '').trim();
}

/**
 * Normalise a typed (gap-fill) answer the way an IELTS marker reads it:
 * case-insensitive, curly quotes and dashes unified, thousands separators
 * ignored ("1,500" = "1500"), abbreviation dots ignored ("St. John's" =
 * "St John's") while decimal points are kept ("3.5").
 */
export function normalizeTypedAnswer(val: string): string {
  return val
    .normalize('NFKC')
    .toLowerCase()
    .replace(/[‘’ʼ`]/g, "'")
    .replace(/[‐-―−]/g, '-')
    .replace(/(\d),(?=\d{3}(?:\D|$))/g, '$1')
    .replace(/\.(?!\d)/g, '')
    .replace(/\s+/g, ' ')
    .trim()
    .replace(/[,;:!?]+$/, '')
    .trim();
}

const MAX_OPTIONAL_GROUPS = 4;

/**
 * Expand answer-key notation for optional words: "(the) royal court" accepts
 * both "the royal court" and "royal court". Up to four optional groups.
 */
export function expandOptionalWords(answer: string, depth = 0): string[] {
  const match = answer.match(/\(([^()]*)\)/);
  if (!match || match.index === undefined || depth >= MAX_OPTIONAL_GROUPS) {
    return [answer];
  }
  const before = answer.slice(0, match.index);
  const after = answer.slice(match.index + match[0].length);
  return [
    ...expandOptionalWords(`${before}${match[1]}${after}`, depth + 1),
    ...expandOptionalWords(`${before}${after}`, depth + 1),
  ];
}

/**
 * Count an answer the way IELTS does: hyphenated words are one word, and any
 * token containing a digit ("72", "1,500", "9.30") is a number.
 */
export function countAnswerWords(answer: string): { words: number; numbers: number } {
  const tokens = normalizeTypedAnswer(answer).split(' ').filter(Boolean);
  let numbers = 0;
  for (const token of tokens) {
    if (/\d/.test(token)) numbers += 1;
  }
  return { words: tokens.length - numbers, numbers };
}

/**
 * Whether an answer keeps to the stated limit. With "AND/OR A NUMBER" one
 * number is allowed on top of the words; otherwise a number counts as a word.
 */
export function fitsWordLimit(answer: string, limit: AnswerWordLimit | undefined): boolean {
  if (!limit) return true;
  const { words, numbers } = countAnswerWords(answer);
  if (limit.number) {
    if (numbers > 1) return words + numbers <= limit.words;
    return words <= limit.words;
  }
  return words + numbers <= limit.words;
}

function checkTypedAnswer(
  userAnswer: string,
  acceptableAnswers: string[],
  wordLimit?: AnswerWordLimit
): boolean {
  const user = normalizeTypedAnswer(userAnswer);
  if (!user) return false;
  // An answer over the word limit is wrong even if it contains the right words.
  if (!fitsWordLimit(user, wordLimit)) return false;
  return acceptableAnswers.some((acceptable) =>
    expandOptionalWords(String(acceptable)).some(
      (variant) => normalizeTypedAnswer(variant) === user
    )
  );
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

// T/F/NG and Y/N/NG short forms count as the full words, as on the paper
// answer sheet. "N" means NO only in Y/N/NG, and "F" means FALSE only in T/F/NG.
const JUDGEMENT_SHORT_FORMS: Record<'TFNG' | 'YNNG', Record<string, string>> = {
  TFNG: { t: 'true', f: 'false', ng: 'not given' },
  YNNG: { y: 'yes', n: 'no', ng: 'not given' },
};

function expandJudgement(cleaned: string, category: 'TFNG' | 'YNNG'): string {
  return JUDGEMENT_SHORT_FORMS[category][cleaned] ?? cleaned.replace(/\s+/g, ' ');
}

export function extractOptionToken(val: string): string {
  const trimmed = val.trim();
  const match = trimmed.match(/^([A-Za-z]{1,4})\s*[.):-]\s+.+$/);
  if (match) {
    return match[1].toLowerCase();
  }
  return cleanAnswer(trimmed);
}

/**
 * Mark one answer.
 *
 * - Typed answers (FILL_BLANKS, SUMMARY_COMPLETION, and anything not in the
 *   option list) are compared as whole strings, never reduced to an option
 *   letter, so "St. John's" can no longer match "St. Mary's" and "cornmeal,
 *   maize" (hedging with two answers) is wrong.
 * - Option answers (T/F/NG, Y/N/NG, MCQ, headings) compare option tokens.
 * - Typed answers over the group's word limit are wrong.
 * - Only MCQ_MULTIPLE treats several acceptable answers as a required set.
 *   (Grouped "choose TWO" questions are marked per letter in test-marking.ts.)
 */
export function checkObjectiveAnswer(
  userAnswer: string,
  acceptableAnswers: string[],
  category: QuestionCategory | string,
  wordLimit?: AnswerWordLimit
): boolean {
  if (!userAnswer || !acceptableAnswers || acceptableAnswers.length === 0) {
    return false;
  }

  if (!isOptionCategory(category)) {
    return checkTypedAnswer(userAnswer, acceptableAnswers, wordLimit);
  }

  const cleanedUser = cleanAnswer(userAnswer);
  if (!cleanedUser) {
    return false;
  }

  if (category === 'TFNG' || category === 'YNNG') {
    const user = expandJudgement(cleanedUser, category);
    return acceptableAnswers.some((a) => expandJudgement(cleanAnswer(a), category) === user);
  }

  const userToken = extractOptionToken(userAnswer);

  if (category !== 'MCQ_MULTIPLE') {
    return acceptableAnswers.some((acceptable) => {
      const cleanedAcc = cleanAnswer(acceptable);
      const accToken = extractOptionToken(acceptable);
      return (
        cleanedAcc === cleanedUser ||
        accToken === userToken ||
        cleanedAcc === userToken ||
        accToken === cleanedUser
      );
    });
  }

  // MCQ_MULTIPLE: the answer is a set of letters, e.g. "A, C". Every required
  // letter must be chosen and nothing extra.
  const userSet = normalizeMultiAnswerTokens(userAnswer) ?? [userToken];
  const matchesSet = (expected: string[]) =>
    expected.length === userSet.length && expected.every((tok, idx) => tok === userSet[idx]);

  // Key written as whole sets, e.g. ["A, C"] (or several acceptable sets).
  if (acceptableAnswers.some((a) => normalizeMultiAnswerTokens(a) !== null)) {
    return acceptableAnswers.some((a) =>
      matchesSet(normalizeMultiAnswerTokens(a) ?? [extractOptionToken(a)])
    );
  }

  // Key written as the list of required letters, e.g. ["A", "C"].
  const required = Array.from(
    new Set(acceptableAnswers.map((a) => extractOptionToken(a)).filter(Boolean))
  ).sort();
  return matchesSet(required);
}

/**
 * Accuracy per question type. Pass `isCorrect` (from markTestAnswers) so
 * grouped questions and word limits are marked the same way as the score.
 */
export function generateWeaknessBreakdown(
  questions: QuestionItem[],
  userAnswers: Record<number, string>,
  isCorrect?: (question: QuestionItem) => boolean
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
    const correct = isCorrect
      ? isCorrect(q)
      : Boolean(answer && checkObjectiveAnswer(answer, q.correctAnswers, q.category));
    if (correct) {
      breakdown[q.category].correct += 1;
    }
  }

  for (const category of Object.keys(breakdown)) {
    const item = breakdown[category];
    const percentage = item.total > 0 ? Math.round((item.correct / item.total) * 100) : 0;
    item.percentage = percentage;
    if (percentage < 60) {
      item.recommendation = getQuestionTypeTip(category);
    }
  }

  return breakdown;
}
