import React, { Suspense } from 'react';
import { Loader2 } from 'lucide-react';
import { getServerUserAndProfile } from '@/lib/server-auth';
import { createAdminClient } from '@/lib/supabase/admin';
import { getEffectiveTierAt } from '@/lib/subscription';
import {
  TestsCatalogClient,
  type MockTestItem,
} from '@/components/tests/TestsCatalogClient';

const DEFAULT_FALLBACK_TESTS: MockTestItem[] = [
  {
    id: 'e5555555-5555-5555-5555-555555555551',
    title: 'Listening Mock Test 1',
    test_category: 'full_mock',
    module_type: 'listening',
    is_premium: false,
  },
  {
    id: 'a1111111-1111-1111-1111-111111111112',
    title: 'Academic Reading Mock Test 1',
    test_category: 'full_mock',
    module_type: 'reading',
    is_premium: false,
  },
  {
    id: 'b2222222-2222-2222-2222-222222222222',
    title: 'Academic Writing Mock Test 1',
    test_category: 'full_mock',
    module_type: 'writing',
    is_premium: false,
  },
  {
    id: 'd4444444-4444-4444-4444-444444444444',
    title: 'Academic Speaking Mock Test 1',
    test_category: 'full_mock',
    module_type: 'speaking',
    is_premium: false,
  },
];

async function TestsCatalogServer() {
  const { profile, nowMs } = await getServerUserAndProfile();
  const isUserPro = profile ? getEffectiveTierAt(profile, nowMs) !== 'free' : false;

  let testsList: MockTestItem[] = DEFAULT_FALLBACK_TESTS;

  try {
    const adminDb = createAdminClient();
    const { data: testsData, error } = await adminDb
      .from('tests')
      .select('id, title, test_category, module_type, is_premium, audio_url, created_at, retired:content_json->retired')
      .eq('test_category', 'full_mock')
      .order('created_at', { ascending: true })
      .order('title', { ascending: true });

    // Retired tests were replaced by a newer version; they stay in the
    // database only so old attempts can still be reviewed.
    const current = (testsData ?? []).filter((t) => t.retired !== true);
    if (!error && current.length > 0) {
      testsList = current.map((t) => ({
        id: t.id,
        title: t.title,
        test_category: t.test_category,
        module_type: t.module_type,
        is_premium: t.is_premium,
        audio_url: t.audio_url,
        created_at: t.created_at,
      })) as MockTestItem[];
    }
  } catch (err) {
    console.error('Failed to load mock tests catalog:', err);
  }

  return <TestsCatalogClient initialTests={testsList} initialIsUserPro={isUserPro} />;
}

export default function TestsCatalogPage() {
  return (
    <Suspense
      fallback={
        <div className="flex h-64 items-center justify-center rounded-xl border border-border bg-card">
          <Loader2 className="h-6 w-6 animate-spin text-muted-foreground" />
        </div>
      }
    >
      <TestsCatalogServer />
    </Suspense>
  );
}
