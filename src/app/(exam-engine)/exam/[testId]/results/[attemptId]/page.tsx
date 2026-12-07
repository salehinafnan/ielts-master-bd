import React, { Suspense } from 'react';
import Link from 'next/link';
import { redirect } from 'next/navigation';
import { AlertTriangle, Loader2 } from 'lucide-react';
import { createClient } from '@/lib/supabase/server';
import { createAdminClient } from '@/lib/supabase/admin';
import { getServerUserAndProfile } from '@/lib/server-auth';
import type {
  QuestionCategory,
  QuestionItem,
  ReadingListeningTestContent,
} from '@/lib/types';
import { Card, CardContent } from '@/components/ui/card';
import { buttonVariants } from '@/components/ui/button-variants';
import { ExamResultsClient, type AttemptRecord } from '@/components/exam/ExamResultsClient';
import { isAnswerKeyTrusted } from '@/lib/test-content';

interface AnswerKeyEntry {
  category?: QuestionCategory;
  promptText?: string;
  options?: string[];
  correctAnswers?: string[] | string;
  explanation?: string;
}

function extractQuestionsForResults(
  contentJson: unknown,
  answerKeyJson: Record<string, AnswerKeyEntry | string> | null
): QuestionItem[] {
  const content = contentJson as
    | ReadingListeningTestContent
    | { questions?: QuestionItem[] }
    | QuestionItem[]
    | null;

  if (content && typeof content === 'object' && !Array.isArray(content)) {
    if ('sections' in content && Array.isArray(content.sections)) {
      return content.sections.flatMap((s) => s.questions || []);
    }
    if ('questions' in content && Array.isArray(content.questions)) {
      return content.questions;
    }
  }

  if (Array.isArray(content)) {
    return content;
  }

  if (answerKeyJson) {
    return Object.entries(answerKeyJson).map(([k, v]) => {
      const qNum = parseInt(k, 10);
      if (typeof v === 'string') {
        return {
          questionNumber: qNum,
          category: 'FILL_BLANKS' as QuestionCategory,
          promptText: `Question ${qNum}`,
          correctAnswers: [v],
          explanation: '',
        };
      }
      const entry = v || {};
      return {
        questionNumber: qNum,
        category: (entry.category || 'FILL_BLANKS') as QuestionCategory,
        promptText: entry.promptText || `Question ${qNum}`,
        options: entry.options,
        correctAnswers: Array.isArray(entry.correctAnswers)
          ? entry.correctAnswers
          : [String(entry.correctAnswers || '')],
        explanation: entry.explanation || '',
      };
    });
  }

  return [];
}

async function ExamResultsServer({
  params,
}: {
  params: Promise<{ testId: string; attemptId: string }>;
}) {
  const { testId, attemptId } = await params;
  const { user, profile } = await getServerUserAndProfile();

  if (!user) {
    redirect(`/login?redirectTo=${encodeURIComponent(`/exam/${testId}/results/${attemptId}`)}`);
  }

  const supabase = await createClient();
  let query = supabase
    .from('test_attempts')
    .select(
      'id, test_id, module_type, band_score, raw_score, completed_at, user_answers_json, weakness_breakdown_json, ai_feedback_json'
    )
    .eq('id', attemptId);

  if (profile?.role !== 'admin') {
    query = query.eq('user_id', user.id);
  }

  const { data: attemptData, error: attemptErr } = await query.maybeSingle();

  if (attemptErr || !attemptData) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center p-6 text-foreground">
        <Card className="max-w-md w-full text-center">
          <CardContent className="p-6 space-y-4">
            <AlertTriangle className="w-10 h-10 text-destructive mx-auto" />
            <div className="space-y-1">
              <h2 className="text-lg font-semibold tracking-tight">Results Not Found</h2>
              <p className="text-muted-foreground text-xs leading-relaxed">
                {attemptErr?.message || 'Could not find attempt details.'}
              </p>
            </div>
            <Link href="/dashboard" className={buttonVariants({ variant: 'default', size: 'default' })}>
              Go to Dashboard
            </Link>
          </CardContent>
        </Card>
      </div>
    );
  }

  const attempt = attemptData as AttemptRecord;
  let testTitle: string | null = null;
  let questions: QuestionItem[] = [];
  let answerKeyWithdrawn = false;

  try {
    const adminDb = createAdminClient();
    const { data: testData } = await adminDb
      .from('tests')
      .select('id, title, test_category, content_json, answer_key_json')
      .eq('id', attempt.test_id || testId)
      .maybeSingle();

    if (testData) {
      testTitle = testData.title ? String(testData.title) : null;
      answerKeyWithdrawn = !isAnswerKeyTrusted(testData);
      questions = extractQuestionsForResults(
        testData.content_json,
        (testData.answer_key_json as Record<string, AnswerKeyEntry | string> | null) ?? null
      );
    }
  } catch (err) {
    console.warn('Could not load test details on results page:', err);
  }

  return (
    <ExamResultsClient
      attempt={attempt}
      testTitle={testTitle}
      questions={questions}
      answerKeyWithdrawn={answerKeyWithdrawn}
    />
  );
}

export default function ExamResultsPage({
  params,
}: {
  params: Promise<{ testId: string; attemptId: string }>;
}) {
  return (
    <Suspense
      fallback={
        <div className="flex min-h-screen items-center justify-center bg-background text-foreground">
          <Loader2 className="h-6 w-6 animate-spin text-muted-foreground" />
        </div>
      }
    >
      <ExamResultsServer params={params} />
    </Suspense>
  );
}
