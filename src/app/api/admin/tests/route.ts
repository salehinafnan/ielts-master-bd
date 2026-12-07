import { NextRequest, NextResponse } from 'next/server';
import { createClient } from '@/lib/supabase/server';
import { createAdminClient } from '@/lib/supabase/admin';
import { validateTestUpload } from '@/lib/test-validation';
import { validateWritingContent } from '@/lib/writing-content';
import { validateSpeakingContent } from '@/lib/speaking-content';
import { getExamQuestions, normalizeTestContent } from '@/lib/test-content';

const VALID_CATEGORIES = new Set(['full_mock', 'cambridge_companion']);
const VALID_MODULES = new Set(['reading', 'listening', 'writing', 'speaking']);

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

    const { data: callerProfile } = await supabase
      .from('profiles')
      .select('role')
      .eq('id', user.id)
      .maybeSingle();

    if (callerProfile?.role !== 'admin') {
      return NextResponse.json({ error: 'Forbidden: Admin access required' }, { status: 403 });
    }

    const body = (await req.json()) as {
      title?: unknown;
      test_category?: unknown;
      module_type?: unknown;
      is_premium?: unknown;
      audio_url?: unknown;
      content_json?: unknown;
      answer_key_json?: unknown;
      answer_key_verified?: unknown;
      reading_variant?: unknown;
    };

    const title = typeof body.title === 'string' ? body.title.trim() : '';
    const testCategory = typeof body.test_category === 'string' ? body.test_category : '';
    const moduleType = typeof body.module_type === 'string' ? body.module_type : '';

    if (
      !title ||
      !VALID_CATEGORIES.has(testCategory) ||
      !VALID_MODULES.has(moduleType) ||
      !body.content_json ||
      typeof body.content_json !== 'object'
    ) {
      return NextResponse.json(
        { error: 'Missing or invalid fields: title, test_category, module_type, content_json' },
        { status: 400 }
      );
    }

    const audioUrl =
      typeof body.audio_url === 'string' && body.audio_url.trim() ? body.audio_url.trim() : null;
    const isObjective = moduleType === 'reading' || moduleType === 'listening';

    // Content-level settings: Cambridge keys are used for grading only after an
    // admin confirms they were checked against the printed book (see
    // isAnswerKeyTrusted); Reading can use the General Training band table.
    let contentJson: unknown = body.content_json;
    if (!Array.isArray(body.content_json)) {
      const extra: Record<string, unknown> = {};
      if (testCategory === 'cambridge_companion') {
        extra.answerKeyVerified = body.answer_key_verified === true;
      }
      if (moduleType === 'reading') {
        extra.readingVariant =
          body.reading_variant === 'general_training' ? 'general_training' : 'academic';
      }
      contentJson = { ...(body.content_json as Record<string, unknown>), ...extra };
    }

    let answerKeyJson: unknown = body.answer_key_json || null;
    const report = isObjective
      ? validateTestUpload({
          moduleType,
          testCategory,
          content: contentJson,
          answerKey: answerKeyJson,
          audioUrl: moduleType === 'listening' ? audioUrl : undefined,
        })
      : moduleType === 'writing'
        ? validateWritingContent(contentJson)
        : validateSpeakingContent(contentJson);
    if (report.errors.length > 0) {
      return NextResponse.json(
        {
          error: `The test has ${report.errors.length} problem${report.errors.length === 1 ? '' : 's'} to fix before it can be uploaded.`,
          errors: report.errors,
          warnings: report.warnings,
        },
        { status: 422 }
      );
    }
    const warnings = report.warnings;
    if (isObjective) {
      // Answers live in the content; a second copy of the key could drift.
      // Only answer-key-only uploads (Cambridge Companion) keep it.
      if (getExamQuestions(normalizeTestContent(contentJson, { moduleType })).length > 0) {
        answerKeyJson = null;
      }
    }

    const adminDb = createAdminClient();
    const { data, error } = await adminDb
      .from('tests')
      .insert({
        title,
        test_category: testCategory,
        module_type: moduleType,
        is_premium: Boolean(body.is_premium),
        audio_url: audioUrl,
        content_json: contentJson,
        answer_key_json: answerKeyJson,
      })
      .select('id')
      .single();

    if (error) {
      throw new Error(error.message);
    }

    return NextResponse.json({ id: data?.id, warnings });
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : 'Failed to upload test';
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
