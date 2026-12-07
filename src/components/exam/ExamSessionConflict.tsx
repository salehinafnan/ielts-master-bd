'use client';

import React from 'react';
import Link from 'next/link';
import { AlertTriangle } from 'lucide-react';
import { describeExamKey, useExamStore } from '@/store/useExamStore';
import { useExamTheme } from '@/components/exam/questions/shared';

const MODULE_NAMES: Record<string, string> = {
  reading: 'Reading',
  listening: 'Listening',
  writing: 'Writing',
  speaking: 'Speaking',
};

/**
 * Shown instead of the exam when another test still has unsubmitted answers
 * in this browser. Starting this test would erase them, so the student
 * chooses.
 */
export function ExamSessionConflict({ onDiscard }: { onDiscard: () => void }) {
  const activeTestId = useExamStore((s) => s.activeTestId);
  const { theme } = useExamTheme();
  const other = describeExamKey(activeTestId);
  const moduleName = other ? (MODULE_NAMES[other.moduleType] ?? 'test') : 'test';

  return (
    <div className={`h-dvh w-full flex flex-col items-center justify-center p-6 ${theme.shell}`}>
      <div role="alertdialog" aria-labelledby="exam-conflict-title" className={`max-w-md w-full p-6 rounded-[6px] space-y-4 ${theme.modal}`}>
        <AlertTriangle className="w-10 h-10 text-amber-600 mx-auto" />
        <h2 id="exam-conflict-title" className="text-lg font-bold text-center">
          You have an unfinished {moduleName} test
        </h2>
        <p className={`text-sm text-center ${theme.mutedText}`}>
          Its answers haven&apos;t been submitted yet. Starting this test will erase them. You can go
          back and submit it first.
        </p>
        <div className="flex flex-col sm:flex-row gap-2 pt-1">
          {other && (
            <Link
              href={other.href}
              className={`flex-1 px-4 py-2 rounded-[4px] text-sm font-semibold text-center ${theme.accentButton}`}
            >
              Go back to the {moduleName} test
            </Link>
          )}
          <button
            type="button"
            onClick={onDiscard}
            className={`flex-1 px-4 py-2 rounded-[4px] text-sm font-semibold cursor-pointer ${theme.secondaryButton}`}
          >
            Erase it and start this test
          </button>
        </div>
      </div>
    </div>
  );
}
