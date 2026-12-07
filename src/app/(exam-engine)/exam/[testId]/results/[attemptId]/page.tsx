import React, { Suspense } from 'react';
import Link from 'next/link';
import { redirect } from 'next/navigation';
import { AlertTriangle, Loader2 } from 'lucide-react';
import { createClient } from '@/lib/supabase/server';
import { createAdminClient } from '@/lib/supabase/admin';
import { getServerUserAndProfile } from '@/lib/server-auth';
import type { ReadingVariant } from '@/lib/types';
import { Card, CardContent } from '@/components/ui/card';
import { buttonVariants } from '@/components/ui/button-variants';
import { ExamResultsClient, type AttemptRecord } from '@/components/exam/ExamResultsClient';
import { isAnswerKeyTrusted, normalizeTestContent } from '@/lib/test-content';
import { buildReviewItems, buildReviewSources, type ReviewItem, type ReviewSource } from '@/lib/test-marking';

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
  let reviewItems: ReviewItem[] = [];
  let reviewSources: ReviewSource[] = [];
  let readingVariant: ReadingVariant = 'academic';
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
      if (attempt.module_type === 'reading' || attempt.module_type === 'listening') {
        const exam = normalizeTestContent(testData.content_json, {
          moduleType: attempt.module_type,
          answerKey: testData.answer_key_json,
        });
        readingVariant = exam.readingVariant;
        reviewItems = buildReviewItems(exam, attempt.user_answers_json ?? {});
        reviewSources = buildReviewSources(exam);
      }
    }
  } catch (err) {
    console.warn('Could not load test details on results page:', err);
  }

  return (
    <ExamResultsClient
      attempt={attempt}
      testTitle={testTitle}
      reviewItems={reviewItems}
      reviewSources={reviewSources}
      readingVariant={readingVariant}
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
