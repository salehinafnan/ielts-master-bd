import { NextRequest, NextResponse } from 'next/server';
import { createClient } from '@/lib/supabase/server';
import { createAdminClient } from '@/lib/supabase/admin';
import {
  checkObjectiveAnswer,
  calculateAcademicReadingBand,
  calculateListeningBand,
  clampObjectiveRawScore,
  generateWeaknessBreakdown,
} from '@/lib/ielts-scoring';
import { QuestionCategory, QuestionItem, ReadingListeningTestContent } from '@/lib/types';
import { isSubscriptionActive } from '@/lib/utils';

function isPlainRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

export async function POST(req: NextRequest) {
  try {
    const supabase = await createClient();

    const {
      data: { user },
      error: authError,
    } = await supabase.auth.getUser();

    if (authError || !user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const body = (await req.json()) as {
      testId?: unknown;
      cambridgeBook?: unknown;
      cambridgeTestNum?: unknown;
      moduleType?: unknown;
      userAnswers?: unknown;
    };

    const rawModule =
      body.moduleType === 'listening'
        ? 'listening'
        : body.moduleType === 'reading'
          ? 'reading'
          : null;

    if (!rawModule || !isPlainRecord(body.userAnswers)) {
      return NextResponse.json(
        { error: 'Missing or invalid required fields: moduleType and userAnswers.' },
        { status: 400 }
      );
    }

    const userAnswers: Record<number, string> = {};
    for (const [k, v] of Object.entries(body.userAnswers)) {
      const num = Number(k);
      if (Number.isInteger(num) && num >= 1 && num <= 60 && typeof v === 'string') {
        userAnswers[num] = v.slice(0, 300);
      }
    }

    const adminDb = createAdminClient();
    const { data: callerProfile } = await supabase
      .from('profiles')
      .select('subscription_tier, subscription_expires_at, role')
      .eq('id', user.id)
      .maybeSingle();

    interface GradeTestRow {
      id: string;
      title: string;
      module_type: string;
      is_premium: boolean;
      content_json: unknown;
      answer_key_json: unknown;
    }

    let test: GradeTestRow | null = null;

    if (typeof body.testId === 'string' && body.testId.trim()) {
      const { data, error } = await adminDb
        .from('tests')
        .select('id, title, module_type, is_premium, content_json, answer_key_json')
        .eq('id', body.testId.trim())
        .maybeSingle();

      if (error || !data) {
        return NextResponse.json({ error: 'Test not found' }, { status: 404 });
      }
      test = data as GradeTestRow;
    } else if (body.cambridgeBook !== undefined && body.cambridgeTestNum !== undefined) {
      const book = Number(body.cambridgeBook);
      const testNum = Number(body.cambridgeTestNum);
      if (
        !Number.isInteger(book) ||
        book < 1 ||
        book > 30 ||
        !Number.isInteger(testNum) ||
        testNum < 1 ||
        testNum > 10
      ) {
        return NextResponse.json(
          { error: 'Invalid Cambridge book or test number.' },
          { status: 400 }
        );
      }

      const { data: candidates, error } = await adminDb
        .from('tests')
        .select('id, title, module_type, is_premium, content_json, answer_key_json')
        .eq('test_category', 'cambridge_companion')
        .eq('module_type', rawModule)
        .ilike('title', `%Cambridge%${book}%`);

      if (error) {
        throw new Error(error.message);
      }

      const testNumRegex = new RegExp(`test\\s*0?${testNum}(?!\\d)`, 'i');
      const matched = (candidates ?? []).find((row) => testNumRegex.test(row.title));

      if (!matched) {
        const displayModule = rawModule === 'listening' ? 'Listening' : 'Reading';
        return NextResponse.json(
          {
            error: `The official answer key for Cambridge ${book} Test ${testNum} (${displayModule}) has not been uploaded to the database yet. Try Cambridge 18 Test 1 (Reading) or ask an administrator to upload this key.`,
          },
          { status: 404 }
        );
      }
      test = matched as GradeTestRow;
    } else {
      return NextResponse.json(
        { error: 'Missing required fields: testId or Cambridge paper identifier.' },
        { status: 400 }
      );
    }

    if (test.is_premium) {
      const hasAccess =
        callerProfile?.role === 'admin' || isSubscriptionActive(callerProfile);
      if (!hasAccess) {
        return NextResponse.json(
          { error: 'Active Pro subscription required to grade this test.' },
          { status: 403 }
        );
      }
    }

    const resolvedModule =
      test.module_type === 'listening'
        ? 'listening'
        : test.module_type === 'reading'
          ? 'reading'
          : null;

    if (!resolvedModule || resolvedModule !== rawModule) {
      return NextResponse.json(
        { error: 'Selected module does not match this test record.' },
        { status: 400 }
      );
    }

    let questions: QuestionItem[] = [];
    const content = test.content_json as
      | ReadingListeningTestContent
      | { questions?: QuestionItem[] }
      | QuestionItem[]
      | null;

    if (
      content &&
      !Array.isArray(content) &&
      'sections' in content &&
      Array.isArray(content.sections)
    ) {
      questions = content.sections.flatMap((s) => s.questions || []);
    } else if (
      content &&
      !Array.isArray(content) &&
      'questions' in content &&
      Array.isArray(content.questions)
    ) {
      questions = content.questions;
    } else if (Array.isArray(content)) {
      questions = content;
    }

    if (
      questions.length === 0 &&
      test.answer_key_json &&
      typeof test.answer_key_json === 'object'
    ) {
      questions = Object.entries(test.answer_key_json as Record<string, unknown>).map(
        ([qNumStr, val]) => {
          const qNum = parseInt(qNumStr, 10);
          if (typeof val === 'object' && val !== null && !Array.isArray(val)) {
            const obj = val as {
              category?: QuestionCategory;
              promptText?: string;
              options?: string[];
              correctAnswers?: unknown;
              explanation?: string;
            };
            return {
              questionNumber: qNum,
              category: obj.category || 'FILL_BLANKS',
              promptText: obj.promptText || `Question ${qNum}`,
              options: obj.options,
              correctAnswers: Array.isArray(obj.correctAnswers)
                ? obj.correctAnswers.map(String)
                : [String(obj.correctAnswers || '')],
              explanation: obj.explanation || '',
            };
          }
          return {
            questionNumber: qNum,
            category: 'FILL_BLANKS',
            promptText: `Question ${qNum}`,
            correctAnswers: Array.isArray(val) ? val.map(String) : [String(val)],
            explanation: '',
          };
        }
      );
    }

    if (questions.length === 0) {
      return NextResponse.json(
        { error: 'No question data or answer key found for this test.' },
        { status: 422 }
      );
    }

    let rawScore = 0;
    for (const q of questions) {
      const uAns = userAnswers[q.questionNumber];
      if (uAns && checkObjectiveAnswer(uAns, q.correctAnswers)) {
        rawScore += 1;
      }
    }

    const normalizedRaw = clampObjectiveRawScore(rawScore);

    const bandScore =
      resolvedModule === 'listening'
        ? calculateListeningBand(normalizedRaw)
        : calculateAcademicReadingBand(normalizedRaw);

    const weaknessBreakdown = generateWeaknessBreakdown(questions, userAnswers);

    const { data: attempt, error: insertError } = await supabase
      .from('test_attempts')
      .insert({
        user_id: user.id,
        test_id: test.id,
        module_type: resolvedModule,
        user_answers_json: userAnswers,
        raw_score: normalizedRaw,
        band_score: bandScore,
        weakness_breakdown_json: weaknessBreakdown,
      })
      .select('id')
      .single();

    if (insertError || !attempt) {
      return NextResponse.json(
        { error: insertError?.message || 'Failed to save test attempt' },
        { status: 500 }
      );
    }

    return NextResponse.json({
      testId: test.id,
      attemptId: attempt.id,
      rawScore: normalizedRaw,
      bandScore,
      weaknessBreakdown,
    });
  } catch (err: unknown) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : 'Internal server error' },
      { status: 500 }
    );
  }
}
