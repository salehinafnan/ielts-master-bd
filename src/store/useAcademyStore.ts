'use client';

import { useEffect, useSyncExternalStore } from 'react';
import { create } from 'zustand';
import { persist } from 'zustand/middleware';

export interface AcademyState {
  completedLessons: string[];
  lessonStepProgress: Record<string, number>;
  lessonScores: Record<string, number>;
  xp: number;
  streakDays: number;
  lastActiveDate: string | null;
  bestWpm: number;
  bestWpmAccuracy: number;
  markStepReached: (lessonId: string, stepIndex: number) => void;
  completeLesson: (lessonId: string, scorePercent: number, xpReward: number) => void;
  updateWpm: (wpm: number, accuracy?: number) => void;
  recordDailyActivity: () => void;
}

function getTodayIsoDate(): string {
  const now = new Date();
  return `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-${String(
    now.getDate()
  ).padStart(2, '0')}`;
}

function getYesterdayIsoDate(): string {
  const d = new Date();
  d.setDate(d.getDate() - 1);
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(
    d.getDate()
  ).padStart(2, '0')}`;
}

export const useAcademyStore = create<AcademyState>()(
  persist(
    (set) => ({
      completedLessons: [],
      lessonStepProgress: {},
      lessonScores: {},
      xp: 0,
      streakDays: 1,
      lastActiveDate: null,
      bestWpm: 0,
      bestWpmAccuracy: 0,
      recordDailyActivity: () =>
        set((state) => {
          const today = getTodayIsoDate();
          if (state.lastActiveDate === today) {
            return state;
          }
          const yesterday = getYesterdayIsoDate();
          const nextStreak =
            state.lastActiveDate === yesterday ? state.streakDays + 1 : Math.max(1, state.streakDays);
          return {
            lastActiveDate: today,
            streakDays: nextStreak,
          };
        }),
      markStepReached: (lessonId, stepIndex) =>
        set((state) => {
          const currentMax = state.lessonStepProgress[lessonId] ?? 0;
          const today = getTodayIsoDate();
          return {
            lastActiveDate: today,
            lessonStepProgress: {
              ...state.lessonStepProgress,
              [lessonId]: Math.max(currentMax, stepIndex),
            },
          };
        }),
      completeLesson: (lessonId, scorePercent, xpReward) =>
        set((state) => {
          const alreadyCompleted = state.completedLessons.includes(lessonId);
          const today = getTodayIsoDate();
          const yesterday = getYesterdayIsoDate();
          const nextStreak =
            state.lastActiveDate === today
              ? state.streakDays
              : state.lastActiveDate === yesterday
              ? state.streakDays + 1
              : Math.max(1, state.streakDays);

          return {
            completedLessons: alreadyCompleted
              ? state.completedLessons
              : [...state.completedLessons, lessonId],
            lessonScores: {
              ...state.lessonScores,
              [lessonId]: Math.max(state.lessonScores[lessonId] ?? 0, scorePercent),
            },
            lessonStepProgress: {
              ...state.lessonStepProgress,
              [lessonId]: 5,
            },
            xp: alreadyCompleted ? state.xp : state.xp + xpReward,
            streakDays: nextStreak,
            lastActiveDate: today,
          };
        }),
      updateWpm: (wpm, accuracy) =>
        set((state) => {
          const roundedWpm = Math.max(0, Math.round(wpm));
          const roundedAcc =
            accuracy !== undefined
              ? Math.max(0, Math.min(100, Math.round(accuracy)))
              : state.bestWpmAccuracy;

          // Replace legacy pre-accuracy scores once a calibrated Monkeytype run is recorded.
          const isLegacyScore = state.bestWpm > 0 && state.bestWpmAccuracy === 0 && accuracy !== undefined;
          const isBetterScore =
            roundedWpm > state.bestWpm ||
            (roundedWpm === state.bestWpm && roundedAcc > state.bestWpmAccuracy);

          if (!isLegacyScore && !isBetterScore) {
            return state;
          }

          return {
            bestWpm: roundedWpm,
            bestWpmAccuracy: roundedAcc,
          };
        }),
    }),
    {
      name: 'ielts-academy-progress',
      skipHydration: true,
    }
  )
);

function subscribeAcademyHydration(callback: () => void) {
  return useAcademyStore.persist.onFinishHydration(callback);
}

function getAcademyHydratedSnapshot() {
  return useAcademyStore.persist.hasHydrated();
}

function getAcademyServerSnapshot() {
  return false;
}

/**
 * Triggers client localStorage rehydration without SSR mismatches and returns
 * whether persisted academy progress is ready for read/write actions.
 */
export function useAcademyHydrated(): boolean {
  const hydrated = useSyncExternalStore(
    subscribeAcademyHydration,
    getAcademyHydratedSnapshot,
    getAcademyServerSnapshot
  );

  useEffect(() => {
    if (!useAcademyStore.persist.hasHydrated()) {
      void useAcademyStore.persist.rehydrate();
    }
  }, []);

  return hydrated;
}
