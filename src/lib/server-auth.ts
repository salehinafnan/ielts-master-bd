import 'server-only';
import { cache } from 'react';
import { cookies } from 'next/headers';
import type { User } from '@supabase/supabase-js';
import { createClient } from '@/lib/supabase/server';
import type { UserProfile } from '@/lib/types';

export interface ServerAuthSnapshot {
  user: User | null;
  profile: UserProfile | null;
  nowMs: number;
}

const PROFILE_SELECT_FIELDS =
  'id, full_name, email, role, subscription_tier, subscription_expires_at, target_university_id, target_overall_band, free_ai_credits_used, created_at';

/**
 * Deduplicated per-request server session and profile reader.
 * Uses a fast cookie presence check so unauthenticated visitors pay zero Auth RTT.
 */
export const getServerUserAndProfile = cache(async (): Promise<ServerAuthSnapshot> => {
  const cookieStore = await cookies();
  const hasSupabaseCookie = cookieStore
    .getAll()
    .some((cookie) => cookie.name.startsWith('sb-'));

  const nowMs = Date.now();
  if (!hasSupabaseCookie) {
    return { user: null, profile: null, nowMs };
  }

  const supabase = await createClient();
  const {
    data: { user },
    error: authError,
  } = await supabase.auth.getUser();

  if (authError || !user) {
    return { user: null, profile: null, nowMs };
  }

  const { data: profileData } = await supabase
    .from('profiles')
    .select(PROFILE_SELECT_FIELDS)
    .eq('id', user.id)
    .maybeSingle();

  return {
    user,
    profile: (profileData as UserProfile | null) ?? null,
    nowMs,
  };
});
