import { NextRequest, NextResponse } from 'next/server';
import { createClient } from '@/lib/supabase/server';
import { createAdminClient } from '@/lib/supabase/admin';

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

    // Cambridge keys are used for grading only after an admin confirms they were
    // checked against the printed book (see isAnswerKeyTrusted).
    const contentJson =
      testCategory === 'cambridge_companion' && !Array.isArray(body.content_json)
        ? {
            ...(body.content_json as Record<string, unknown>),
            answerKeyVerified: body.answer_key_verified === true,
          }
        : body.content_json;

    const adminDb = createAdminClient();
    const { data, error } = await adminDb
      .from('tests')
      .insert({
        title,
        test_category: testCategory,
        module_type: moduleType,
        is_premium: Boolean(body.is_premium),
        audio_url: typeof body.audio_url === 'string' && body.audio_url.trim() ? body.audio_url.trim() : null,
        content_json: contentJson,
        answer_key_json: body.answer_key_json || null,
      })
      .select('id')
      .single();

    if (error) {
      throw new Error(error.message);
    }

    return NextResponse.json({ id: data?.id });
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : 'Failed to upload test';
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
