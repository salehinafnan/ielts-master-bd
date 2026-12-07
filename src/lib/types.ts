/**
 * IELTS Reading and Listening question types. Each type is marked one way
 * (typed words, one choice, or a set of choices); see src/lib/question-types.ts.
 */
export type QuestionCategory =
  // Choose from a fixed list
  | 'TFNG' // True / False / Not Given
  | 'YNNG' // Yes / No / Not Given
  | 'MCQ_SINGLE' // Multiple choice, one answer
  | 'MCQ_MULTIPLE' // Multiple choice, choose TWO/THREE (one question number per answer)
  | 'MATCHING_HEADINGS' // Headings to paragraphs
  | 'MATCHING_INFORMATION' // Which paragraph contains...
  | 'MATCHING_FEATURES' // Statements to people, dates, places...
  | 'SENTENCE_ENDINGS' // Matching sentence endings
  | 'SUMMARY_WORD_LIST' // Summary completion from a box of words (letters)
  | 'MAP_LABELLING' // Map or plan labelling with letters
  // Type words from the passage or recording
  | 'FILL_BLANKS' // Older content: sentence or note completion
  | 'SENTENCE_COMPLETION'
  | 'SUMMARY_COMPLETION' // Summary completion with words from the text
  | 'NOTE_COMPLETION'
  | 'TABLE_COMPLETION'
  | 'FLOWCHART_COMPLETION'
  | 'FORM_COMPLETION'
  | 'DIAGRAM_LABELLING'
  | 'SHORT_ANSWER';

export interface QuestionItem {
  questionNumber: number; // 1 to 40
  category: QuestionCategory;
  /**
   * The statement, question or sentence for this item. A gap can be marked
   * with {{n}} (n = this question number) or __________. Items whose gap sits
   * in the group's layout may leave this empty.
   */
  promptText: string;
  options?: string[]; // Older content: per-question options
  correctAnswers: string[]; // Acceptable answers; "(the) royal court" marks optional words
  explanation: string; // Shown after test completion
  /**
   * The exact words in the passage (Reading) or transcript (Listening) that
   * give the answer. Highlighted when the student reviews the test. For NOT
   * GIVEN, the nearest related text. Never sent to the browser during a test.
   */
  evidence?: string;
  /** Diagram labelling: where the gap sits on the image, as % of width and height. */
  position?: { x: number; y: number };
}

/**
 * Maximum answer length for typed answers, e.g. { words: 2, number: true } is
 * "NO MORE THAN TWO WORDS AND/OR A NUMBER". Answers over the limit are marked
 * wrong, as in the real test.
 */
export interface AnswerWordLimit {
  /** Most words allowed. 0 means only a number is allowed. */
  words: number;
  /** A number may be written as well as (or instead of) the words. */
  number?: boolean;
}

export interface NoteLine {
  text: string;
  /** 0 = top level, 1 = bullet, 2 = sub-bullet. */
  indent?: number;
  heading?: boolean;
}

/**
 * Where the gaps of a completion task are laid out. Gaps are written as {{n}}
 * (the question number) inside any text. **bold** is supported.
 */
export type CompletionLayout =
  | { kind: 'notes'; title?: string; lines: Array<string | NoteLine> }
  | { kind: 'form'; title?: string; rows: Array<{ label: string; value: string }> }
  | { kind: 'table'; title?: string; columns: string[]; rows: string[][] }
  | { kind: 'flowchart'; title?: string; steps: string[] }
  | { kind: 'summary'; title?: string; paragraphs: string[] };

/**
 * One block of questions with shared instructions, e.g. "Questions 1–7: Do the
 * following statements agree with the information given in Reading Passage 1?"
 */
export interface QuestionGroup {
  category: QuestionCategory;
  /** Replaces the standard instructions for this question type. **bold** is supported. */
  instructions?: string;
  /** Heading for the shared material, e.g. "List of Headings" or "List of Researchers". */
  title?: string;
  /** MCQ_MULTIPLE: the question all the choices answer ("Which TWO ...?"). */
  prompt?: string;
  /** Shared options, written "A. text" or "i. text". */
  options?: string[];
  /** Matching: an option may be used more than once (adds the "NB" line). */
  optionsReusable?: boolean;
  /** Typed answers: the word limit stated in the instructions and enforced in marking. */
  wordLimit?: AnswerWordLimit;
  /** Completion tasks: notes, form, table, flow chart or summary containing {{n}} gaps. */
  layout?: CompletionLayout;
  /** Map, plan or diagram. */
  image?: { src: string; alt: string };
  /** Items may leave out `category`; they take the group's. */
  questions: QuestionItem[];
}

/**
 * One line of a Listening script: a speaker's words, or a silence (seconds)
 * such as the time given to read the questions. The audio is recorded from
 * this script, and students see it when they review the test.
 */
export interface TranscriptLine {
  speaker?: string;
  text?: string;
  pause?: number;
}

export interface TestSection {
  sectionNumber: 1 | 2 | 3 | 4;
  title: string;
  passageHtml?: string; // For Reading passages
  audioTimestampStart?: number; // For Listening parts: where this part starts in the audio (seconds)
  /** Listening: the script of this part. Shown only after the test. */
  transcript?: TranscriptLine[];
  /** Grouped questions. Preferred for all new content. */
  questionGroups?: QuestionGroup[];
  /** Older content: a flat list, grouped automatically by type. */
  questions?: QuestionItem[];
}

export type ReadingVariant = 'academic' | 'general_training';

