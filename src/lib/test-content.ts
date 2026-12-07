/**
 * Shared rules for test content that both the API and the UI must agree on.
 */

/** What a completion gap looks like on screen. */
export const GAP_MARKER = '__________';

const COMPLETION_CATEGORIES = new Set(['FILL_BLANKS', 'SUMMARY_COMPLETION']);

/**
 * Older content marked the answer inside the prompt with square brackets, e.g.
 * "mixed with chili peppers and [cornmeal]". Replace any bracketed text in a
 * completion prompt with a blank so the answer is never sent to the browser.
 */
export function maskCompletionPrompt(category: unknown, promptText: unknown): unknown {
  if (typeof promptText !== 'string' || !COMPLETION_CATEGORIES.has(String(category))) {
    return promptText;
  }
  return promptText.replace(/\[[^\]]*\]/g, GAP_MARKER);
}

export const CAMBRIDGE_CATEGORY = 'cambridge_companion';

/**
 * A Cambridge Companion answer key is only used once an admin has confirmed it
 * against the printed book (content_json.answerKeyVerified === true). Mock
 * tests written in-house are always usable.
 *
 * Pass `answerKeyVerified` directly when the row was selected with a JSON
 * path, or the full `content_json`.
 */
export function isAnswerKeyTrusted(test: {
  test_category?: unknown;
  content_json?: unknown;
  answer_key_verified?: unknown;
}): boolean {
  if (test.test_category !== CAMBRIDGE_CATEGORY) return true;
  if (test.answer_key_verified !== undefined) {
    return test.answer_key_verified === true || test.answer_key_verified === 'true';
  }
  const content = test.content_json;
  return (
    typeof content === 'object' &&
    content !== null &&
    (content as { answerKeyVerified?: unknown }).answerKeyVerified === true
  );
}
