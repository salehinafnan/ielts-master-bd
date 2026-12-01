'use client';

import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import { StickyNoteItem } from '@/lib/types';

export type ExamContrast = 'white' | 'black' | 'yellow';
export type ExamTextSize = 'standard' | 'large' | 'xlarge';

export interface ExamState {
  activeTestId: string | null;
  answers: Record<number, string>;
  flaggedQuestions: number[];
  highlights: Record<string, string[]>;
  notes: Record<string, StickyNoteItem[]>;
  examEndsAt: number | null;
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
  resetExam: () => void;
  initExam: (testId: string, totalSeconds: number) => void;
}

export const useExamStore = create<ExamState>()(
  persist(
    (set) => ({
      activeTestId: null,
      answers: {},
      flaggedQuestions: [],
      highlights: {},
      notes: {},
      examEndsAt: null,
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
      resetExam: () =>
        set({
          activeTestId: null,
          answers: {},
          flaggedQuestions: [],
          highlights: {},
          notes: {},
          examEndsAt: null,
        }),
      initExam: (testId, totalSeconds) =>
        set((state) => {
          if (state.activeTestId === testId && state.examEndsAt !== null && state.examEndsAt > Date.now()) {
            return state;
          }
          return {
            activeTestId: testId,
            examEndsAt: Date.now() + totalSeconds * 1000,
            answers: {},
            flaggedQuestions: [],
            highlights: {},
            notes: {},
          };
        }),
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