export interface ReadingListeningTestContent {
  /** Reading only: which band table is used. Defaults to Academic. */
  readingVariant?: ReadingVariant;
  /** Cambridge Companion only: an admin checked the key against the printed book. */
  answerKeyVerified?: boolean;
  /**
   * Replaced by a newer version: hidden from the test list, but kept so old
   * attempts can still be reviewed against the questions they answered.
   */
  retired?: boolean;
  sections: TestSection[];
}

export interface StickyNoteItem {
  id: string;
  paragraphId: string;
  quote: string;
  noteText: string;
  createdAt: number;
}

export interface AIWritingEvaluation {
  overallBand: number;
  taskResponse: { band: number; feedback: string };
  coherenceCohesion: { band: number; feedback: string };
  lexicalResource: { band: number; feedback: string };
  grammaticalRange: { band: number; feedback: string };
  sentenceCorrections: {
    original: string;
    corrected: string;
    reason: string;
  }[];
  vocabularyUpgrades: {
    basicWord: string;
    band8Alternative: string;
    contextExample: string;
  }[];
  modelBand8Essay: string;
  actionableNextSteps: string[];
}

export interface AISpeakingEvaluation {
  overallBand: number;
  fluencyCoherence: { band: number; feedback: string };
  lexicalResource: { band: number; feedback: string };
  grammaticalRange: { band: number; feedback: string };
  pronunciation: { band: number; feedback: string };
  fillerWordsDetected: string[];
  wordCount: number;
  modelAnswerExcerpt: string;
  actionableNextSteps: string[];
}

export type SubscriptionPlanId = 'crash_7d' | 'pro_1m' | 'pro_3m' | 'pro_1y';
export type SubscriptionTier = 'free' | SubscriptionPlanId;

export interface UserProfile {
  id: string;
  full_name: string | null;
  email: string;
  role: 'student' | 'admin';
  subscription_tier: SubscriptionTier;
  subscription_expires_at: string | null;
  target_university_id: string | null;
  target_overall_band: number;
  free_ai_credits_used: number;
  created_at: string;
}

export interface PricingPlanConfig {
  id: SubscriptionPlanId;
  name: string;
  price: number;
  compareAtPrice?: number;
  savingsBadge?: string;
  dailyRateLabel?: string;
  ctaLabel?: string;
  valueHook?: string;
  duration: string;
  durationDays: number;
  dailyAiLimit: number;
  badge?: string;
  tagline: string;
  features: string[];
  popular?: boolean;
}

export const PLAN_CATALOG: Record<SubscriptionPlanId, PricingPlanConfig> = {
  crash_7d: {
    id: 'crash_7d',
    name: '7-Day Exam Sprint',
    price: 499,
    dailyRateLabel: '~৳71 / day · Emergency sprint',
    ctaLabel: 'Get 7-Day Sprint',
    duration: '7 days',
    durationDays: 7,
    dailyAiLimit: 3,
    tagline: 'Focused test-week pass when your exam date is only days away.',
    features: [
      '7 days full simulator access',
      'Inspera 1:1 Reading & Listening mocks',
      'All Cambridge 15–19 Answer Graders',
      '3 Daily AI Writing & Speaking evaluations',
      'Instant score reports & weakness drills',
      'Target Band & Score Climb Planner',
    ],
  },
  pro_1m: {
    id: 'pro_1m',
    name: '1-Month Pro',
    price: 999,
    dailyRateLabel: '~৳33 / day · Standard monthly rate',
    ctaLabel: 'Choose 1 Month',
    duration: '30 days',
    durationDays: 30,
    dailyAiLimit: 5,
    tagline: 'Standard 4-week study pass — or add ৳800 more to unlock 3 full months.',
    features: [
      '30 days full platform access',
      'All Full Mock Tests (R, L, W, S)',
      'Unlimited Cambridge Companion grader',
      '5 Daily AI Examiner evaluations & models',
      'Target Band & Score Climb Planner',
      'Question-Type Weakness Analytics',
    ],
  },
  pro_3m: {
    id: 'pro_3m',
    name: '3-Month Master Pack',
    price: 1799,
    compareAtPrice: 2997,
    savingsBadge: 'Save 40%',
    dailyRateLabel: '৳600 / mo · Only ~৳20 / day',
    ctaLabel: 'Start 3-Month Pro',
    duration: '90 days',
    durationDays: 90,
    dailyAiLimit: 10,
    badge: 'MOST POPULAR',
    popular: true,
    tagline: 'Only +৳800 vs 1-Month — 3× access & 2× daily AI for 8–12 weeks.',
    features: [
      '90 days unrestricted access',
      '2× daily quota: 10 AI evaluations / day',
      'Band 8.5+ model essays & spoken excerpts',
      'Complete Full Mock library & Cambridge Grader',
      'Full Target Band & CEFR Climb Roadmap',
      'Priority WhatsApp & Telegram support',
    ],
  },
  pro_1y: {
    id: 'pro_1y',
    name: '1-Year Complete Access',
    price: 3499,
    compareAtPrice: 11988,
    savingsBadge: 'Save 71%',
    dailyRateLabel: '~৳10 / day · Retake insurance',
    ctaLabel: 'Get Annual Access',
    duration: '365 days',
    durationDays: 365,
    dailyAiLimit: 15,
    tagline: 'Year-round support for long study-abroad timelines and retake safety.',
    features: [
      '365 days full platform access',
      '15 Daily AI Examiner evaluations',
      'All upcoming mock tests & curriculum drops',
      'Full Target Band & CEFR Climb Roadmap',
      'Complete longitudinal score history',
      'Dedicated VIP student community',
    ],
  },
};
