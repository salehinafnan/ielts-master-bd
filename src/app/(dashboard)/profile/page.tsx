import React, { Suspense } from 'react';
import { redirect } from 'next/navigation';
import { Loader2 } from 'lucide-react';
import { createClient } from '@/lib/supabase/server';
import { getServerUserAndProfile } from '@/lib/server-auth';
import {
  ProfileClient,
  type PaymentHistoryItem,
} from '@/components/profile/ProfileClient';

async function ProfileServer() {
  const { user, profile, nowMs } = await getServerUserAndProfile();
  if (!user) {
    redirect('/login?redirectTo=/profile');
  }

  const identityProviders = new Set<string>();
  if (Array.isArray(user.identities)) {
    for (const identity of user.identities) {
      if (identity?.provider) identityProviders.add(identity.provider);
    }
  }
  const metaProviders = user.app_metadata?.providers;
  if (Array.isArray(metaProviders)) {
    for (const p of metaProviders) {
      if (typeof p === 'string') identityProviders.add(p);
    }
  }
  if (typeof user.app_metadata?.provider === 'string') {
    identityProviders.add(user.app_metadata.provider);
  }

  const googleConnected = identityProviders.has('google');
  const emailConnected =
    identityProviders.has('email') || (!googleConnected && identityProviders.size === 0);

  const supabase = await createClient();
  const { data: paymentRows } = await supabase
    .from('payment_requests')
    .select('id, plan_requested, amount_bdt, payment_method, trx_id, status, created_at')
    .eq('user_id', user.id)
    .order('created_at', { ascending: false })
    .limit(5);

  const resolvedName =
    profile?.full_name?.trim() ||
    (typeof user.user_metadata?.full_name === 'string'
      ? user.user_metadata.full_name.trim()
      : '') ||
    (typeof user.user_metadata?.name === 'string' ? user.user_metadata.name.trim() : '') ||
    user.email?.split('@')[0] ||
    'Student';

  return (
    <ProfileClient
      userId={user.id}
      userEmail={user.email || ''}
      createdAt={user.created_at || null}
      initialProfile={profile}
      initialResolvedName={resolvedName}
      initialHasEmailPassword={emailConnected}
      initialHasGoogleLinked={googleConnected}
      initialPayments={(paymentRows as PaymentHistoryItem[] | null) ?? []}
      initialNowMs={nowMs}
    />
  );
}

export default function ProfilePage() {
  return (
    <Suspense
      fallback={
        <div className="flex min-h-[60vh] items-center justify-center">
          <div className="flex items-center gap-2.5 text-sm text-muted-foreground">
            <Loader2 className="h-4 w-4 animate-spin" />
            <span>Loading profile settings…</span>
          </div>
        </div>
      }
    >
      <ProfileServer />
    </Suspense>
  );
}
