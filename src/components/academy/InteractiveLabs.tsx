'use client';

import React from 'react';
import dynamic from 'next/dynamic';
import type { InteractiveLabType } from '@/lib/curriculum-data';

function LabLoadingPlaceholder() {
  return (
    <div className="rounded-xl border border-border bg-surface p-6 text-center text-xs font-mono text-muted-foreground">
      Loading interactive lab...
    </div>
  );
}

const Cd1CopyPasteAndWpmLab = dynamic(() => import('@/components/academy/labs/Cd1Lab'), {
  loading: () => <LabLoadingPlaceholder />,
});
const L3AudioSyncAndSpellingLab = dynamic(() => import('@/components/academy/labs/L3Lab'), {
  loading: () => <LabLoadingPlaceholder />,
});
const R5TfngSplitScreenLab = dynamic(() => import('@/components/academy/labs/R5Lab'), {
  loading: () => <LabLoadingPlaceholder />,
});
const Wt1ReportDeconstructorLab = dynamic(() => import('@/components/academy/labs/Wt1Lab'), {
  loading: () => <LabLoadingPlaceholder />,
});
const Wt2ExaminerVisionAndClicheLab = dynamic(() => import('@/components/academy/labs/Wt2Lab'), {
  loading: () => <LabLoadingPlaceholder />,
});
const S1PhoneticMirrorAndAreaLab = dynamic(() => import('@/components/academy/labs/S1Lab'), {
  loading: () => <LabLoadingPlaceholder />,
});
const Wt2QuestionTypeLab = dynamic(() => import('@/components/academy/labs/Wt2TypesLab'), {
  loading: () => <LabLoadingPlaceholder />,
});
const Bg1ArticleAndPrepositionLab = dynamic(() => import('@/components/academy/labs/Bg1Lab'), {
  loading: () => <LabLoadingPlaceholder />,
});

interface InteractiveLabsProps {
  labType: InteractiveLabType;
}

export function InteractiveLabs({ labType }: InteractiveLabsProps) {
  switch (labType) {
    case 'cd1-copy-paste':
      return <Cd1CopyPasteAndWpmLab />;
    case 'l3-audio-sync':
      return <L3AudioSyncAndSpellingLab />;
    case 'r5-tfng-split':
      return <R5TfngSplitScreenLab />;
    case 'wt1-report-lab':
      return <Wt1ReportDeconstructorLab />;
    case 'wt2-examiner-vision':
      return <Wt2ExaminerVisionAndClicheLab />;
    case 's1-phonetic-mirror':
      return <S1PhoneticMirrorAndAreaLab />;
    case 'wt2-question-types':
      return <Wt2QuestionTypeLab />;
    case 'bg1-article-fixer':
    default:
      return <Bg1ArticleAndPrepositionLab />;
  }
}
