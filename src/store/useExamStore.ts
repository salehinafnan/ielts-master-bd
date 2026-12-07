'use client';

import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import { StickyNoteItem } from '@/lib/types';

export type ExamContrast = 'white' | 'black' | 'yellow';
export type ExamTextSize = 'standard' | 'large' | 'xlarge';

/**
 * - 'fresh': a new attempt started (timer reset, answers cleared).
 * - 'resumed': the same attempt is still running.
 * - 'expired': time ran out while the student was away (power cut, closed tab).
 *   Saved answers are kept and the timer stays expired, so the page's
 *   time-up handler submits them instead of throwing them away.
 * - 'conflict': a different test still has answers that haven't been
 *   submitted. Nothing was changed; ask the student before starting over
 *   (call initExam again with { force: true }).
 */
export type ExamInitResult = 'fresh' | 'resumed' | 'expired' | 'conflict';

/**
 * What initExam would do, without changing anything. 'none' means a fresh
 * start is safe.
 */
export type ExamPeekResult = 'running' | 'expired' | 'conflict' | 'none';

/** How long after time-up saved answers are still submitted rather than discarded. */
const EXPIRED_SUBMIT_WINDOW_MS = 24 * 60 * 60 * 1000;

function hasUnsubmittedAnswers(state: Pick<ExamState, 'answers' | 'gradedAnswers'>): boolean {
  const gradedAnswers = state.gradedAnswers ?? {};
  return Object.entries(state.answers).some(
    ([key, value]) =>
      typeof value === 'string' && value.trim() !== '' && gradedAnswers[Number(key)] !== value
  );
}

function peekExamState(state: ExamState, testId: string, now: number): ExamPeekResult {
  if (state.examEndsAt === null || !state.activeTestId) return 'none';
  const withinSubmitWindow = now - state.examEndsAt < EXPIRED_SUBMIT_WINDOW_MS;
  if (state.activeTestId === testId) {
    if (state.examEndsAt > now) return 'running';
    return hasUnsubmittedAnswers(state) && withinSubmitWindow ? 'expired' : 'none';
  }
  return hasUnsubmittedAnswers(state) && withinSubmitWindow ? 'conflict' : 'none';
}

/** "abc:reading" → where that test lives. */
export function describeExamKey(key: string | null): { testId: string; moduleType: string; href: string } | null {
  if (!key) return null;
  const idx = key.lastIndexOf(':');
  if (idx <= 0) return null;
  const testId = key.slice(0, idx);
  const moduleType = key.slice(idx + 1);
  return { testId, moduleType, href: `/exam/${testId}/${moduleType}` };
}

export interface ExamState {
  activeTestId: string | null;
  answers: Record<number, string>;
  flaggedQuestions: number[];
  highlights: Record<string, string[]>;
  notes: Record<string, StickyNoteItem[]>;
  examEndsAt: number | null;
  /** Answer text already sent for grading, per question/task number (Writing). */
  gradedAnswers: Record<number, string>;
  examContrast: ExamContrast;
  examTextSize: ExamTextSize;
  setAnswer: (questionNumber: number, answer: string) => void;
  toggleFlag: (questionNumber: number) => void;
  addHighlight: (paragraphId: string, text: string) => void;
  removeHighlight: (paragraphId: string, text: string) => void;
  addNote: (paragraphId: string, quote: string, noteText: string) => void;
  removeNote: (paragraphId: string, noteId: string) => void;
  setExamContrast: (contrast: ExamContrast) => void;
  setExamTextSize: (size: ExamTextSize) => void;
  markAnswerGraded: (questionNumber: number, answer: string) => void;
  resetExam: () => void;
  peekExam: (testId: string) => ExamPeekResult;
  initExam: (testId: string, totalSeconds: number, options?: { force?: boolean }) => ExamInitResult;
}

