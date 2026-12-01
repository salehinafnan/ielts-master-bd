import React, { Suspense } from 'react';
import { Loader2 } from 'lucide-react';
import { createClient } from '@/lib/supabase/server';
import { getServerUserAndProfile } from '@/lib/server-auth';
import type {
  PendingPaymentSnapshot,
  SubscriptionProfileSnapshot,
} from '@/lib/subscription';
import { PricingClient } from '@/components/pricing/PricingClient';

async function PricingServer() {
  const { user, profile, nowMs } = await getServerUserAndProfile();

  let pendingPayment: PendingPaymentSnapshot | null = null;
  if (user) {
    const supabase = await createClient();
    const { data: pendingData } = await supabase
      .from('payment_requests')
      .select('id, plan_requested, amount_bdt, payment_method, trx_id, created_at')
      .eq('user_id', user.id)
      .eq('status', 'pending')
      .order('created_at', { ascending: false })
      .limit(1)
      .maybeSingle();

    pendingPayment = (pendingData as PendingPaymentSnapshot | null) ?? null;
  }

  const profileSnapshot: SubscriptionProfileSnapshot | null = profile
    ? {
        subscription_tier: profile.subscription_tier,
        subscription_expires_at: profile.subscription_expires_at,
      }
    : null;

  return (
    <PricingClient
      initialProfile={profileSnapshot}
      initialPendingPayment={pendingPayment}
      initialNowMs={nowMs}
    />
  );
}

export default function PricingPage() {
  return (
    <Suspense
      fallback={
        <div className="flex h-64 items-center justify-center rounded-xl border border-border bg-card">
          <Loader2 className="h-6 w-6 animate-spin text-muted-foreground" />
        </div>
      }
    >
      <PricingServer />
    </Suspense>
  );
}
