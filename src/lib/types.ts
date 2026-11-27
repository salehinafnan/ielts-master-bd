export type QuestionCategory =
  | 'TFNG' // True / False / Not Given
  | 'YNNG' // Yes / No / Not Given
  | 'MCQ_SINGLE' // Multiple Choice (1 answer)
  | 'MCQ_MULTIPLE' // Multiple Choice (Multiple answers)
  | 'MATCHING_HEADINGS' // Matching Headings to Paragraphs
  | 'FILL_BLANKS' // One word and/or a number
  | 'SUMMARY_COMPLETION';

export interface QuestionItem {
  questionNumber: number; // 1 to 40
  category: QuestionCategory;
  promptText: string;
  options?: string[]; // Used for MCQ or Matching
  correctAnswers: string[]; // Array of acceptable answers, e.g. ["car", "the car"]
  explanation: string; // Shown after test completion
}

export interface ReadingListeningTestContent {
  sections: {
    sectionNumber: 1 | 2 | 3 | 4;
    title: string;
    passageHtml?: string; // For Reading passages
    audioTimestampStart?: number; // For Listening sections
    questions: QuestionItem[];
  }[];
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
      'Instant TRF scorecards & weakness drills',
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
    valueHook: 'Only +৳800 above 1 Month for 3× days & 2× daily AI',
    duration: '90 days',
    durationDays: 90,
    dailyAiLimit: 10,
    badge: 'MOST POPULAR',
    popular: true,
    tagline: 'Built for the full 8–12 week CD-IELTS prep cycle with double AI grading.',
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
