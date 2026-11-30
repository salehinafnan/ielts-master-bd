import { NextRequest, NextResponse } from 'next/server';
import { createClient } from '@/lib/supabase/server';
import { createAdminClient } from '@/lib/supabase/admin';
import {
  computeExtendedExpiryIso,
  isValidSubscriptionPlanId,
  resolvePostApprovalTier,
} from '@/lib/subscription';
import { PLAN_CATALOG, type SubscriptionPlanId } from '@/lib/types';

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

    const body = await req.json();
    const { paymentId, action } = body as {
      paymentId: string;
      action: 'approve' | 'reject';
    };

    if (!paymentId || !['approve', 'reject'].includes(action)) {
      return NextResponse.json({ error: 'Invalid paymentId or action' }, { status: 400 });
    }

    const adminDb = createAdminClient();

    const { data: paymentReq, error: fetchErr } = await adminDb
      .from('payment_requests')
      .select('*')
      .eq('id', paymentId)
      .single();

    if (fetchErr || !paymentReq) {
      return NextResponse.json({ error: 'Payment request not found' }, { status: 404 });
    }

    if (paymentReq.status !== 'pending') {
      return NextResponse.json(
        { error: `This payment request was already ${paymentReq.status}.` },
        { status: 409 }
      );
    }

    if (action === 'reject') {
      const { data: rejectedRow, error: rejErr } = await adminDb
        .from('payment_requests')
        .update({ status: 'rejected' })
        .eq('id', paymentId)
        .eq('status', 'pending')
        .select('id')
        .maybeSingle();

      if (rejErr) throw new Error(rejErr.message);
      if (!rejectedRow) {
        return NextResponse.json(
          { error: 'This payment request was already processed.' },
          { status: 409 }
        );
      }

      return NextResponse.json({
        success: true,
        message: `Rejected payment request TrxID: ${paymentReq.trx_id}.`,
      });
    }

    const rawPlan: unknown = paymentReq.plan_requested;
    if (!isValidSubscriptionPlanId(rawPlan)) {
      return NextResponse.json({ error: 'Invalid requested plan on record' }, { status: 400 });
    }

    const planId: SubscriptionPlanId = rawPlan;
    const days = PLAN_CATALOG[planId]?.durationDays || 30;

    // Atomically transition pending -> approved first so concurrent clicks cannot credit days twice.
    const { data: claimedRow, error: claimErr } = await adminDb
      .from('payment_requests')
      .update({ status: 'approved' })
      .eq('id', paymentId)
      .eq('status', 'pending')
      .select('id')
      .maybeSingle();

    if (claimErr) throw new Error(claimErr.message);
    if (!claimedRow) {
      return NextResponse.json(
        { error: 'This payment request was already approved or rejected.' },
        { status: 409 }
      );
    }

    const { data: targetProfile, error: profileReadErr } = await adminDb
      .from('profiles')
      .select('subscription_tier, subscription_expires_at')
      .eq('id', paymentReq.user_id)
      .maybeSingle();

    if (profileReadErr) {
      await adminDb
        .from('payment_requests')
        .update({ status: 'pending' })
        .eq('id', paymentId);
      throw new Error(profileReadErr.message);
    }

    const expiresAt = computeExtendedExpiryIso(targetProfile?.subscription_expires_at, days);
    const resolvedTier = resolvePostApprovalTier(targetProfile, planId);

    const { error: profErr } = await adminDb
      .from('profiles')
      .update({
        subscription_tier: resolvedTier,
        subscription_expires_at: expiresAt,
      })
      .eq('id', paymentReq.user_id);

    if (profErr) {
      await adminDb
        .from('payment_requests')
        .update({ status: 'pending' })
        .eq('id', paymentId);
      throw new Error(profErr.message);
    }

    const tierMessage =
      resolvedTier !== planId
        ? `Extended validity by ${days} days while preserving ${resolvedTier}.`
        : `Account updated to ${resolvedTier} (+${days} days).`;

    return NextResponse.json({
      success: true,
      days,
      expiresAt,
      tier: resolvedTier,
      message: tierMessage,
    });
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : 'Failed to process payment action';
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
