/**
 * Checks a Reading or Listening test before it goes live: structure, answer
 * key, word limits, answer leaks and how close the paper is to the real test.
 * Errors block an upload; warnings are shown to the author.
 *
 * Runs in the admin upload API, in the admin page's "Check content" button,
 * and on the seed file (npm run check:content).
 */
import type { QuestionItem } from './types';
import { isQuestionCategory, getAnswerMode, getQuestionTypeLabel } from './question-types';
import {
  CAMBRIDGE_CATEGORY,
  type ExamQuestionGroup,
  findEvidenceRange,
  findGapNumbers,
  formatWordLimit,
  getExamQuestions,
  getLayoutTexts,
  normalizeTestContent,
  parseOption,
  passageParagraphs,
  type ExamContent,
  type ExamSection,
  type ObjectiveModule,
} from './test-content';
import {
  expandOptionalWords,
  extractOptionToken,
  fitsWordLimit,
  normalizeTypedAnswer,
} from './ielts-scoring';

export interface ValidationReport {
  errors: string[];
  warnings: string[];
  summary: {
    questionCount: number;
    sectionCount: number;
    /** Words per reading passage. */
    passageWords: number[];
  };
}

export interface ValidationInput {
  moduleType: string;
  testCategory?: string;
  content: unknown;
  answerKey?: unknown;
  audioUrl?: string | null;
}

const READING_TOTAL_WORDS = { min: 2150, max: 2750 };
const TFNG_VALUES = new Set(['true', 'false', 'not given', 't', 'f', 'ng']);
const YNNG_VALUES = new Set(['yes', 'no', 'not given', 'y', 'n', 'ng']);
const SHORT_FORMS: Record<string, string> = { t: 'true', f: 'false', y: 'yes', n: 'no', ng: 'not given' };

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

