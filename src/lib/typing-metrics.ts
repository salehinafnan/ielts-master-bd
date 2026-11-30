export const SAMPLE_WPM_SENTENCE =
  'In conclusion, I firmly support the inclusion of mandatory community work in high school curricula because it broadens social perspectives and equips young people with practical competencies.';

export const TYPING_TARGET_WPM = 35;
export const TYPING_TARGET_ACCURACY = 95;
export const MIN_VALID_PB_ACCURACY = 85;
export const WPM_STABILIZATION_MS = 1000;
export const MAX_EXTRA_CHARS_PER_WORD = 20;

export interface KeystrokeTallies {
  correct: number;
  incorrect: number;
}

export interface WordEvaluation {
  index: number;
  target: string;
  typed: string;
  isCompleted: boolean;
  isActive: boolean;
  hasMismatch: boolean;
  isExactMatch: boolean;
  contributedChars: number;
  missedChars: number;
  extraChars: string;
}

export interface TypingMetricsResult {
  netWpm: number;
  rawWpm: number;
  accuracy: number;
  hasStabilizedWpm: boolean;
  correctWordChars: number;
  rawChars: number;
  correctKeystrokes: number;
  incorrectKeystrokes: number;
  missedChars: number;
  extraChars: number;
  correctWords: number;
  incorrectWords: number;
  totalTargetWords: number;
  isComplete: boolean;
  meetsBenchmark: boolean;
  words: WordEvaluation[];
}

/**
 * Normalizes raw textarea input for a single-paragraph Monkeytype/Keybr test:
 * strips newlines/tabs, normalizes non-breaking spaces, prevents leading space,
 * collapses accidental double-spaces, caps the total number of space-separated words
 * at `maxWords + 1` (allowing at most one trailing space to end the final word),
 * and clamps runaway extra wrong characters on any single word at `MAX_EXTRA_CHARS_PER_WORD`.
 */
export function sanitizeTypingInput(
  rawNext: string,
  target: number | readonly string[]
): string {
  const maxWords = typeof target === 'number' ? target : target.length;
  let cleaned = rawNext.replace(/[\r\n\t]+/g, '').replace(/\u00A0/g, ' ');
  if (cleaned.startsWith(' ')) {
    cleaned = cleaned.trimStart();
  }
  cleaned = cleaned.replace(/ {2,}/g, ' ');

  let parts = cleaned === '' ? [] : cleaned.split(' ');
  const hasTrailingBoundary = parts.length > maxWords;
  if (parts.length > maxWords + 1) {
    parts = [...parts.slice(0, maxWords), ''];
  } else if (parts.length === maxWords + 1 && parts[maxWords] !== '') {
    parts = [...parts.slice(0, maxWords), ''];
  }

  parts = parts.map((part, idx) => {
    if (idx >= maxWords) return hasTrailingBoundary ? '' : part;
    const expectedLen = typeof target === 'number' ? 32 : (target[idx]?.length ?? 32);
    const maxLen = expectedLen + MAX_EXTRA_CHARS_PER_WORD;
    return part.length > maxLen ? part.slice(0, maxLen) : part;
  });

  return parts.join(' ');
}

/**
 * Returns true if the currently active typed word has reached the per-word
 * maximum extra error character cap (`target.length + MAX_EXTRA_CHARS_PER_WORD`).
 */
export function isWordAtExtraCharLimit(
  typedText: string,
  targetWords: readonly string[]
): boolean {
  if (!typedText) return false;
  const parts = typedText.split(' ');
  const activeIdx = parts.length - 1;
  if (activeIdx < 0 || activeIdx >= targetWords.length) return false;
  const expected = targetWords[activeIdx];
  const typedWord = parts[activeIdx] ?? '';
  return typedWord.length >= expected.length + MAX_EXTRA_CHARS_PER_WORD;
}

/**
 * Evaluates newly inserted character keystrokes between `prevText` and `nextText`
 * using positional word/character matching (Monkeytype keystroke model).
 */
