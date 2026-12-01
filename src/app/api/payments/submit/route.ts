import { after, NextRequest, NextResponse } from 'next/server';
import { createClient } from '@/lib/supabase/server';
import {
  evaluatePlanPurchaseAvailability,
  isValidSubscriptionPlanId,
  type PendingPaymentSnapshot,
} from '@/lib/subscription';
import { PLAN_CATALOG, SubscriptionPlanId } from '@/lib/types';

const VALID_METHODS = ['bkash', 'nagad'] as const;

export async function POST(req: NextRequest) {
  try {
    const supabase = await createClient();
    const {
      data: { user },
      error: authErr,
    } = await supabase.auth.getUser();

    if (authErr || !user) {
      return NextResponse.json(
        { error: 'Unauthorized. Please sign in to submit a payment.' },
        { status: 401 }
      );
    }

    const body = await req.json();
    const { planRequested, paymentMethod, senderPhone, trxId } = body;

    if (!isValidSubscriptionPlanId(planRequested)) {
      return NextResponse.json(
        { error: 'Invalid plan selected.' },
        { status: 400 }
      );
    }

    if (!VALID_METHODS.includes(paymentMethod)) {
      return NextResponse.json(
        { error: 'Invalid payment method. Only bKash and Nagad are accepted.' },
        { status: 400 }
      );
    }

    const cleanPhone = String(senderPhone || '').trim();
    if (!/^01\d{9}$/.test(cleanPhone)) {
      return NextResponse.json(
        { error: 'Invalid phone number. Must be an 11-digit Bangladeshi number starting with 01.' },
        { status: 400 }
      );
    }

    const cleanTrx = String(trxId || '').trim().toUpperCase();
    if (!cleanTrx || cleanTrx.length < 4) {
      return NextResponse.json(
        { error: 'Invalid or missing Transaction ID (TrxID).' },
        { status: 400 }
      );
    }

    const [
      { data: userProfile, error: profileErr },
      { data: existingPendingRow, error: pendingErr },
    ] = await Promise.all([
      supabase
        .from('profiles')
        .select('subscription_tier, subscription_expires_at')
        .eq('id', user.id)
        .maybeSingle(),
      supabase
        .from('payment_requests')
        .select('id, plan_requested, amount_bdt, payment_method, trx_id, created_at')
        .eq('user_id', user.id)
        .eq('status', 'pending')
        .order('created_at', { ascending: false })
        .limit(1)
        .maybeSingle(),
    ]);

    if (profileErr || pendingErr) {
      console.error('Error verifying user subscription state:', profileErr || pendingErr);
      return NextResponse.json(
        { error: 'Unable to verify your current plan status. Please try again.' },
        { status: 500 }
      );
    }

    const pendingPayment = (existingPendingRow as PendingPaymentSnapshot | null) ?? null;
    const evaluation = evaluatePlanPurchaseAvailability({
      profile: userProfile,
      targetPlanId: planRequested,
      pendingPayment,
    });

    if (!evaluation.allowed) {
      return NextResponse.json(
        {
          error:
            evaluation.blockReason ||
            'This plan is not available for purchase with your current subscription state.',
          code: evaluation.reason,
        },
        { status: 409 }
      );
    }

    const canonicalAmountBdt = PLAN_CATALOG[planRequested as SubscriptionPlanId].price;

    const { data: requestRecord, error: dbErr } = await supabase
      .from('payment_requests')
      .insert({
        user_id: user.id,
        plan_requested: planRequested,
        amount_bdt: canonicalAmountBdt,
        payment_method: paymentMethod,
        sender_phone: cleanPhone,
        trx_id: cleanTrx,
        status: 'pending',
      })
      .select('id, plan_requested, amount_bdt, payment_method, trx_id, created_at')
      .single();

    if (dbErr) {
      if (dbErr.code === '23505') {
        const errText = `${dbErr.message || ''} ${dbErr.details || ''}`.toLowerCase();
        if (errText.includes('pending')) {
          return NextResponse.json(
            { error: 'You already have a pending payment request awaiting review.' },
            { status: 409 }
          );
        }
        return NextResponse.json(
          { error: 'This Transaction ID (TrxID) has already been submitted.' },
          { status: 400 }
        );
      }
      console.error('Error inserting payment request:', dbErr);
      return NextResponse.json(
        { error: 'Failed to record payment request in database.' },
        { status: 500 }
      );
    }

    const botToken = process.env.TELEGRAM_BOT_TOKEN;
    const chatId = process.env.TELEGRAM_CHAT_ID;
    const userEmail = user.email || 'Unknown user';
    if (botToken && chatId) {
      after(async () => {
        try {
          await fetch(`https://api.telegram.org/bot${botToken}/sendMessage`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            signal: AbortSignal.timeout(5000),
            body: JSON.stringify({
              chat_id: chatId,
              text: `💰 New Payment!\nUser: ${userEmail}\nPlan: ${planRequested}\nAmount: ${canonicalAmountBdt} BDT\nMethod: ${paymentMethod}\nPhone: ${cleanPhone}\nTrxID: ${cleanTrx}`,
            }),
          });
        } catch (telegramErr) {
          console.error('Telegram alert failed:', telegramErr);
        }
      });
    }

    return NextResponse.json(
      {
        success: true,
        paymentId: requestRecord?.id,
        payment: requestRecord,
      },
      { status: 200 }
    );
  } catch (err: unknown) {
    console.error('Payment submission exception:', err);
    const message =
      err instanceof Error ? err.message : 'Internal server error processing payment request.';
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