/** Plain text of passage HTML. */
export function htmlToText(html: string): string {
  return html
    .replace(/<(br|\/p|\/div|\/li|\/h\d)[^>]*>/gi, ' ')
    .replace(/<[^>]+>/g, ' ')
    .replace(/&nbsp;/g, ' ')
    .replace(/&amp;/g, '&')
    .replace(/&quot;/g, '"')
    .replace(/&#39;|&apos;/g, "'")
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&#(\d+);/g, (_m, code) => String.fromCharCode(Number(code)))
    .replace(/\s+/g, ' ')
    .trim();
}

export function countWords(text: string): number {
  const trimmed = text.trim();
  return trimmed ? trimmed.split(/\s+/).length : 0;
}

function escapeRegExp(value: string): string {
  return value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

/** Whole-word search in text that has already been through normalizeTypedAnswer. */
function containsPhrase(normalizedText: string, normalizedPhrase: string): boolean {
  if (!normalizedPhrase) return false;
  return new RegExp(`(?<![a-z0-9])${escapeRegExp(normalizedPhrase)}(?![a-z0-9])`).test(normalizedText);
}

function answerVariants(question: QuestionItem): string[] {
  return Array.from(
    new Set(
      question.correctAnswers
        .flatMap((a) => expandOptionalWords(String(a)))
        .map((v) => normalizeTypedAnswer(v))
        .filter(Boolean)
    )
  );
}

function optionValues(options: string[] | undefined): string[] {
  return (options ?? []).map((o) => parseOption(o).value.toLowerCase());
}

function formatList(numbers: number[]): string {
  return numbers.join(', ');
}

/** Raw-shape problems that normalisation would silently skip. */
function checkRawShape(content: unknown, errors: string[], warnings: string[]) {
  if (!isRecord(content) || !Array.isArray(content.sections)) return;
  content.sections.forEach((section, sIdx) => {
    if (!isRecord(section)) {
      errors.push(`Section ${sIdx + 1} is not an object.`);
      return;
    }
    const where = `Section ${section.sectionNumber ?? sIdx + 1}`;
    if (Array.isArray(section.questionGroups) && Array.isArray(section.questions) && section.questions.length > 0) {
      warnings.push(`${where} has both "questionGroups" and "questions"; "questions" is ignored.`);
    }
    const groups = Array.isArray(section.questionGroups) ? section.questionGroups : [];
    groups.forEach((group, gIdx) => {
      if (!isRecord(group)) {
        errors.push(`${where}, group ${gIdx + 1} is not an object.`);
        return;
      }
      if (group.category !== undefined && !isQuestionCategory(group.category)) {
        errors.push(`${where}, group ${gIdx + 1}: unknown question type "${String(group.category)}".`);
      }
      if (!Array.isArray(group.questions) || group.questions.length === 0) {
        errors.push(`${where}, group ${gIdx + 1} has no questions.`);
      }
      if (group.layout !== undefined && !isRecord(group.layout)) {
        errors.push(`${where}, group ${gIdx + 1}: "layout" must be an object.`);
      }
    });
    const items = [
      ...(Array.isArray(section.questions) ? section.questions : []),
      ...groups.flatMap((g) => (isRecord(g) && Array.isArray(g.questions) ? g.questions : [])),
    ];
    for (const item of items) {
      if (!isRecord(item)) continue;
      const num = Number(item.questionNumber);
      if (!Number.isInteger(num) || num < 1) {
        errors.push(`${where}: a question has no valid "questionNumber".`);
      }
      if (item.category !== undefined && !isQuestionCategory(item.category)) {
        errors.push(`Question ${item.questionNumber}: unknown question type "${String(item.category)}".`);
      }
    }
  });
}

function checkNumbering(exam: ExamContent, moduleType: ObjectiveModule, errors: string[], warnings: string[]) {
  const numbers = getExamQuestions(exam).map((q) => q.questionNumber);
  const seen = new Set<number>();
  const duplicates = new Set<number>();
  for (const n of numbers) {
    if (seen.has(n)) duplicates.add(n);
    seen.add(n);
  }
  if (duplicates.size > 0) errors.push(`Question numbers used more than once: ${formatList([...duplicates])}.`);
  const missing: number[] = [];
  for (let n = 1; n <= 40; n++) if (!seen.has(n)) missing.push(n);
  if (missing.length > 0) errors.push(`Missing question numbers: ${formatList(missing)}. A paper has Questions 1–40.`);
  const extra = [...seen].filter((n) => n > 40);
  if (extra.length > 0) errors.push(`Question numbers above 40: ${formatList(extra)}.`);

  let previousMax = 0;
  for (const section of exam.sections) {
    const nums = section.groups.flatMap((g) => g.questions.map((q) => q.questionNumber));
    if (nums.length === 0) continue;
    if (Math.min(...nums) <= previousMax) {
      errors.push(`Section ${section.sectionNumber}: its questions overlap with the previous section's numbers.`);
    }
    previousMax = Math.max(...nums);
  }

  if (moduleType === 'reading') {
    if (exam.sections.length !== 3) {
      warnings.push(`Academic Reading has 3 passages; this test has ${exam.sections.length}.`);
    }
    for (const section of exam.sections) {
      const count = section.groups.reduce((sum, g) => sum + g.questions.length, 0);
      if (count < 12 || count > 15) {
        warnings.push(`Passage ${section.sectionNumber} has ${count} questions; real passages have 13 or 14.`);
      }
    }
  } else {
    if (exam.sections.length !== 4) {
      warnings.push(`Listening has 4 parts; this test has ${exam.sections.length}.`);
    }
    for (const section of exam.sections) {
      const count = section.groups.reduce((sum, g) => sum + g.questions.length, 0);
      if (count !== 10) warnings.push(`Part ${section.sectionNumber} has ${count} questions; each real part has 10.`);
    }
  }
}

function checkGroup(
  group: ExamQuestionGroup,
  ctx: {
    moduleType: ObjectiveModule;
    passageText: string | null;
    isKeyOnly: boolean;
    errors: string[];
    warnings: string[];
    noExplanation: number[];
  }
) {
  const { errors, warnings } = ctx;
  const where = group.heading;
  const mode = getAnswerMode(group.category);
  const n = group.questions.length;
  const groupOptions = optionValues(group.options);

  for (const q of group.questions) {
    if (q.correctAnswers.length === 0) errors.push(`Question ${q.questionNumber} has no answer in the key.`);
    if (!ctx.isKeyOnly && !q.explanation.trim()) ctx.noExplanation.push(q.questionNumber);
  }
  if (ctx.isKeyOnly) return;

  // ---- Choice types ------------------------------------------------------
  if (group.category === 'TFNG' || group.category === 'YNNG') {
    const allowed = group.category === 'TFNG' ? TFNG_VALUES : YNNG_VALUES;
    const used = new Set<string>();
    for (const q of group.questions) {
      const bad = q.correctAnswers.filter((a) => !allowed.has(a.trim().toLowerCase()));
      if (bad.length > 0) errors.push(`Question ${q.questionNumber}: "${bad.join('", "')}" is not a valid ${getQuestionTypeLabel(group.category)} answer.`);
      const main = q.correctAnswers[0]?.trim().toLowerCase();
      if (main) used.add(SHORT_FORMS[main] ?? main);
      if (!q.promptText.trim()) errors.push(`Question ${q.questionNumber} has no statement.`);
    }
    if (n >= 4) {
      const expected = group.category === 'TFNG' ? ['true', 'false', 'not given'] : ['yes', 'no', 'not given'];
      const unused = expected.filter((v) => !used.has(v));
      if (unused.length > 0) {
        warnings.push(`${where}: no answer is ${unused.map((u) => u.toUpperCase()).join(' or ')}. Real sets of 4 or more use all three answers.`);
      }
    }
    return;
  }

  if (mode === 'choice' || mode === 'multi') {
    const needsSharedList = !['MCQ_SINGLE', 'MCQ_MULTIPLE'].includes(group.category);
    for (const q of group.questions) {
      const values = q.options ? optionValues(q.options) : groupOptions;
      if (values.length === 0) {
        errors.push(`Question ${q.questionNumber} has no options to choose from.`);
        continue;
      }
      for (const answer of q.correctAnswers) {
        const tokens = answer.split(/[,/]+/).map((a) => extractOptionToken(a)).filter(Boolean);
        const unknown = tokens.filter((t) => !values.includes(t));
        if (unknown.length > 0) {
          errors.push(`Question ${q.questionNumber}: answer "${answer}" is not one of the options.`);
        }
      }
      if (group.category !== 'MCQ_SINGLE' && group.category !== 'MCQ_MULTIPLE' && !q.promptText.trim() && !group.layout) {
        errors.push(`Question ${q.questionNumber} has no statement or gap to match.`);
      }
    }
    if (needsSharedList && groupOptions.length === 0) {
      errors.push(`${where}: ${getQuestionTypeLabel(group.category)} needs one shared "options" list on the group.`);
    }

    if (group.category === 'MCQ_MULTIPLE' && n > 1) {
      if (groupOptions.length === 0) errors.push(`${where}: "choose ${n}" questions need the options on the group.`);
      if (!group.prompt) errors.push(`${where}: add the shared question as the group's "prompt".`);
      const sets = group.questions.map((q) =>
        Array.from(new Set(q.correctAnswers.flatMap((a) => a.split(/[,/]+/)).map((a) => extractOptionToken(a)).filter(Boolean))).sort().join(',')
      );
      if (new Set(sets).size > 1) errors.push(`${where}: every question in a "choose ${n}" set must list the same correct letters.`);
      if (sets[0] && sets[0].split(',').length !== n) {
        errors.push(`${where}: "choose ${n}" needs exactly ${n} correct letters; the key has ${sets[0].split(',').length}.`);
      }
    }

    const reusable = group.optionsReusable || group.category === 'MATCHING_INFORMATION' || group.category === 'MATCHING_FEATURES';
    if (needsSharedList && groupOptions.length > 0) {
      if (!reusable) {
        const counts = new Map<string, number[]>();
        for (const q of group.questions) {
          const token = extractOptionToken(q.correctAnswers[0] ?? '');
          if (token) counts.set(token, [...(counts.get(token) ?? []), q.questionNumber]);
        }
        for (const [token, qs] of counts) {
          if (qs.length > 1) {
            errors.push(`${where}: option "${token}" is the answer to Questions ${formatList(qs)}, but each option can be used only once. Set "optionsReusable": true if that is intended.`);
          }
        }
      }
      const minOptions = group.category === 'MATCHING_HEADINGS' || group.category === 'SENTENCE_ENDINGS' || group.category === 'SUMMARY_WORD_LIST' ? n + 2 : n;
      if (!reusable && groupOptions.length < minOptions) {
        warnings.push(`${where}: ${groupOptions.length} options for ${n} questions. Real tests give at least two extra options as distractors.`);
      }
    }

    if (group.category === 'MAP_LABELLING' && !group.image) {
      errors.push(`${where}: map labelling needs an "image".`);
    }
    if (group.category === 'SUMMARY_WORD_LIST') checkGaps(group, errors);
    return;
  }

  // ---- Typed answers -----------------------------------------------------
  if (group.category === 'DIAGRAM_LABELLING' && !group.image) {
    errors.push(`${where}: diagram labelling needs an "image".`);
  }
  if (!group.wordLimit) {
    warnings.push(`${where}: no "wordLimit" is set, so the instructions don't state one and long answers aren't marked wrong.`);
  }
  checkGaps(group, errors);

  const layoutTexts = getLayoutTexts(group.layout);
  for (const q of group.questions) {
    const variants = answerVariants(q);
    if (variants.length === 0) continue;

    if (group.wordLimit) {
      const tooLong = variants.filter((v) => !fitsWordLimit(v, group.wordLimit));
      if (tooLong.length === variants.length) {
        errors.push(`Question ${q.questionNumber}: every accepted answer is longer than ${formatWordLimit(group.wordLimit)}.`);
      } else if (tooLong.length > 0) {
        warnings.push(`Question ${q.questionNumber}: "${tooLong.join('", "')}" is over ${formatWordLimit(group.wordLimit)} and can never be marked correct.`);
      }
    }

    // The answer must not be printed next to its own gap.
    const context = [q.promptText, ...layoutTexts.filter((t) => findGapNumbers(t).includes(q.questionNumber))]
      .map((t) => normalizeTypedAnswer(t.replace(/\{\{\s*\d+\s*\}\}/g, ' ')))
      .join(' | ');
    const leaked = variants.filter((v) => v.length >= 3 && containsPhrase(context, v));
    if (leaked.length > 0) {
      errors.push(`Question ${q.questionNumber}: the answer "${leaked[0]}" already appears in the question text.`);
    }

    if (ctx.moduleType === 'reading' && ctx.passageText !== null) {
      const found = variants.some((v) => containsPhrase(ctx.passageText as string, v));
      if (!found) {
        errors.push(`Question ${q.questionNumber}: none of the accepted answers (${q.correctAnswers.join(', ')}) appear word for word in the passage. Reading answers must be copied from the text.`);
      }
    }
  }
}

/** Every question needs exactly one gap: {{n}} in the layout, or in its own prompt. */
function checkGaps(group: ExamQuestionGroup, errors: string[]) {
  const numbers = new Set(group.questions.map((q) => q.questionNumber));
  const layoutGaps = getLayoutTexts(group.layout).flatMap((t) => findGapNumbers(t));
  for (const gap of layoutGaps) {
    if (!numbers.has(gap)) errors.push(`${group.heading}: the layout has a gap {{${gap}}} for a question that isn't in this group.`);
  }
  for (const q of group.questions) {
    const inLayout = layoutGaps.filter((g) => g === q.questionNumber).length;
    const promptGaps = findGapNumbers(q.promptText);
    const wrongPromptGap = promptGaps.find((g) => g !== q.questionNumber);
    if (wrongPromptGap !== undefined) {
      errors.push(`Question ${q.questionNumber}: its prompt contains the gap {{${wrongPromptGap}}}.`);
    }
    if (inLayout > 1) errors.push(`Question ${q.questionNumber}: its gap appears ${inLayout} times in the layout.`);
    if (group.layout && inLayout === 0) {
      errors.push(`Question ${q.questionNumber}: the layout has no {{${q.questionNumber}}} gap.`);
    }
    if (!group.layout && !q.promptText.trim() && group.category !== 'DIAGRAM_LABELLING') {
      errors.push(`Question ${q.questionNumber} has no prompt and its group has no layout.`);
    }
  }
}

function checkMcqBalance(exam: ExamContent, warnings: string[]) {
  const singles = exam.sections.flatMap((s) =>
    s.groups.filter((g) => g.category === 'MCQ_SINGLE').flatMap((g) => g.questions)
  );
  if (singles.length === 0) return;
  const letterCounts = new Map<string, number>();
  const longest: number[] = [];
  for (const q of singles) {
    const letter = extractOptionToken(q.correctAnswers[0] ?? '');
    letterCounts.set(letter, (letterCounts.get(letter) ?? 0) + 1);
    const options = (q.options ?? []).map((o) => parseOption(o));
    const right = options.find((o) => o.value.toLowerCase() === letter);
    if (right && options.length > 1) {
      const others = options.filter((o) => o !== right).map((o) => o.text.length);
      if (right.text.length > Math.max(...others) * 1.25) longest.push(q.questionNumber);
    }
  }
  if (singles.length >= 6) {
    for (const [letter, count] of letterCounts) {
      if (count / singles.length > 0.4) {
        warnings.push(`Multiple choice: ${count} of ${singles.length} answers are ${letter.toUpperCase()}. Spread the correct letters more evenly.`);
      }
    }
  }
  if (longest.length >= 3 && longest.length >= singles.length / 3) {
    warnings.push(`Multiple choice: the correct option is clearly the longest in Questions ${formatList(longest)}. Test-wise students can guess these.`);
  }
}

function checkPassages(exam: ExamContent, errors: string[], warnings: string[]): number[] {
  const words = exam.sections.map((s) => countWords(htmlToText(s.passageHtml ?? '')));
  exam.sections.forEach((s, idx) => {
    if (!s.passageHtml?.trim()) errors.push(`Passage ${s.sectionNumber} has no text ("passageHtml").`);
    else if (words[idx] < 600) warnings.push(`Passage ${s.sectionNumber} has ${words[idx]} words; real passages are usually 700–1,000.`);
  });
  const total = words.reduce((a, b) => a + b, 0);
  if (exam.readingVariant === 'academic' && (total < READING_TOTAL_WORDS.min || total > READING_TOTAL_WORDS.max)) {
    warnings.push(`The three passages total ${total.toLocaleString('en-US')} words; real Academic papers have about 2,150–2,750.`);
  }
  if (words.length === 3 && words[2] > 0 && words[2] < Math.min(words[0], words[1])) {
    warnings.push('Passage 3 is the shortest passage. In the real test, passages get longer and harder.');
  }
  return words;
}

function checkAnswerKey(
  exam: ExamContent,
  answerKey: unknown,
  moduleType: ObjectiveModule,
  errors: string[],
  warnings: string[]
) {
  if (answerKey === undefined || answerKey === null) return;
  if (!isRecord(answerKey)) {
    errors.push('The answer key must be a JSON object like { "1": { "category": "TFNG", "correctAnswers": ["TRUE"] } }.');
    return;
  }
  const keyExam = normalizeTestContent({}, { moduleType, answerKey });
  const keyQuestions = new Map(getExamQuestions(keyExam).map((q) => [q.questionNumber, q]));
  const mismatched: number[] = [];
  for (const q of getExamQuestions(exam)) {
    const k = keyQuestions.get(q.questionNumber);
    if (!k) continue;
    const a = [...q.correctAnswers].map((x) => x.trim().toLowerCase()).sort().join('|');
    const b = [...k.correctAnswers].map((x) => x.trim().toLowerCase()).sort().join('|');
    if (a !== b) mismatched.push(q.questionNumber);
  }
  if (mismatched.length > 0) {
    errors.push(`The separate answer key disagrees with the content for Questions ${formatList(mismatched)}. Leave the answer key empty: answers are read from the content.`);
  } else {
    warnings.push('The separate answer key is ignored because the content already holds the answers.');
  }
}

/** Types whose answers come in the same order as the text, as in the real test. */
const IN_ORDER_TYPES = new Set([
  'TFNG',
  'YNNG',
  'MCQ_SINGLE',
  'SENTENCE_COMPLETION',
  'NOTE_COMPLETION',
  'TABLE_COMPLETION',
  'FLOWCHART_COMPLETION',
  'FORM_COMPLETION',
  'SHORT_ANSWER',
  'FILL_BLANKS',
]);

/** The passage paragraphs or the spoken lines of a section, for finding evidence. */
function sourceTexts(section: ExamSection, moduleType: ObjectiveModule): string[] {
  if (moduleType === 'reading') return passageParagraphs(section.passageHtml);
  return (section.transcript ?? []).map((line) => line.text ?? '');
}

/** Where evidence sits in a section: paragraph/line index, then offset. -1 if absent. */
function locateEvidence(texts: string[], evidence: string): number {
  for (let i = 0; i < texts.length; i++) {
    const range = findEvidenceRange(texts[i], evidence);
    if (range) return i * 100000 + range[0];
  }
  return -1;
}

/**
 * Evidence quotes must be found in the passage or script (they are highlighted
 * on the review screen), and in-order question types should follow the text.
 */
function checkEvidence(exam: ExamContent, moduleType: ObjectiveModule, errors: string[], warnings: string[]) {
  const missing: number[] = [];
  const source = moduleType === 'reading' ? 'passage' : 'script';
  for (const section of exam.sections) {
    const texts = sourceTexts(section, moduleType);
    if (moduleType === 'listening' && texts.length === 0) {
      warnings.push(`Part ${section.sectionNumber} has no "transcript", so students can't check the recording when they review.`);
      continue;
    }
    const spoken = normalizeTypedAnswer(texts.join(' | '));
    for (const group of section.groups) {
      const positions: Array<{ q: number; at: number }> = [];
      for (const q of group.questions) {
        if (!q.evidence) {
          missing.push(q.questionNumber);
        } else {
          const at = locateEvidence(texts, q.evidence);
          if (at === -1) {
            errors.push(`Question ${q.questionNumber}: its "evidence" is not in the ${source} of ${moduleType === 'reading' ? 'Passage' : 'Part'} ${section.sectionNumber} (it must be copied exactly, within one ${moduleType === 'reading' ? 'paragraph' : 'line'}).`);
          } else {
            positions.push({ q: q.questionNumber, at });
          }
        }
        if (moduleType === 'listening' && getAnswerMode(group.category) === 'typed') {
          const heard = answerVariants(q).some((v) => containsPhrase(spoken, v));
          if (!heard) {
            warnings.push(`Question ${q.questionNumber}: no accepted answer is said word for word in the script. Check it is spelled out or clearly heard.`);
          }
        }
      }
      const ordered = IN_ORDER_TYPES.has(group.category) || (moduleType === 'listening' && group.category !== 'MCQ_MULTIPLE');
      if (ordered) {
        for (let i = 1; i < positions.length; i++) {
          if (positions[i].at < positions[i - 1].at) {
            warnings.push(`${group.heading}: the answer to Question ${positions[i].q} comes before Question ${positions[i - 1].q} in the ${source}. In the real test these answers follow the order of the text.`);
            break;
          }
        }
      }
    }
  }
  if (missing.length > 0) {
    warnings.push(`No "evidence" for Questions ${formatList(missing)}, so the review screen can't show where the answer is.`);
  }
}

export function validateTestUpload(input: ValidationInput): ValidationReport {
  const errors: string[] = [];
  const warnings: string[] = [];
  const report = (passageWords: number[] = [], exam?: ExamContent): ValidationReport => ({
    errors,
    warnings,
    summary: {
      questionCount: exam ? getExamQuestions(exam).length : 0,
      sectionCount: exam ? exam.sections.length : 0,
      passageWords,
    },
  });

  if (input.moduleType !== 'reading' && input.moduleType !== 'listening') {
    if (!isRecord(input.content) && !Array.isArray(input.content)) errors.push('Content must be a JSON object.');
    return report();
  }
  const moduleType: ObjectiveModule = input.moduleType;

  checkRawShape(input.content, errors, warnings);
  const contentExam = normalizeTestContent(input.content, { moduleType });
  const contentHasQuestions = getExamQuestions(contentExam).length > 0;
  const isCambridge = input.testCategory === CAMBRIDGE_CATEGORY;

  if (!contentHasQuestions) {
    if (!isCambridge) {
      errors.push('The content has no questions. Full mock tests need "sections" with "questionGroups".');
      return report();
    }
    // Cambridge Companion: the student has the printed book; only the key is stored.
    const keyExam = normalizeTestContent({}, { moduleType, answerKey: input.answerKey });
    if (getExamQuestions(keyExam).length === 0) {
      errors.push('A Cambridge Companion upload needs an answer key for Questions 1–40.');
      return report();
    }
    checkNumbering(keyExam, moduleType, errors, []);
    const noExplanation: number[] = [];
    for (const group of keyExam.sections.flatMap((s) => s.groups)) {
      checkGroup(group, { moduleType, passageText: null, isKeyOnly: true, errors, warnings, noExplanation });
    }
    return report([], keyExam);
  }

  checkNumbering(contentExam, moduleType, errors, warnings);
  checkAnswerKey(contentExam, input.answerKey, moduleType, errors, warnings);

  let passageWords: number[] = [];
  if (moduleType === 'reading') {
    passageWords = checkPassages(contentExam, errors, warnings);
  } else {
    if (input.audioUrl !== undefined && !input.audioUrl) {
      errors.push('A Listening test needs an audio URL.');
    }
    contentExam.sections.slice(1).forEach((s) => {
      if (s.audioTimestampStart === undefined) {
        warnings.push(`Part ${s.sectionNumber} has no "audioTimestampStart", so the player can't show which part is playing.`);
      }
    });
  }

  const noExplanation: number[] = [];
  for (const section of contentExam.sections) {
    const passageText =
      moduleType === 'reading' && section.passageHtml ? normalizeTypedAnswer(htmlToText(section.passageHtml)) : null;
    for (const group of section.groups) {
      checkGroup(group, { moduleType, passageText, isKeyOnly: false, errors, warnings, noExplanation });
    }
  }
  if (noExplanation.length > 0) {
    warnings.push(`No explanation for Questions ${formatList(noExplanation)}. Students see explanations when they review their answers.`);
  }
  checkEvidence(contentExam, moduleType, errors, warnings);
  checkMcqBalance(contentExam, warnings);

  return report(passageWords, contentExam);
}