export const useExamStore = create<ExamState>()(
  persist(
    (set, get) => ({
      activeTestId: null,
      answers: {},
      flaggedQuestions: [],
      highlights: {},
      notes: {},
      examEndsAt: null,
      gradedAnswers: {},
      examContrast: 'white',
      examTextSize: 'standard',
      setAnswer: (questionNumber, answer) =>
        set((state) => ({
          answers: { ...state.answers, [questionNumber]: answer },
        })),
      toggleFlag: (questionNumber) =>
        set((state) => ({
          flaggedQuestions: state.flaggedQuestions.includes(questionNumber)
            ? state.flaggedQuestions.filter((q) => q !== questionNumber)
            : [...state.flaggedQuestions, questionNumber],
        })),
      addHighlight: (paragraphId, text) =>
        set((state) => {
          const list = state.highlights[paragraphId] ?? [];
          if (list.includes(text)) return state;
          return {
            highlights: { ...state.highlights, [paragraphId]: [...list, text] },
          };
        }),
      removeHighlight: (paragraphId, text) =>
        set((state) => {
          const list = state.highlights[paragraphId];
          if (!list) return state;
          return {
            highlights: {
              ...state.highlights,
              [paragraphId]: list.filter((item) => item !== text),
            },
          };
        }),
      addNote: (paragraphId, quote, noteText) =>
        set((state) => {
          const list = state.notes[paragraphId] ?? [];
          const newItem: StickyNoteItem = {
            id: `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
            paragraphId,
            quote,
            noteText,
            createdAt: Date.now(),
          };
          return {
            notes: { ...state.notes, [paragraphId]: [...list, newItem] },
          };
        }),
      removeNote: (paragraphId, noteId) =>
        set((state) => {
          const list = state.notes[paragraphId];
          if (!list) return state;
          return {
            notes: {
              ...state.notes,
              [paragraphId]: list.filter((n) => n.id !== noteId),
            },
          };
        }),
      setExamContrast: (contrast) => set({ examContrast: contrast }),
      setExamTextSize: (size) => set({ examTextSize: size }),
      markAnswerGraded: (questionNumber, answer) =>
        set((state) => ({
          gradedAnswers: { ...state.gradedAnswers, [questionNumber]: answer },
        })),
      resetExam: () =>
        set({
          activeTestId: null,
          answers: {},
          flaggedQuestions: [],
          highlights: {},
          notes: {},
          examEndsAt: null,
          gradedAnswers: {},
        }),
      peekExam: (testId) => peekExamState(get(), testId, Date.now()),
      initExam: (testId, totalSeconds, options) => {
        const status = peekExamState(get(), testId, Date.now());
        if (status === 'running') return 'resumed';
        if (status === 'expired') return 'expired';
        // Starting a new test would wipe another test's unsubmitted answers.
        if (status === 'conflict' && !options?.force) return 'conflict';

        const now = Date.now();
        set({
          activeTestId: testId,
          examEndsAt: now + totalSeconds * 1000,
          answers: {},
          flaggedQuestions: [],
          highlights: {},
          notes: {},
          gradedAnswers: {},
        });
        return 'fresh';
      },
    }),
    {
      name: 'ielts-active-exam',
      skipHydration: true,
      partialize: (state) => ({
        activeTestId: state.activeTestId,
        answers: state.answers,
        flaggedQuestions: state.flaggedQuestions,
        highlights: state.highlights,
        notes: state.notes,
        examEndsAt: state.examEndsAt,
        gradedAnswers: state.gradedAnswers,
        examContrast: state.examContrast,
        examTextSize: state.examTextSize,
      }),
    }
  )
);

/**
 * Resolves once persisted exam state has hydrated on the client so initExam
 * never overwrites in-progress answers or active examEndsAt deadlines.
 */
export function ensureExamStoreRehydrated(): Promise<void> {
  if (typeof window === 'undefined' || useExamStore.persist.hasHydrated()) {
    return Promise.resolve();
  }
  return new Promise((resolve) => {
    const unsub = useExamStore.persist.onFinishHydration(() => {
      unsub();
      resolve();
    });
    void useExamStore.persist.rehydrate();
  });
}
