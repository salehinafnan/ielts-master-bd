import React, { Suspense } from 'react';
import { redirect } from 'next/navigation';
import { Loader2 } from 'lucide-react';
import { createClient } from '@/lib/supabase/server';
import { createAdminClient } from '@/lib/supabase/admin';
import { getServerUserAndProfile } from '@/lib/server-auth';
import {
  normalizeTargetBand,
  parseValidBandScore,
  parseValidRawScore,
  type RawAttemptRecord,
} from '@/lib/ielts-metrics';
import { DashboardClient } from '@/components/dashboard/DashboardClient';
import { isAnswerKeyTrusted } from '@/lib/test-content';

async function DashboardServer() {
  const { user, profile } = await getServerUserAndProfile();
  if (!user) {
    redirect('/login');
  }

  const metadataName =
    typeof user.user_metadata?.full_name === 'string'
      ? user.user_metadata.full_name
      : typeof user.user_metadata?.name === 'string'
        ? user.user_metadata.name
        : null;
  const userName = (
    profile?.full_name ||
    metadataName ||
    user.email?.split('@')[0] ||
    'Student'
  ).trim();

  const initialDbTargetBand =
    profile && profile.target_overall_band !== null && profile.target_overall_band !== undefined
      ? normalizeTargetBand(profile.target_overall_band)
      : null;

  const supabase = await createClient();
  const { data: attemptsData } = await supabase
    .from('test_attempts')
    .select(
      'id, test_id, module_type, band_score, raw_score, weakness_breakdown_json, completed_at, writing_task:user_answers_json->taskNumber'
    )
    .eq('user_id', user.id)
    .order('completed_at', { ascending: false })
    .limit(200);

  let formattedAttempts: RawAttemptRecord[] = [];
  if (attemptsData && attemptsData.length > 0) {
    const testIds = Array.from(
      new Set(attemptsData.map((a) => String(a.test_id || '')).filter(Boolean))
    );

    const titleMap: Record<string, string> = {};
    const untrustedTestIds = new Set<string>();
    if (testIds.length > 0) {
      try {
        const adminDb = createAdminClient();
        const { data: testsData } = await adminDb
          .from('tests')
          .select('id, title, test_category, answer_key_verified:content_json->answerKeyVerified')
          .in('id', testIds);

        if (testsData) {
          testsData.forEach((t) => {
            titleMap[String(t.id)] = String(t.title);
            if (!isAnswerKeyTrusted(t)) {
              untrustedTestIds.add(String(t.id));
            }
          });
        }
      } catch {
        // Fallback smoothly to module title below if service key is unavailable locally
      }
    }

    formattedAttempts = attemptsData.map((a) => {
      const mod = String(a.module_type || 'practice').toLowerCase();
      return {
        id: String(a.id),
        test_id: String(a.test_id),
        module_type: mod,
        band_score: parseValidBandScore(a.band_score) ?? 0,
        raw_score: parseValidRawScore(a.raw_score),
        completed_at: String(a.completed_at),
        test_title: titleMap[String(a.test_id)] || `${mod.toUpperCase()} Practice Test`,
        weakness_breakdown_json: a.weakness_breakdown_json,
        writing_task: mod === 'writing' ? Number(a.writing_task) || null : null,
        excluded_from_analytics: untrustedTestIds.has(String(a.test_id)),
      };
    });
  }

  return (
    <DashboardClient
      userId={user.id}
      userName={userName}
      initialAttempts={formattedAttempts}
      initialDbTargetBand={initialDbTargetBand}
    />
  );
}

export default function DashboardPage() {
  return (
    <Suspense
      fallback={
        <div className="flex h-64 items-center justify-center rounded-xl border border-border bg-card">
          <Loader2 className="h-6 w-6 animate-spin text-muted-foreground" />
        </div>
      }
    >
      <DashboardServer />
    </Suspense>
  );
}
