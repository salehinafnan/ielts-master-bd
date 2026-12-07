import type { QuestionCategory } from './types';

/**
 * How an answer is given and marked.
 * - typed: words or numbers typed into a gap; compared as whole strings.
 * - choice: one option (letter, numeral, TRUE/FALSE/NOT GIVEN).
 * - multi: MCQ "choose TWO/THREE"; each chosen letter fills one question number.
 */
export type AnswerMode = 'typed' | 'choice' | 'multi';

interface QuestionTypeInfo {
  label: string;
  answerMode: AnswerMode;
  /** Study tip shown on results and the dashboard when accuracy is low. */
  tip: string;
}

const COMPLETION_TIP =
  'Predict the kind of word each gap needs (noun, number, adjective), copy the spelling exactly from the text, and never go over the word limit: an answer that is too long is marked wrong.';

export const QUESTION_TYPES: Record<QuestionCategory, QuestionTypeInfo> = {
  TFNG: {
    label: 'True / False / Not Given',
    answerMode: 'choice',
    tip: 'Pay close attention to qualifiers like "all", "some" and "always". If the passage neither confirms nor contradicts the statement, choose NOT GIVEN rather than guessing.',
  },
  YNNG: {
    label: 'Yes / No / Not Given',
    answerMode: 'choice',
    tip: "Judge the writer's opinions and claims, not just the facts. Watch for modal verbs such as \"should\", \"might\" and \"claim\" that signal the writer's view.",
  },
  MCQ_SINGLE: {
    label: 'Multiple Choice (One Answer)',
    answerMode: 'choice',
    tip: 'Rule out options that reuse words from the text but change the meaning, then check the remaining option against the exact sentence it paraphrases.',
  },
  MCQ_MULTIPLE: {
    label: 'Multiple Choice (Choose Two or Three)',
    answerMode: 'multi',
    tip: 'Check each option on its own against the text. Each correct letter earns a mark, so one sure answer is better than two guesses.',
  },
  MATCHING_HEADINGS: {
    label: 'Matching Headings',
    answerMode: 'choice',
    tip: 'Read the first and last sentences of each paragraph to find its main idea before looking at the headings. Headings that match only one detail are usually distractors.',
  },
  MATCHING_INFORMATION: {
    label: 'Matching Information',
    answerMode: 'choice',
    tip: 'The statements are not in passage order and describe a detail, not a main idea. Scan for paraphrases of specific facts, examples or reasons.',
  },
  MATCHING_FEATURES: {
    label: 'Matching Features',
    answerMode: 'choice',
    tip: 'Highlight every mention of each name or feature in the text first, then match statements to what each one actually said or did.',
  },
  SENTENCE_ENDINGS: {
    label: 'Matching Sentence Endings',
    answerMode: 'choice',
    tip: 'Check that the full sentence is both grammatical and true to the text. Several endings will fit grammatically; only one matches the meaning.',
  },
  SUMMARY_WORD_LIST: {
    label: 'Summary Completion (Word List)',
    answerMode: 'choice',
    tip: 'The words in the box are usually paraphrases, not words copied from the text. Decide the word class each gap needs, then find the meaning in the passage.',
  },
  MAP_LABELLING: {
    label: 'Map / Plan Labelling',
    answerMode: 'choice',
    tip: 'Find the starting point on the map before the recording begins, and follow direction words such as "opposite", "next to" and "at the end of".',
  },
  FILL_BLANKS: {
    label: 'Sentence & Note Completion',
    answerMode: 'typed',
    tip: COMPLETION_TIP,
  },
  SENTENCE_COMPLETION: {
    label: 'Sentence Completion',
    answerMode: 'typed',
    tip: COMPLETION_TIP,
  },
  SUMMARY_COMPLETION: {
    label: 'Summary Completion',
    answerMode: 'typed',
    tip: 'Predict the part of speech for each gap and scan the text for synonyms and paraphrases of the words around it. Copy the answer exactly and stay within the word limit.',
  },
  NOTE_COMPLETION: {
    label: 'Note Completion',
    answerMode: 'typed',
    tip: COMPLETION_TIP,
  },
  TABLE_COMPLETION: {
    label: 'Table Completion',
    answerMode: 'typed',
    tip: 'Use the column and row headings to predict each answer. Answers in the same column are usually the same kind of word.',
  },
  FLOWCHART_COMPLETION: {
    label: 'Flow-chart Completion',
    answerMode: 'typed',
    tip: 'Follow the process step by step: the gaps come in the same order as the text, and each step usually needs a noun or a verb.',
  },
  FORM_COMPLETION: {
    label: 'Form Completion',
    answerMode: 'typed',
    tip: 'Listen for spelled names, numbers and dates, and check plurals. Speakers often correct themselves, so write the final answer.',
  },
  DIAGRAM_LABELLING: {
    label: 'Diagram Labelling',
    answerMode: 'typed',
    tip: 'Work out how the diagram is ordered, then find the part of the text that describes it. Labels are usually nouns.',
  },
  SHORT_ANSWER: {
    label: 'Short-answer Questions',
    answerMode: 'typed',
    tip: 'Answer with the exact words from the text, within the word limit. Question words (who, when, how many) tell you what kind of answer to look for.',
  },
};

export function isQuestionCategory(value: unknown): value is QuestionCategory {
  return typeof value === 'string' && Object.prototype.hasOwnProperty.call(QUESTION_TYPES, value);
}

export function getAnswerMode(category: string | undefined): AnswerMode {
  return isQuestionCategory(category) ? QUESTION_TYPES[category].answerMode : 'typed';
}

export function getQuestionTypeLabel(category: string): string {
  return isQuestionCategory(category) ? QUESTION_TYPES[category].label : category;
}

export function getQuestionTypeTip(category: string): string {
  return isQuestionCategory(category)
    ? QUESTION_TYPES[category].tip
    : 'Review your errors carefully and practise focused drills for this question type.';
}