export function extractTypedKeystrokeDelta(
  prevText: string,
  nextText: string,
  targetWords: string[]
): {
  deltaCorrect: number;
  deltaIncorrect: number;
  isBulkPaste: boolean;
} {
  if (nextText.length <= prevText.length) {
    return { deltaCorrect: 0, deltaIncorrect: 0, isBulkPaste: false };
  }

  let prefixLen = 0;
  const minLen = Math.min(prevText.length, nextText.length);
  while (prefixLen < minLen && prevText[prefixLen] === nextText[prefixLen]) {
    prefixLen++;
  }

  let suffixLen = 0;
  while (
    suffixLen < minLen - prefixLen &&
    prevText[prevText.length - 1 - suffixLen] === nextText[nextText.length - 1 - suffixLen]
  ) {
    suffixLen++;
  }

  const insertedEnd = nextText.length - suffixLen;
  const insertedCount = insertedEnd - prefixLen;

  // Reject multi-character paste or drop attempts cleanly while allowing rapid key rollover.
  if (insertedCount > 4) {
    return { deltaCorrect: 0, deltaIncorrect: 0, isBulkPaste: true };
  }

  let deltaCorrect = 0;
  let deltaIncorrect = 0;

  for (let pos = prefixLen; pos < insertedEnd; pos++) {
    const ch = nextText[pos];
    const before = nextText.slice(0, pos);
    let spaceCount = 0;
    let lastSpaceIdx = -1;
    for (let i = 0; i < before.length; i++) {
      if (before[i] === ' ') {
        spaceCount++;
        lastSpaceIdx = i;
      }
    }

    const wordIdx = spaceCount;
    const charIdx = pos - lastSpaceIdx - 1;
    const expectedWord = targetWords[wordIdx];

    if (ch === ' ') {
      if (
        expectedWord !== undefined &&
        charIdx === expectedWord.length &&
        wordIdx < targetWords.length - 1
      ) {
        deltaCorrect++;
      }
    } else if (expectedWord !== undefined && charIdx < expectedWord.length && ch === expectedWord[charIdx]) {
      deltaCorrect++;
    } else {
      deltaIncorrect++;
    }
  }

  return { deltaCorrect, deltaIncorrect, isBulkPaste: false };
}

/**
 * Determines whether the user has reached the end of the benchmark prompt:
 * either completing the final word accurately, or pressing Space after typing the final word.
 */
export function isTypingBenchmarkComplete(targetText: string, typedText: string): boolean {
  if (!typedText) return false;
  const targetWords = targetText.split(' ');
  const typedWords = typedText.split(' ');

  if (typedWords.length > targetWords.length) {
    return true;
  }

  if (typedWords.length === targetWords.length) {
    const lastIdx = targetWords.length - 1;
    return typedWords[lastIdx] === targetWords[lastIdx];
  }

  return false;
}

/**
 * Computes Monkeytype/Keybr compliant Net WPM, Raw WPM, Accuracy %, and per-word status.
 *
 * Formulas:
 * - 1 standard word = 5 characters (including spaces).
 * - Net WPM: only 100%-correct words (+ their trailing space) contribute characters;
 *   any mistyped completed word contributes 0 characters.
 *   Active in-progress word contributes characters only while it remains an exact prefix.
 * - Raw WPM: all typed characters including incorrect words and interior spaces / 5 / minutes.
 * - Accuracy (%): tracked keystrokes + skipped characters so backspaced errors still affect accuracy.
 */
