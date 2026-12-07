/**
 * Shared rules for test content that the API, the exam UI, the marker and the
 * content checker must agree on.
 */
import type {
  AnswerWordLimit,
  CompletionLayout,
  NoteLine,
  QuestionCategory,
  QuestionItem,
  ReadingVariant,
  TranscriptLine,
} from './types';
import { getAnswerMode, isQuestionCategory } from './question-types';

/** What a completion gap looks like on screen. */
export const GAP_MARKER = '__________';

/** A gap inside prompt or layout text: {{12}} is the gap for question 12. */
export const GAP_TOKEN_PATTERN = /\{\{\s*(\d{1,2})\s*\}\}/g;

/**
 * Older content marked the answer inside the prompt with square brackets, e.g.
 * "mixed with chili peppers and [cornmeal]". Replace any bracketed text in a
 * typed-answer prompt with a blank so the answer is never sent to the browser.
 */
export function maskCompletionPrompt(category: unknown, promptText: unknown): unknown {
  if (typeof promptText !== 'string' || getAnswerMode(String(category)) !== 'typed') {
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

// ---------------------------------------------------------------------------
// Normalised exam content
// ---------------------------------------------------------------------------

export type ObjectiveModule = 'reading' | 'listening';

/** A question group with everything resolved: defaults filled in, items sorted. */
export interface ExamQuestionGroup {
  category: QuestionCategory;
  firstQuestion: number;
  lastQuestion: number;
  /** "Questions 1–7" */
  heading: string;
  /** The stated instructions, or the standard wording for this type. */
  instructions: string;
  title?: string;
  prompt?: string;
  options?: string[];
  optionsReusable: boolean;
  wordLimit?: AnswerWordLimit;
  layout?: CompletionLayout;
  image?: { src: string; alt: string };
  questions: QuestionItem[];
}

export interface ExamSection {
  sectionNumber: number;
  title: string;
  passageHtml?: string;
  audioTimestampStart?: number;
  /** Listening script. Removed by stripAnswers. */
  transcript?: TranscriptLine[];
  groups: ExamQuestionGroup[];
}

export interface ExamContent {
  readingVariant: ReadingVariant;
  sections: ExamSection[];
}

type UnknownRecord = Record<string, unknown>;

function isRecord(value: unknown): value is UnknownRecord {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

function asString(value: unknown): string {
  return typeof value === 'string' ? value : '';
}

function asStringArray(value: unknown): string[] | undefined {
  if (!Array.isArray(value)) return undefined;
  return value.map((v) => String(v));
}

function parseCorrectAnswers(value: unknown): string[] {
  if (Array.isArray(value)) return value.map((v) => String(v)).filter((v) => v.trim() !== '');
  if (typeof value === 'string' || typeof value === 'number') {
    const str = String(value);
    return str.trim() ? [str] : [];
  }
  return [];
}

function parseWordLimit(value: unknown): AnswerWordLimit | undefined {
  if (!isRecord(value)) return undefined;
  const words = Number(value.words);
  if (!Number.isInteger(words) || words < 0 || words > 10) return undefined;
  const number = value.number === true;
  if (words === 0 && !number) return undefined;
  return { words, number };
}

function parseLayout(value: unknown): CompletionLayout | undefined {
  if (!isRecord(value)) return undefined;
  const title = typeof value.title === 'string' ? value.title : undefined;
  switch (value.kind) {
    case 'notes': {
      if (!Array.isArray(value.lines)) return undefined;
      const lines: Array<string | NoteLine> = value.lines.map((line) => {
        if (typeof line === 'string') return line;
        if (isRecord(line)) {
          return {
            text: asString(line.text),
            indent: typeof line.indent === 'number' ? line.indent : undefined,
            heading: line.heading === true ? true : undefined,
          };
        }
        return String(line);
      });
      return { kind: 'notes', title, lines };
    }
    case 'form': {
      if (!Array.isArray(value.rows)) return undefined;
      return {
        kind: 'form',
        title,
        rows: value.rows.filter(isRecord).map((row) => ({
          label: asString(row.label),
          value: asString(row.value),
        })),
      };
    }
    case 'table': {
      if (!Array.isArray(value.rows)) return undefined;
      return {
        kind: 'table',
        title,
        columns: asStringArray(value.columns) ?? [],
        rows: value.rows.map((row) => asStringArray(row) ?? []),
      };
    }
    case 'flowchart':
      return Array.isArray(value.steps)
        ? { kind: 'flowchart', title, steps: value.steps.map((s) => String(s)) }
        : undefined;
    case 'summary':
      return Array.isArray(value.paragraphs)
        ? { kind: 'summary', title, paragraphs: value.paragraphs.map((p) => String(p)) }
        : undefined;
    default:
      return undefined;
  }
}

function parseQuestion(raw: unknown, fallbackCategory?: QuestionCategory): QuestionItem | null {
  if (!isRecord(raw)) return null;
  const questionNumber = Number(raw.questionNumber);
  if (!Number.isInteger(questionNumber) || questionNumber < 1) return null;
  const category = isQuestionCategory(raw.category)
    ? raw.category
    : (fallbackCategory ?? 'FILL_BLANKS');
  const item: QuestionItem = {
    questionNumber,
    category,
    promptText: asString(raw.promptText),
    correctAnswers: parseCorrectAnswers(raw.correctAnswers),
    explanation: asString(raw.explanation),
  };
  const options = asStringArray(raw.options);
  if (options && options.length > 0) item.options = options;
  if (typeof raw.evidence === 'string' && raw.evidence.trim()) item.evidence = raw.evidence.trim();
  if (isRecord(raw.position)) {
    const x = Number(raw.position.x);
    const y = Number(raw.position.y);
    if (Number.isFinite(x) && Number.isFinite(y)) item.position = { x, y };
  }
  return item;
}

function parseTranscript(value: unknown): TranscriptLine[] | undefined {
  if (!Array.isArray(value)) return undefined;
  const lines: TranscriptLine[] = [];
  for (const raw of value) {
    if (!isRecord(raw)) continue;
    const pause = Number(raw.pause);
    if (Number.isFinite(pause) && pause > 0) {
      lines.push({ pause });
    } else if (typeof raw.text === 'string' && raw.text.trim()) {
      lines.push({ speaker: typeof raw.speaker === 'string' ? raw.speaker : undefined, text: raw.text });
    }
  }
  return lines.length > 0 ? lines : undefined;
}

function byNumber(a: QuestionItem, b: QuestionItem) {
  return a.questionNumber - b.questionNumber;
}

interface DraftGroup {
  category: QuestionCategory;
  instructions?: string;
  title?: string;
  prompt?: string;
  options?: string[];
  optionsReusable?: boolean;
  wordLimit?: AnswerWordLimit;
  layout?: CompletionLayout;
  image?: { src: string; alt: string };
  questions: QuestionItem[];
}

function parseGroup(raw: unknown): DraftGroup | null {
  if (!isRecord(raw) || !Array.isArray(raw.questions)) return null;
  const firstRawCategory = isRecord(raw.questions[0]) ? raw.questions[0].category : undefined;
  const category: QuestionCategory = isQuestionCategory(raw.category)
    ? raw.category
    : isQuestionCategory(firstRawCategory)
      ? firstRawCategory
      : 'FILL_BLANKS';
  const questions = raw.questions
    .map((q) => parseQuestion(q, category))
    .filter((q): q is QuestionItem => q !== null)
    // Every item in a group is marked as the group's type.
    .map((q) => ({ ...q, category }))
    .sort(byNumber);
  if (questions.length === 0) return null;

  let image: DraftGroup['image'];
  if (isRecord(raw.image) && typeof raw.image.src === 'string' && raw.image.src.trim()) {
    image = { src: raw.image.src.trim(), alt: asString(raw.image.alt) };
  }

  const options = asStringArray(raw.options);
  return {
    category,
    instructions: typeof raw.instructions === 'string' && raw.instructions.trim() ? raw.instructions : undefined,
    title: typeof raw.title === 'string' && raw.title.trim() ? raw.title : undefined,
    prompt: typeof raw.prompt === 'string' && raw.prompt.trim() ? raw.prompt : undefined,
    options: options && options.length > 0 ? options : undefined,
    optionsReusable: raw.optionsReusable === true,
    wordLimit: parseWordLimit(raw.wordLimit),
    layout: parseLayout(raw.layout),
    image,
    questions,
  };
}

/** "B, D" and ["D", "B"] both become "b,d". */
function answerSetKey(answers: string[]): string {
  return Array.from(
    new Set(
      answers
        .flatMap((a) => a.split(/[,/]+/))
        .map((a) => a.trim().toLowerCase())
        .filter(Boolean)
    )
  )
    .sort()
    .join(',');
}

/**
 * Older content lists questions flat. Consecutive questions of the same type
 * become one group, and a matching list repeated on every question is moved
 * up to the group. "Choose several" questions stay on their own unless they
 * share the same set of letters (e.g. Q21 and Q22 both keyed "B, D", the way
 * answer keys print "21–22 IN EITHER ORDER"): those become one choose-TWO set.
 */
function groupFlatQuestions(questions: QuestionItem[]): DraftGroup[] {
  const groups: DraftGroup[] = [];
  for (const q of [...questions].sort(byNumber)) {
    const last = groups[groups.length - 1];
    const lastQ = last?.questions[last.questions.length - 1];
    const sameRun =
      last && last.category === q.category && lastQ && q.questionNumber === lastQ.questionNumber + 1;
    const joinsChooseSet =
      q.category !== 'MCQ_MULTIPLE' ||
      (lastQ !== undefined &&
        answerSetKey(q.correctAnswers).split(',').length > 1 &&
        answerSetKey(q.correctAnswers) === answerSetKey(lastQ.correctAnswers));
    if (sameRun && joinsChooseSet) {
      last.questions.push(q);
    } else {
      groups.push({ category: q.category, questions: [q] });
    }
  }

  // A choose-several set shares its question and options at group level.
  for (const group of groups) {
    if (group.category !== 'MCQ_MULTIPLE' || group.questions.length < 2) continue;
    const first = group.questions[0];
    group.prompt = group.prompt ?? (first.promptText || undefined);
    group.options = group.options ?? first.options;
  }

  for (const group of groups) {
    const mode = getAnswerMode(group.category);
    const isMatching = mode === 'choice' && !['TFNG', 'YNNG', 'MCQ_SINGLE'].includes(group.category);
    if (!isMatching) continue;
    const first = group.questions[0].options;
    const shared =
      first &&
      group.questions.every(
        (q) => q.options && q.options.length === first.length && q.options.every((o, i) => o === first[i])
      );
    if (shared) {
      group.options = first;
      group.questions = group.questions.map((q) => {
        const copy = { ...q };
        delete copy.options;
        return copy;
      });
    }
  }
  return groups;
}

/** Build questions from an answer-key-only upload ({ "1": {...} } or { "1": "answer" }). */
function questionsFromAnswerKey(answerKey: unknown): QuestionItem[] {
  if (!isRecord(answerKey)) return [];
  const questions: QuestionItem[] = [];
  for (const [key, value] of Object.entries(answerKey)) {
    const questionNumber = Number.parseInt(key, 10);
    if (!Number.isInteger(questionNumber) || questionNumber < 1) continue;
    if (isRecord(value)) {
      const parsed = parseQuestion({ ...value, questionNumber });
      if (parsed) {
        if (!parsed.promptText) parsed.promptText = `Question ${questionNumber}`;
        questions.push(parsed);
      }
    } else {
      questions.push({
        questionNumber,
        category: 'FILL_BLANKS',
        promptText: `Question ${questionNumber}`,
        correctAnswers: parseCorrectAnswers(value),
        explanation: '',
      });
    }
  }
  return questions.sort(byNumber);
}

const NUMBER_WORDS = ['ZERO', 'ONE', 'TWO', 'THREE', 'FOUR', 'FIVE', 'SIX', 'SEVEN', 'EIGHT', 'NINE', 'TEN'];

function numberWord(n: number): string {
  return NUMBER_WORDS[n] ?? String(n);
}

/** "NO MORE THAN TWO WORDS AND/OR A NUMBER", "ONE WORD ONLY", ... */
export function formatWordLimit(limit: AnswerWordLimit): string {
  if (limit.words === 0) return 'A NUMBER';
  if (limit.words === 1) return limit.number ? 'ONE WORD AND/OR A NUMBER' : 'ONE WORD ONLY';
  const base = `NO MORE THAN ${numberWord(limit.words)} WORDS`;
  return limit.number ? `${base} AND/OR A NUMBER` : base;
}

export interface ParsedOption {
  /** What gets stored and marked: "A", "iv". */
  value: string;
  /** The option text without its letter. */
  text: string;
  /** The option as written. */
  label: string;
}

/** Split "A. text" / "iv) text" into its letter and text. */
export function parseOption(option: string): ParsedOption {
  const label = option.trim();
  const match = label.match(/^([A-Za-z]{1,4})\s*[.):-]\s+(.+)$/);
  if (match) return { value: match[1], text: match[2], label };
  return { value: label, text: label, label };
}

/** "A–G" for a run of letters, or "A, C or F" otherwise. */
function describeOptionRange(options: string[] | undefined): string {
  if (!options || options.length === 0) return '';
  const values = options.map((o) => parseOption(o).value);
  if (values.length === 1) return values[0];
  const isLetterRun = values.every(
    (v, i) => /^[A-Z]$/.test(v) && v.charCodeAt(0) === values[0].charCodeAt(0) + i
  );
  if (isLetterRun || values.every((v) => /^[ivxlc]+$/i.test(v))) {
    return `${values[0]}–${values[values.length - 1]}`;
  }
  return `${values.slice(0, -1).join(', ')} or ${values[values.length - 1]}`;
}

function boldList(values: string[]): string {
  const bolded = values.map((v) => `**${v}**`);
  if (bolded.length <= 1) return bolded.join('');
  return `${bolded.slice(0, -1).join(', ')} or ${bolded[bolded.length - 1]}`;
}

const LAYOUT_NOUN: Record<CompletionLayout['kind'], string> = {
  notes: 'notes',
  form: 'form',
  table: 'table',
  flowchart: 'flow-chart',
  summary: 'summary',
};

const CATEGORY_NOUN: Partial<Record<QuestionCategory, string>> = {
  NOTE_COMPLETION: 'notes',
  TABLE_COMPLETION: 'table',
  FLOWCHART_COMPLETION: 'flow-chart',
  FORM_COMPLETION: 'form',
  SUMMARY_COMPLETION: 'summary',
  SUMMARY_WORD_LIST: 'summary',
};

interface InstructionContext {
  moduleType: ObjectiveModule;
  readingVariant: ReadingVariant;
  sectionNumber: number;
}

/** The standard IELTS wording for a question group. */
export function defaultGroupInstructions(group: DraftGroup, ctx: InstructionContext): string {
  const source =
    ctx.moduleType === 'listening'
      ? 'the recording'
      : ctx.readingVariant === 'general_training'
        ? 'the text'
        : `Reading Passage ${ctx.sectionNumber}`;
  const options = group.options ?? group.questions[0]?.options;
  const range = describeOptionRange(options);
  const nb = group.optionsReusable ? '\n**NB** You may use any letter more than once.' : '';
  const n = group.questions.length;

  switch (group.category) {
    case 'TFNG':
      return `Do the following statements agree with the information given in ${source}?\nChoose **TRUE** if the statement agrees with the information, **FALSE** if the statement contradicts the information, or **NOT GIVEN** if there is no information on this.`;
    case 'YNNG':
      return `Do the following statements agree with the claims of the writer in ${source}?\nChoose **YES** if the statement agrees with the claims of the writer, **NO** if the statement contradicts the claims of the writer, or **NOT GIVEN** if it is impossible to say what the writer thinks about this.`;
    case 'MCQ_SINGLE': {
      const values = (options ?? []).map((o) => parseOption(o).value);
      return values.length > 0 ? `Choose the correct letter, ${boldList(values)}.` : 'Choose the correct letter.';
    }
    case 'MCQ_MULTIPLE':
      return n > 1
        ? `Choose **${numberWord(n)}** letters, **${range}**.`
        : 'Choose the correct letters.';
    case 'MATCHING_HEADINGS':
      return 'Choose the correct heading for each paragraph from the list of headings below.';
    case 'MATCHING_INFORMATION': {
      const count = options?.length ?? 0;
      const intro =
        ctx.moduleType === 'reading' && count > 0
          ? `${source} has ${numberWord(count).toLowerCase()} paragraphs, **${range}**.\n`
          : '';
      return `${intro}Which paragraph contains the following information?\nChoose the correct letter, **${range}**.${nb}`;
    }
    case 'MATCHING_FEATURES':
      return `Look at the following statements (Questions ${group.questions[0].questionNumber}–${group.questions[n - 1].questionNumber}) and the list below.\nMatch each statement with the correct option, **${range}**.${nb}`;
    case 'SENTENCE_ENDINGS':
      return `Complete each sentence with the correct ending, **${range}**, below.`;
    case 'SUMMARY_WORD_LIST': {
      const noun = group.layout ? LAYOUT_NOUN[group.layout.kind] : 'summary';
      return `Complete the ${noun} using the list of words, **${range}**, below.`;
    }
    case 'MAP_LABELLING':
      return `Label the map below.\nChoose the correct letter, **${range}**.`;
    default: {
      let lead: string;
      if (group.category === 'SHORT_ANSWER') lead = 'Answer the questions below.';
      else if (group.category === 'DIAGRAM_LABELLING') lead = 'Label the diagram below.';
      else {
        const noun = group.layout ? LAYOUT_NOUN[group.layout.kind] : (CATEGORY_NOUN[group.category] ?? 'sentences');
        lead = `Complete the ${noun} below.`;
      }
      if (group.wordLimit) {
        const limit = formatWordLimit(group.wordLimit);
        return ctx.moduleType === 'listening'
          ? `${lead}\nWrite **${limit}** for each answer.`
          : `${lead}\nChoose **${limit}** from the passage for each answer.`;
      }
      return ctx.moduleType === 'listening' ? lead : `${lead}\nChoose your answers from the passage.`;
    }
  }
}

function finishGroup(draft: DraftGroup, ctx: InstructionContext): ExamQuestionGroup {
  const first = draft.questions[0].questionNumber;
  const last = draft.questions[draft.questions.length - 1].questionNumber;
  return {
    category: draft.category,
    firstQuestion: first,
    lastQuestion: last,
    heading: first === last ? `Question ${first}` : `Questions ${first}–${last}`,
    instructions: draft.instructions ?? defaultGroupInstructions(draft, ctx),
    title: draft.title,
    prompt: draft.prompt,
    options: draft.options,
    optionsReusable: draft.optionsReusable === true,
    wordLimit: draft.wordLimit,
    layout: draft.layout,
    image: draft.image,
    questions: draft.questions,
  };
}

/**
 * Read any stored content shape (grouped sections, flat sections, a bare
 * question list, or only an answer key) into one grouped form.
 */
export function normalizeTestContent(
  rawContent: unknown,
  options: { moduleType?: ObjectiveModule; answerKey?: unknown } = {}
): ExamContent {
  const moduleType = options.moduleType ?? 'reading';
  const readingVariant: ReadingVariant =
    isRecord(rawContent) && rawContent.readingVariant === 'general_training'
      ? 'general_training'
      : 'academic';

  const sections: ExamSection[] = [];
  const rawSections = isRecord(rawContent) && Array.isArray(rawContent.sections) ? rawContent.sections : null;

  if (rawSections) {
    rawSections.forEach((rawSection, idx) => {
      if (!isRecord(rawSection)) return;
      const sectionNumber = Number(rawSection.sectionNumber) || idx + 1;
      const ctx = { moduleType, readingVariant, sectionNumber };
      let drafts: DraftGroup[] = [];
      if (Array.isArray(rawSection.questionGroups)) {
        drafts = rawSection.questionGroups
          .map(parseGroup)
          .filter((g): g is DraftGroup => g !== null);
      } else if (Array.isArray(rawSection.questions)) {
        drafts = groupFlatQuestions(
          rawSection.questions.map((q) => parseQuestion(q)).filter((q): q is QuestionItem => q !== null)
        );
      }
      drafts.sort((a, b) => a.questions[0].questionNumber - b.questions[0].questionNumber);
      sections.push({
        sectionNumber,
        title: asString(rawSection.title),
        passageHtml: typeof rawSection.passageHtml === 'string' ? rawSection.passageHtml : undefined,
        audioTimestampStart:
          typeof rawSection.audioTimestampStart === 'number' ? rawSection.audioTimestampStart : undefined,
        transcript: parseTranscript(rawSection.transcript),
        groups: drafts.map((d) => finishGroup(d, ctx)),
      });
    });
  } else {
    let flat: QuestionItem[] = [];
    if (Array.isArray(rawContent)) {
      flat = rawContent.map((q) => parseQuestion(q)).filter((q): q is QuestionItem => q !== null);
    } else if (isRecord(rawContent) && Array.isArray(rawContent.questions)) {
      flat = rawContent.questions.map((q) => parseQuestion(q)).filter((q): q is QuestionItem => q !== null);
    }
    if (flat.length > 0) {
      const ctx = { moduleType, readingVariant, sectionNumber: 1 };
      sections.push({ sectionNumber: 1, title: '', groups: groupFlatQuestions(flat).map((d) => finishGroup(d, ctx)) });
    }
  }

  const hasQuestions = sections.some((s) => s.groups.length > 0);
  if (!hasQuestions && options.answerKey !== undefined && options.answerKey !== null) {
    const fromKey = questionsFromAnswerKey(options.answerKey);
    if (fromKey.length > 0) {
      const ctx = { moduleType, readingVariant, sectionNumber: 1 };
      return {
        readingVariant,
        sections: [
          { sectionNumber: 1, title: '', groups: groupFlatQuestions(fromKey).map((d) => finishGroup(d, ctx)) },
        ],
      };
    }
  }

  return { readingVariant, sections };
}

/** Every question in number order. */
export function getExamQuestions(content: ExamContent): QuestionItem[] {
  return content.sections
    .flatMap((s) => s.groups.flatMap((g) => g.questions))
    .sort(byNumber);
}

/** The group a question belongs to. */
export function findQuestionGroup(content: ExamContent, questionNumber: number): ExamQuestionGroup | undefined {
  for (const section of content.sections) {
    for (const group of section.groups) {
      if (group.questions.some((q) => q.questionNumber === questionNumber)) return group;
    }
  }
  return undefined;
}

/**
 * Remove answers, explanations, evidence and Listening scripts before content
 * is sent to the browser.
 */
export function stripAnswers(content: ExamContent): ExamContent {
  return {
    ...content,
    sections: content.sections.map((section) => ({
      sectionNumber: section.sectionNumber,
      title: section.title,
      passageHtml: section.passageHtml,
      audioTimestampStart: section.audioTimestampStart,
      groups: section.groups.map((group) => ({
        ...group,
        questions: group.questions.map((q) => {
          const safe: QuestionItem = {
            questionNumber: q.questionNumber,
            category: q.category,
            promptText: String(maskCompletionPrompt(q.category, q.promptText) ?? ''),
            correctAnswers: [],
            explanation: '',
          };
          if (q.options) safe.options = q.options;
          if (q.position) safe.position = q.position;
          return safe;
        }),
      })),
    })),
  };
}

/** Is this stored test replaced by a newer version (see ReadingListeningTestContent.retired)? */
export function isRetiredTest(contentJson: unknown): boolean {
  return isRecord(contentJson) && contentJson.retired === true;
}

/** The text of a passage, one string per paragraph, for review screens. */
export function passageParagraphs(html: string | undefined): string[] {
  if (!html) return [];
  return html
    .split(/<\/p>|<br\s*\/?>|<\/h\d>|<\/li>|<\/div>/i)
    .map((chunk) => decodeEntities(chunk.replace(/<[^>]+>/g, ' ')).replace(/\s+/g, ' ').trim())
    .filter(Boolean);
}

function decodeEntities(text: string): string {
  return text
    .replace(/&nbsp;/g, ' ')
    .replace(/&quot;/g, '"')
    .replace(/&#39;|&apos;/g, "'")
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&#(\d+);/g, (_m, code) => String.fromCharCode(Number(code)))
    .replace(/&amp;/g, '&');
}

function layoutTexts(layout: CompletionLayout): string[] {
  switch (layout.kind) {
    case 'notes':
      return layout.lines.map((l) => (typeof l === 'string' ? l : l.text));
    case 'form':
      return layout.rows.flatMap((r) => [r.label, r.value]);
    case 'table':
      return [...layout.columns, ...layout.rows.flat()];
    case 'flowchart':
      return layout.steps;
    case 'summary':
      return layout.paragraphs;
  }
}

/** All text in a layout, one string per line/cell/step. */
export function getLayoutTexts(layout: CompletionLayout | undefined): string[] {
  return layout ? layoutTexts(layout).filter((t) => t.trim() !== '') : [];
}

/** Question numbers of every {{n}} gap in a string. */
export function findGapNumbers(text: string): number[] {
  return Array.from(text.matchAll(GAP_TOKEN_PATTERN), (m) => Number(m[1]));
}

function toPlainContext(text: string, questionNumber: number): string {
  return text
    .replace(GAP_TOKEN_PATTERN, (_m, n) => (Number(n) === questionNumber ? GAP_MARKER : '…'))
    .replace(/\*\*/g, '')
    .replace(/\s+/g, ' ')
    .trim();
}

/**
 * A one-line description of a question for the results page: its own prompt,
 * or the line of the notes/table/summary that holds its gap.
 */
export function describeQuestion(group: ExamQuestionGroup | undefined, question: QuestionItem): string {
  const own = question.promptText.trim();
  if (own) return toPlainContext(own, question.questionNumber);
  if (group?.layout) {
    if (group.layout.kind === 'table') {
      const { columns, rows } = group.layout;
      for (const row of rows) {
        const cellIdx = row.findIndex((cell) => findGapNumbers(cell).includes(question.questionNumber));
        if (cellIdx !== -1) {
          const column = columns[cellIdx] ? `${columns[cellIdx]}: ` : '';
          const rowLabel = cellIdx > 0 && row[0] ? `${toPlainContext(row[0], question.questionNumber)} — ` : '';
          return `${rowLabel}${column}${toPlainContext(row[cellIdx], question.questionNumber)}`;
        }
      }
    }
    if (group.layout.kind === 'form') {
      const row = group.layout.rows.find((r) => findGapNumbers(r.value).includes(question.questionNumber));
      if (row) return `${row.label}: ${toPlainContext(row.value, question.questionNumber)}`;
    }
    const line = getLayoutTexts(group.layout).find((t) => findGapNumbers(t).includes(question.questionNumber));
    if (line) {
      // A summary paragraph holds several gaps: show just the sentence with this one.
      const sentence = line
        .split(/(?<=[.!?])\s+/)
        .find((s) => findGapNumbers(s).includes(question.questionNumber));
      return toPlainContext(sentence ?? line, question.questionNumber);
    }
  }
  if (group?.prompt) return group.prompt;
  return `Question ${question.questionNumber}`;
}

function foldChar(ch: string): string {
  if (/[‘’ʼ`]/.test(ch)) return "'";
  if (/[“”]/.test(ch)) return '"';
  if (/[‐-―−]/.test(ch)) return '-';
  return ch.toLowerCase();
}

/**
 * Where `evidence` occurs in `text`, ignoring case, spacing, and curly versus
 * straight quotes. Returns [start, end) in the original text, or null.
 */
export function findEvidenceRange(text: string, evidence: string): [number, number] | null {
  const folded: string[] = [];
  const origin: number[] = [];
  for (let i = 0; i < text.length; i++) {
    const ch = text[i];
    if (/\s/.test(ch)) {
      if (folded.length > 0 && folded[folded.length - 1] !== ' ') {
        folded.push(' ');
        origin.push(i);
      }
      continue;
    }
    folded.push(foldChar(ch));
    origin.push(i);
  }
  const needle = Array.from(evidence.trim().replace(/\s+/g, ' '), foldChar).join('');
  if (!needle) return null;
  const at = folded.join('').indexOf(needle);
  if (at === -1) return null;
  return [origin[at], origin[at + needle.length - 1] + 1];
}
