import { NextRequest, NextResponse } from 'next/server';
import { createClient } from '@/lib/supabase/server';
import { createAdminClient } from '@/lib/supabase/admin';
import { isSubscriptionActive } from '@/lib/utils';
import { maskCompletionPrompt } from '@/lib/test-content';

interface RawQuestion {
  questionNumber?: number;
  category?: string;
  promptText?: string;
  options?: string[];
  [key: string]: unknown;
}

interface RawSection {
  sectionNumber?: number;
  title?: string;
  passageHtml?: string;
  audioTimestampStart?: number;
  questions?: RawQuestion[];
  [key: string]: unknown;
}

interface RawTestContent {
  sections?: RawSection[];
  [key: string]: unknown;
}

export async function GET(
  _req: NextRequest,
  context: { params: Promise<{ testId: string }> }
) {
  try {
    const { testId } = await context.params;
    const supabase = await createClient();

    const {
      data: { user },
      error: authError,
    } = await supabase.auth.getUser();

    if (authError || !user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const adminDb = createAdminClient();
    const [{ data: test, error: testError }, { data: profile }] = await Promise.all([
      adminDb
        .from('tests')
        .select('id, title, test_category, module_type, is_premium, audio_url, content_json')
        .eq('id', testId)
        .maybeSingle(),
      supabase
        .from('profiles')
        .select('subscription_tier, subscription_expires_at, role')
        .eq('id', user.id)
        .maybeSingle(),
    ]);

    if (testError || !test) {
      return NextResponse.json({ error: 'Test not found' }, { status: 404 });
    }

    if (test.is_premium) {
      const hasAccess = profile?.role === 'admin' || isSubscriptionActive(profile);
      if (!hasAccess) {
        return NextResponse.json(
          { error: 'Active Pro subscription required to access this mock test.' },
          { status: 403 }
        );
      }
    }

    const rawContent = test.content_json as RawTestContent | null;
    let sanitizedContent: RawTestContent | unknown = rawContent;

    if (rawContent && typeof rawContent === 'object' && Array.isArray(rawContent.sections)) {
      sanitizedContent = {
        ...rawContent,
        sections: rawContent.sections.map((sec) => ({
          ...sec,
          questions: Array.isArray(sec.questions)
            ? sec.questions.map((q) => ({
                questionNumber: q.questionNumber,
                category: q.category,
                promptText: maskCompletionPrompt(q.category, q.promptText),
                options: q.options,
                correctAnswers: [],
                explanation: '',
              }))
            : [],
        })),
      };
    }

    return NextResponse.json({
      id: test.id,
      title: test.title,
      test_category: test.test_category,
      module_type: test.module_type,
      is_premium: test.is_premium,
      audio_url: test.audio_url,
      content_json: sanitizedContent,
    });
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : 'Internal server error';
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