export function computeTypingMetrics(params: {
  targetText: string;
  typedText: string;
  elapsedMs: number;
  keystrokes: KeystrokeTallies;
  isComplete?: boolean;
}): TypingMetricsResult {
  const { targetText, typedText, elapsedMs, keystrokes } = params;
  const targetWords = targetText.split(' ');
  const rawSplit = typedText === '' ? [] : typedText.split(' ');
  const endedWithTrailingSpace = rawSplit.length > targetWords.length;
  const isComplete = params.isComplete ?? isTypingBenchmarkComplete(targetText, typedText);

  const effectiveTypedWords = endedWithTrailingSpace
    ? rawSplit.slice(0, targetWords.length)
    : rawSplit;

  let correctWordChars = 0;
  let missedChars = 0;
  let extraChars = 0;
  let correctWords = 0;
  let incorrectWords = 0;

  const words: WordEvaluation[] = targetWords.map((target, idx) => {
    const hasTypedWord = idx < effectiveTypedWords.length;
    const typed = hasTypedWord ? effectiveTypedWords[idx] : '';
    const isCompleted =
      hasTypedWord && (idx < effectiveTypedWords.length - 1 || isComplete);
    const isActive =
      !isComplete &&
      ((idx === effectiveTypedWords.length - 1 && hasTypedWord) ||
        (effectiveTypedWords.length === 0 && idx === 0));

    const hasTrailingSpace = idx < targetWords.length - 1 && rawSplit.length > idx + 1;
    const isExactMatch = hasTypedWord && typed === target;

    let contributedChars = 0;
    let wordMissed = 0;
    let wordExtra = '';
    let hasMismatch = false;

    if (hasTypedWord) {
      if (isCompleted) {
        if (isExactMatch) {
          contributedChars = target.length + (hasTrailingSpace ? 1 : 0);
          correctWords++;
        } else {
          contributedChars = 0;
          incorrectWords++;
          hasMismatch = true;
          wordMissed = Math.max(0, target.length - typed.length);
          if (typed.length > target.length) {
            wordExtra = typed.slice(target.length);
          }
        }
      } else if (isActive) {
        if (typed.length > 0 && target.startsWith(typed)) {
          contributedChars = typed.length;
        } else if (typed.length > 0) {
          contributedChars = 0;
          hasMismatch = true;
          if (typed.length > target.length) {
            wordExtra = typed.slice(target.length);
          }
        }
      }
    }

    correctWordChars += contributedChars;
    missedChars += wordMissed;
    extraChars += wordExtra.length;

    return {
      index: idx,
      target,
      typed,
      isCompleted,
      isActive,
      hasMismatch,
      isExactMatch,
      contributedChars,
      missedChars: wordMissed,
      extraChars: wordExtra,
    };
  });

  const normalizedTypedString = effectiveTypedWords.join(' ');
  const rawChars = normalizedTypedString.length;

  const hasStabilizedWpm =
    typedText.length > 0 && (isComplete || elapsedMs >= WPM_STABILIZATION_MS);

  let netWpm = 0;
  let rawWpm = 0;

  if (hasStabilizedWpm && elapsedMs > 0) {
    const minutes = Math.max(elapsedMs, 250) / 60000;
    netWpm = Math.round(correctWordChars / 5 / minutes);
    rawWpm = Math.round(rawChars / 5 / minutes);
  }

  // Ensure invariant: netWpm <= rawWpm
  netWpm = Math.min(netWpm, rawWpm);

  const safeCorrectKeys = Math.max(0, keystrokes.correct);
  const safeIncorrectKeys = Math.max(0, keystrokes.incorrect);
  const accuracyDenominator = safeCorrectKeys + safeIncorrectKeys + missedChars;

  const accuracy =
    accuracyDenominator > 0
      ? Math.max(0, Math.min(100, Math.round((safeCorrectKeys / accuracyDenominator) * 100)))
      : 100;

  const meetsBenchmark =
    isComplete && netWpm >= TYPING_TARGET_WPM && accuracy >= TYPING_TARGET_ACCURACY;

  return {
    netWpm,
    rawWpm,
    accuracy,
    hasStabilizedWpm,
    correctWordChars,
    rawChars,
    correctKeystrokes: safeCorrectKeys,
    incorrectKeystrokes: safeIncorrectKeys,
    missedChars,
    extraChars,
    correctWords,
    incorrectWords,
    totalTargetWords: targetWords.length,
    isComplete,
    meetsBenchmark,
    words,
  };
}
