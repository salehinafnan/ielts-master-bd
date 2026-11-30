'use client';

import React, { useEffect, useMemo, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { createClient } from '@/lib/supabase/client';
import {
  PLAN_SHORT_LABEL,
  evaluatePlanPurchaseAvailability,
  getEffectiveTierAt,
  getRemainingSubscriptionDays,
  type PendingPaymentSnapshot,
  type PlanPurchaseEvaluation,
  type SubscriptionProfileSnapshot,
} from '@/lib/subscription';
import { PLAN_CATALOG, type PricingPlanConfig, type SubscriptionPlanId } from '@/lib/types';
import { Button, buttonVariants } from '@/components/ui/button';
import { Card, CardContent, CardFooter, CardHeader } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { appToast } from '@/components/ui/toast';
import { cn } from 'cn';
import {
  Check,
  Zap,
  ShieldCheck,
  Sparkles,
  Phone,
  CreditCard,
  X,
  CheckCircle2,
  AlertCircle,
  Clock,
  ArrowRight,
  Copy,
  Lock,
} from 'lucide-react';

const PLANS: PricingPlanConfig[] = [
  PLAN_CATALOG.crash_7d,
  PLAN_CATALOG.pro_1m,
  PLAN_CATALOG.pro_3m,
  PLAN_CATALOG.pro_1y,
];

function formatBdt(amount: number): string {
  return amount.toLocaleString('en-US');
}

function formatDisplayDate(iso: string | null | undefined): string {
  if (!iso) return '—';
  const parsed = new Date(iso);
  if (Number.isNaN(parsed.getTime())) return '—';
  return parsed.toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  });
}

export default function PricingPage() {
  const router = useRouter();
  const supabase = useMemo(() => createClient(), []);

  const [statusLoading, setStatusLoading] = useState(true);
  const [referenceNowMs, setReferenceNowMs] = useState<number | null>(null);
  const [userProfile, setUserProfile] = useState<SubscriptionProfileSnapshot | null>(null);
  const [pendingPayment, setPendingPayment] = useState<PendingPaymentSnapshot | null>(null);

  const [selectedPlan, setSelectedPlan] = useState<PricingPlanConfig | null>(null);
  const [paymentMethod, setPaymentMethod] = useState<'bkash' | 'nagad'>('bkash');
  const [senderPhone, setSenderPhone] = useState('');
  const [trxId, setTrxId] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [isSuccess, setIsSuccess] = useState(false);
  const [copiedNumber, setCopiedNumber] = useState(false);

  const merchantNumber = process.env.NEXT_PUBLIC_MERCHANT_BKASH_NUMBER || '017XXXXXXXX';

  useEffect(() => {
    let active = true;

    async function loadBillingStatus() {
      try {
        setReferenceNowMs(Date.now());
        const {
          data: { user },
        } = await supabase.auth.getUser();

        if (!active || !user) return;

        const [{ data: profileData }, { data: pendingData }] = await Promise.all([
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

        if (!active) return;

        setReferenceNowMs(Date.now());
        setUserProfile(profileData ?? null);
        setPendingPayment((pendingData as PendingPaymentSnapshot | null) ?? null);
      } catch (err) {
        console.error('Failed to inspect subscription state:', err);
      } finally {
        if (active) {
          setStatusLoading(false);
        }
      }
    }

    loadBillingStatus();
    return () => {
      active = false;
    };
  }, [supabase]);

  const effectiveTier =
    referenceNowMs !== null ? getEffectiveTierAt(userProfile, referenceNowMs) : 'free';
  const activePlan =
    effectiveTier !== 'free' ? PLAN_CATALOG[effectiveTier as SubscriptionPlanId] : null;
  const activeDaysRemaining =
    effectiveTier !== 'free' && referenceNowMs !== null
      ? Math.max(
          1,
          getRemainingSubscriptionDays(userProfile?.subscription_expires_at, referenceNowMs) ?? 1
        )
      : null;
  const wasExpiredPaid =
    referenceNowMs !== null &&
    effectiveTier === 'free' &&
    Boolean(userProfile?.subscription_tier && userProfile.subscription_tier !== 'free');
  const expiredPlanName =
    wasExpiredPaid && userProfile?.subscription_tier && userProfile.subscription_tier !== 'free'
      ? PLAN_CATALOG[userProfile.subscription_tier as SubscriptionPlanId]?.name ||
        userProfile.subscription_tier
      : null;

  const planEvaluations = useMemo(() => {
    const map = {} as Record<SubscriptionPlanId, PlanPurchaseEvaluation>;
    const nowValue = referenceNowMs ?? 0;
    for (const plan of PLANS) {
      map[plan.id] = evaluatePlanPurchaseAvailability({
        profile: referenceNowMs !== null ? userProfile : null,
        targetPlanId: plan.id,
        pendingPayment: referenceNowMs !== null ? pendingPayment : null,
        nowMs: nowValue,
      });
    }
    return map;
  }, [userProfile, pendingPayment, referenceNowMs]);

  const selectedEvaluation = selectedPlan ? planEvaluations[selectedPlan.id] : null;
  const showFooterNotes = Boolean(pendingPayment || effectiveTier !== 'free');

  useEffect(() => {
    if (!selectedPlan) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && !submitting) {
        setSelectedPlan(null);
        setErrorMsg(null);
        setIsSuccess(false);
        setCopiedNumber(false);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [selectedPlan, submitting]);

  const handleOpenModal = (plan: PricingPlanConfig) => {
    if (statusLoading) return;

    const evaluation = planEvaluations[plan.id];
    if (!evaluation.allowed) {
      appToast.info(
        'Plan unavailable',
        evaluation.blockReason || 'This plan cannot be requested right now.'
      );
      return;
    }

    setSelectedPlan(plan);
    setPaymentMethod('bkash');
    setSenderPhone('');
    setTrxId('');
    setErrorMsg(null);
    setIsSuccess(false);
    setCopiedNumber(false);
  };

  const handleCloseModal = () => {
    if (submitting) return;
    setSelectedPlan(null);
    setErrorMsg(null);
    setIsSuccess(false);
    setCopiedNumber(false);
  };

  const handleCopyMerchantNumber = async () => {
    try {
      await navigator.clipboard.writeText(merchantNumber);
      setCopiedNumber(true);
      appToast.success('Merchant number copied', `${merchantNumber} copied to clipboard.`);
      setTimeout(() => setCopiedNumber(false), 2000);
    } catch {
      appToast.error('Copy failed', 'Please select and copy the merchant number manually.');
    }
  };

  const handleSubmitPayment = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedPlan) return;

    setErrorMsg(null);

    const cleanPhone = senderPhone.trim();
    if (!/^01\d{9}$/.test(cleanPhone)) {
      setErrorMsg('Please enter a valid 11-digit Bangladeshi mobile number starting with 01.');
      return;
    }

    const cleanTrx = trxId.trim().toUpperCase();
    if (!cleanTrx || cleanTrx.length < 4) {
      setErrorMsg('Please enter your valid transaction ID (TrxID).');
      return;
    }

    try {
      setSubmitting(true);
      const res = await fetch('/api/payments/submit', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          planRequested: selectedPlan.id,
          amountBdt: selectedPlan.price,
          paymentMethod,
          senderPhone: cleanPhone,
          trxId: cleanTrx,
        }),
      });

      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || 'Failed to submit payment request.');
      }

      const createdPending: PendingPaymentSnapshot = data.payment ?? {
        id: data.paymentId || 'pending',
        plan_requested: selectedPlan.id,
        amount_bdt: selectedPlan.price,
        payment_method: paymentMethod,
        trx_id: cleanTrx,
        created_at: new Date().toISOString(),
      };
      setReferenceNowMs(Date.now());
      setPendingPayment(createdPending);
      setIsSuccess(true);
      appToast.success('Payment request submitted', 'Verification typically completes within 1 hour.');
    } catch (err: unknown) {
      const message =
        err instanceof Error ? err.message : 'Payment submission failed. Please verify your details.';
      setErrorMsg(message);
    } finally {
      setSubmitting(false);
    }
  };

  const modalTitle =
    selectedEvaluation?.reason === 'upgrade'
      ? 'Upgrade Subscription'
      : selectedEvaluation?.reason === 'extend_current'
        ? 'Extend Current Plan'
        : selectedEvaluation?.reason === 'renew_expired'
          ? 'Renew Subscription'
          : 'Complete Subscription';

  return (
    <div className="mx-auto max-w-7xl space-y-8 pb-12">
      {/* Header & Exam-Fee Value Reframing */}
      <div className="space-y-3 border-b border-border pb-7 text-center">
        <Badge variant="secondary" className="gap-1.5 font-mono uppercase tracking-wider text-[11px]">
          <Sparkles className="h-3 w-3" />
          Transparent Local Pricing · Zero Auto-Renewal
        </Badge>
        <h1 className="text-3xl sm:text-4xl font-semibold tracking-tight text-foreground">
          Prepare Smart — Protect Your ৳24,000+ IELTS Exam Fee
        </h1>
        <p className="mx-auto max-w-2xl text-sm text-muted-foreground leading-relaxed">
          Most Bangladeshi candidates take 8–12 weeks to reach Band 7.0–7.5+. Lock in the 3-Month Master Pack for{' '}
          <span className="font-semibold text-foreground">only ~৳20 a day</span>—less than 8% of a single IELTS retake fee—with instant bKash &amp; Nagad payment.
        </p>
      </div>

      {/* Pending Payment Pause Banner */}
      {pendingPayment && (
        <div
          role="status"
          className="flex flex-col gap-4 rounded-xl border border-amber-500/30 bg-amber-500/5 p-4 sm:flex-row sm:items-center sm:justify-between"
        >
          <div className="flex items-start gap-3">
            <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border border-amber-500/30 bg-amber-500/10 text-amber-600 dark:text-amber-400">
              <Clock className="h-4 w-4" />
            </div>
            <div className="space-y-1">
              <div className="flex flex-wrap items-center gap-2">
                <span className="text-sm font-semibold text-foreground">
                  Payment Verification in Progress
                </span>
                <Badge variant="warning" className="font-mono text-[10px] uppercase tracking-wider">
                  Pending Review
                </Badge>
              </div>
              <p className="text-xs text-muted-foreground leading-relaxed">
                Submitted{' '}
                <span className="font-medium text-foreground">
                  {PLAN_CATALOG[pendingPayment.plan_requested]?.name || pendingPayment.plan_requested}
                </span>{' '}
                (<span className="font-mono tabular-nums">৳{formatBdt(pendingPayment.amount_bdt)}</span> via{' '}
                <span className="uppercase">{pendingPayment.payment_method}</span> · TrxID{' '}
                <span className="font-mono font-semibold text-foreground">{pendingPayment.trx_id}</span> on{' '}
                {formatDisplayDate(pendingPayment.created_at)}). New submissions are paused until reviewed.
              </p>
            </div>
          </div>

          <Link
            href="/profile"
            className={cn(
              buttonVariants({ variant: 'outline', size: 'sm' }),
              'shrink-0 self-start sm:self-center'
            )}
          >
            View in Profile
            <ArrowRight className="h-3.5 w-3.5" />
          </Link>
        </div>
      )}

      {/* Active Plan Banner */}
      {activePlan && activeDaysRemaining !== null && (
        <div className="flex flex-col gap-3 rounded-xl border border-border bg-surface px-4 py-3.5 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-start gap-3">
            <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border border-border bg-background text-emerald-600 dark:text-emerald-400">
              <CheckCircle2 className="h-4 w-4" />
            </div>
            <div className="space-y-0.5">
              <div className="flex flex-wrap items-center gap-2">
                <span className="text-sm font-semibold text-foreground">
                  Active Plan: {activePlan.name}
                </span>
                <Badge variant="info" className="font-mono text-[10px]">
                  {activePlan.dailyAiLimit} AI / day
                </Badge>
              </div>
              <p className="text-xs text-muted-foreground">
                Valid until{' '}
                <span className="font-medium text-foreground">
                  {formatDisplayDate(userProfile?.subscription_expires_at)}
                </span>{' '}
                (<span className="font-mono tabular-nums">{activeDaysRemaining} days remaining</span>).
              </p>
            </div>
          </div>

          <p className="text-xs text-muted-foreground sm:text-right">
            {effectiveTier === 'pro_1y'
              ? 'Top tier active. Lower-tier plans are disabled automatically.'
              : `Lower plans are already covered. Upgrades add new days onto your ${activeDaysRemaining}d balance.`}
          </p>
        </div>
      )}

      {/* Expired Paid Plan Notice */}
      {wasExpiredPaid && expiredPlanName && !pendingPayment && (
        <div className="flex items-center justify-between gap-3 rounded-xl border border-border bg-surface px-4 py-3 text-xs text-muted-foreground">
          <span>
            Your <strong className="text-foreground">{expiredPlanName}</strong> expired on{' '}
            {formatDisplayDate(userProfile?.subscription_expires_at)}. Select any plan below to reactivate full access.
          </span>
        </div>
      )}

      {/* Pricing Grid (Option 1 uniform height layout) */}
      <div className="grid grid-cols-1 gap-5 pt-3 md:grid-cols-2 lg:grid-cols-4 items-stretch">
        {PLANS.map((plan) => {
          const availability = planEvaluations[plan.id];
          const isDisabled = !statusLoading && !availability.allowed;
          const isLowerBlocked = availability.reason === 'lower_tier_blocked';
          const isCurrentPlan = availability.isCurrentActivePlan;
          const isPendingBlocked =
            availability.reason === 'pending_same_plan' ||
            availability.reason === 'pending_other_plan';

          return (
            <Card
              key={plan.id}
              className={cn(
                'relative flex flex-col justify-between transition-colors',
                plan.popular
                  ? 'border-2 border-foreground shadow-sm'
                  : isCurrentPlan
                    ? 'border-foreground/50'
                    : isDisabled
                      ? 'border-border/80'
                      : 'hover:border-foreground/30'
              )}
            >
              {/* Floating Top Badge (adds zero internal height) */}
              {plan.popular && plan.badge && (
                <div className="pointer-events-none absolute -top-3 left-1/2 -translate-x-1/2">
                  <Badge
                    variant="default"
                    className="px-2.5 py-0.5 font-mono text-[10px] font-semibold uppercase tracking-wider shadow-xs"
                  >
                    {plan.badge}
                  </Badge>
                </div>
              )}

              <CardHeader className="space-y-3 p-5 pb-4">
                {/* Uniform Top Meta / Current Plan / Savings Row */}
                <div className="flex min-h-[22px] items-center justify-between gap-2">
                  {isCurrentPlan ? (
                    <Badge
                      variant="info"
                      className="px-2 py-0 font-mono text-[10px] uppercase tracking-wider"
                    >
                      Current Plan
                    </Badge>
                  ) : (
                    <span className="font-mono text-[10px] font-medium uppercase tracking-wider text-muted-foreground">
                      {plan.durationDays} Days · {plan.dailyAiLimit} AI/Day
                    </span>
                  )}

                  {plan.savingsBadge && (
                    <Badge
                      variant="success"
                      className="shrink-0 px-2 py-0 font-mono text-[10px] uppercase tracking-wider"
                    >
                      {plan.savingsBadge}
                    </Badge>
                  )}
                </div>

                {/* Uniform Title Slot */}
                <h2 className="text-[15px] font-semibold leading-snug tracking-tight text-foreground lg:min-h-[42px]">
                  {plan.name}
                </h2>

                {/* Uniform Tagline Slot */}
                <p className="text-xs leading-relaxed text-muted-foreground lg:min-h-[42px]">
                  {plan.tagline}
                </p>

                {/* Uniform Price + Single Daily Rate Line */}
                <div className="space-y-1 pt-1 lg:min-h-[58px]">
                  <div className="flex flex-wrap items-baseline gap-x-1.5 gap-y-0.5">
                    <span className="font-mono tabular-nums text-[26px] xl:text-3xl font-semibold tracking-tight text-foreground">
                      ৳{formatBdt(plan.price)}
                    </span>
                    {plan.compareAtPrice && (
                      <span className="font-mono tabular-nums text-xs text-muted-foreground line-through">
                        ৳{formatBdt(plan.compareAtPrice)}
                      </span>
                    )}
                    <span className="whitespace-nowrap text-xs font-medium text-muted-foreground">
                      / {plan.duration}
                    </span>
                  </div>

                  <div className="min-h-[18px]">
                    {plan.dailyRateLabel && (
                      <span className="font-mono tabular-nums text-[11px] text-muted-foreground">
                        {plan.dailyRateLabel}
                      </span>
                    )}
                  </div>
                </div>
              </CardHeader>

              <CardContent className="flex-1 p-5 pt-0">
                <div className="space-y-3 border-t border-border pt-4">
                  <div className="font-mono text-[10px] font-medium uppercase tracking-wider text-muted-foreground">
                    Included in plan
                  </div>
                  <ul className="space-y-2.5 text-xs text-muted-foreground">
                    {plan.features.map((feature, idx) => (
                      <li key={idx} className="flex items-start gap-2">
                        <Check className="mt-0.5 h-3.5 w-3.5 shrink-0 text-emerald-600 dark:text-emerald-400" />
                        <span
                          className={cn(
                            'leading-snug',
                            isLowerBlocked ? 'text-muted-foreground' : 'text-foreground/90'
                          )}
                        >
                          {feature}
                        </span>
                      </li>
                    ))}
                  </ul>
                </div>
              </CardContent>

              <CardFooter className="flex-col items-stretch gap-2 p-5 pt-4">
                <Button
                  type="button"
                  variant={
                    isDisabled
                      ? 'outline'
                      : plan.popular
                        ? 'default'
                        : 'outline'
                  }
                  disabled={statusLoading || !availability.allowed}
                  className="w-full gap-1.5"
                  onClick={() => handleOpenModal(plan)}
                >
                  {isPendingBlocked && <Clock className="h-3.5 w-3.5" />}
                  {isLowerBlocked && <Lock className="h-3.5 w-3.5" />}
                  {availability.reason === 'same_plan_plenty_remaining' && (
                    <CheckCircle2 className="h-3.5 w-3.5" />
                  )}
                  <span>{availability.ctaLabel}</span>
                  {availability.allowed &&
                    (plan.popular ||
                      availability.reason === 'upgrade' ||
                      availability.reason === 'extend_current') && (
                      <ArrowRight className="h-3.5 w-3.5" />
                    )}
                </Button>

                {showFooterNotes && (
                  <p className="min-h-[16px] text-center text-[11px] leading-tight text-muted-foreground">
                    {availability.shortNote || '\u00A0'}
                  </p>
                )}
              </CardFooter>
            </Card>
          );
        })}
      </div>

      {/* Verification & Risk-Reduction Guarantees */}
      <Card className="bg-surface">
        <CardContent className="p-5">
          <div className="flex flex-wrap items-center justify-center gap-6 sm:gap-10 text-xs text-muted-foreground">
            <div className="flex items-center gap-2">
              <ShieldCheck className="h-4 w-4 text-foreground" />
              <span>One-time bKash / Nagad payment — zero auto-deductions</span>
            </div>
            <div className="flex items-center gap-2">
              <Clock className="h-4 w-4 text-emerald-600 dark:text-emerald-400" />
              <span>Account activation within 1 hour</span>
            </div>
            <div className="flex items-center gap-2">
              <Zap className="h-4 w-4 text-amber-600 dark:text-amber-400" />
              <span>Save ~85% vs. physical Dhaka coaching batches</span>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* bKash / Nagad Checkout Modal */}
      {selectedPlan && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="checkout-modal-title"
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4 backdrop-blur-xs"
          onClick={(e) => {
            if (e.target === e.currentTarget) handleCloseModal();
          }}
        >
          <div className="relative max-h-[90vh] w-full max-w-lg overflow-y-auto rounded-xl border border-border bg-card p-6 text-card-foreground shadow-lg">
            {!submitting && (
              <button
                type="button"
                aria-label="Close payment modal"
                onClick={handleCloseModal}
                className="absolute right-4 top-4 rounded-md p-1.5 text-muted-foreground transition-colors hover:bg-accent hover:text-foreground"
              >
                <X className="h-4 w-4" />
              </button>
            )}

            {!isSuccess ? (
              <div className="space-y-4">
                <div className="flex items-center gap-3 pr-8">
                  <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg border border-border bg-surface text-foreground">
                    <CreditCard className="h-5 w-5" />
                  </div>
                  <div>
                    <h3
                      id="checkout-modal-title"
                      className="text-base font-semibold tracking-tight text-foreground"
                    >
                      {modalTitle}
                    </h3>
                    <p className="text-xs text-muted-foreground">
                      bKash &amp; Nagad Personal Send Money
                    </p>
                  </div>
                </div>

                {/* Selected Plan Summary */}
                <div className="flex items-center justify-between rounded-lg border border-border bg-surface p-3.5">
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="text-xs font-semibold text-foreground">
                        {selectedPlan.name}
                      </span>
                      {selectedPlan.savingsBadge && (
                        <Badge variant="success" className="px-1.5 py-0 font-mono text-[10px]">
                          {selectedPlan.savingsBadge}
                        </Badge>
                      )}
                    </div>
                    <div className="mt-0.5 text-[11px] text-muted-foreground">
                      Validity: {selectedPlan.duration} &middot; {selectedPlan.dailyAiLimit} AI gradings/day
                    </div>
                  </div>
                  <div className="text-right">
                    <div className="font-mono tabular-nums text-lg font-semibold text-foreground">
                      ৳{formatBdt(selectedPlan.price)} BDT
                    </div>
                    {selectedPlan.compareAtPrice && (
                      <div className="font-mono tabular-nums text-[10px] text-muted-foreground line-through">
                        ৳{formatBdt(selectedPlan.compareAtPrice)}
                      </div>
                    )}
                  </div>
                </div>

                {/* Upgrade / Extension Transition Summary */}
                {selectedEvaluation &&
                  (selectedEvaluation.reason === 'upgrade' ||
                    selectedEvaluation.reason === 'extend_current') &&
                  activePlan && (
                    <div className="rounded-lg border border-sky-500/25 bg-sky-500/5 p-3 text-xs leading-relaxed text-muted-foreground">
                      {selectedEvaluation.reason === 'upgrade' ? (
                        <>
                          Upgrading from{' '}
                          <strong className="text-foreground">
                            {PLAN_SHORT_LABEL[activePlan.id]}
                          </strong>
                          : daily quota increases from{' '}
                          <strong className="font-mono text-foreground">
                            {activePlan.dailyAiLimit} → {selectedPlan.dailyAiLimit}/day
                          </strong>{' '}
                          and <strong className="font-mono text-foreground">+{selectedPlan.durationDays} days</strong>{' '}
                          stack onto your remaining {activeDaysRemaining}d balance (est. expiry:{' '}
                          <strong className="text-foreground">
                            {formatDisplayDate(selectedEvaluation.projectedExpiryIso)}
                          </strong>
                          ).
                        </>
                      ) : (
                        <>
                          Extending your active{' '}
                          <strong className="text-foreground">{activePlan.name}</strong>: adds{' '}
                          <strong className="font-mono text-foreground">+{selectedPlan.durationDays} days</strong>{' '}
                          onto your current expiry (new expiry:{' '}
                          <strong className="text-foreground">
                            {formatDisplayDate(selectedEvaluation.projectedExpiryIso)}
                          </strong>
                          ).
                        </>
                      )}
                    </div>
                  )}

                {/* Merchant Send Money Instructions + One-Click Copy */}
                <div className="space-y-2.5 rounded-lg border border-amber-500/30 bg-amber-500/5 p-3.5 text-xs">
                  <div className="flex items-center gap-1.5 font-medium text-foreground">
                    <Phone className="h-3.5 w-3.5 text-amber-600 dark:text-amber-400" />
                    <span>Send Money via bKash or Nagad to:</span>
                  </div>

                  <div className="flex items-center justify-between gap-2 rounded-md border border-border bg-background px-3 py-2">
                    <span className="font-mono tabular-nums text-sm font-semibold tracking-wider text-foreground">
                      {merchantNumber}
                    </span>
                    <Button
                      type="button"
                      variant="outline"
                      size="xs"
                      onClick={handleCopyMerchantNumber}
                      className="shrink-0 gap-1.5"
                    >
                      {copiedNumber ? (
                        <>
                          <Check className="h-3 w-3 text-emerald-600 dark:text-emerald-400" />
                          <span>Copied</span>
                        </>
                      ) : (
                        <>
                          <Copy className="h-3 w-3" />
                          <span>Copy</span>
                        </>
                      )}
                    </Button>
                  </div>

                  <ol className="list-inside list-decimal space-y-1 text-[11px] leading-relaxed text-muted-foreground">
                    <li>
                      Open bKash or Nagad and tap <strong className="text-foreground">Send Money</strong>.
                    </li>
                    <li>
                      Send exact amount{' '}
                      <strong className="font-mono tabular-nums text-foreground">
                        ৳{formatBdt(selectedPlan.price)}
                      </strong>{' '}
                      to the merchant number above.
                    </li>
                    <li>
                      Enter your sender mobile number and the SMS{' '}
                      <strong className="text-foreground">TrxID</strong> below.
                    </li>
                  </ol>
                </div>

                {/* Submission Form */}
                <form onSubmit={handleSubmitPayment} className="space-y-4">
                  {errorMsg && (
                    <div className="flex items-center gap-2 rounded-lg border border-destructive/30 bg-destructive/10 p-2.5 text-xs text-destructive">
                      <AlertCircle className="h-4 w-4 shrink-0" />
                      <span>{errorMsg}</span>
                    </div>
                  )}

                  <div className="space-y-1.5">
                    <label className="block text-xs font-medium text-foreground">
                      Payment Method
                    </label>
                    <div className="grid grid-cols-2 gap-2.5">
                      <label
                        className={`flex cursor-pointer items-center justify-center gap-2 rounded-lg border p-2.5 text-xs font-semibold transition-colors ${
                          paymentMethod === 'bkash'
                            ? 'border-pink-500/60 bg-pink-500/10 text-pink-700 dark:text-pink-300'
                            : 'border-border bg-background text-muted-foreground hover:bg-accent hover:text-foreground'
                        }`}
                      >
                        <input
                          type="radio"
                          name="paymentMethod"
                          value="bkash"
                          checked={paymentMethod === 'bkash'}
                          onChange={() => setPaymentMethod('bkash')}
                          className="sr-only"
                        />
                        <span>bKash</span>
                      </label>

                      <label
                        className={`flex cursor-pointer items-center justify-center gap-2 rounded-lg border p-2.5 text-xs font-semibold transition-colors ${
                          paymentMethod === 'nagad'
                            ? 'border-orange-500/60 bg-orange-500/10 text-orange-700 dark:text-orange-300'
                            : 'border-border bg-background text-muted-foreground hover:bg-accent hover:text-foreground'
                        }`}
                      >
                        <input
                          type="radio"
                          name="paymentMethod"
                          value="nagad"
                          checked={paymentMethod === 'nagad'}
                          onChange={() => setPaymentMethod('nagad')}
                          className="sr-only"
                        />
                        <span>Nagad</span>
                      </label>
                    </div>
                  </div>

                  <div className="space-y-1.5">
                    <label className="block text-xs font-medium text-foreground">
                      Sender Phone Number (11 digits)
                    </label>
                    <input
                      type="tel"
                      required
                      placeholder="01XXXXXXXXX"
                      maxLength={11}
                      value={senderPhone}
                      onChange={(e) => setSenderPhone(e.target.value.replace(/\D/g, ''))}
                      className="h-9 w-full rounded-md border border-input bg-background px-3 font-mono tabular-nums text-xs text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-1 focus:ring-ring"
                    />
                  </div>

                  <div className="space-y-1.5">
                    <label className="block text-xs font-medium text-foreground">
                      Transaction ID (TrxID)
                    </label>
                    <input
                      type="text"
                      required
                      placeholder="e.g. BL92A8ZK91"
                      value={trxId}
                      onChange={(e) => setTrxId(e.target.value.toUpperCase())}
                      className="h-9 w-full rounded-md border border-input bg-background px-3 font-mono text-xs font-semibold uppercase text-foreground placeholder:font-normal placeholder:normal-case placeholder:text-muted-foreground focus:outline-none focus:ring-1 focus:ring-ring"
                    />
                  </div>

                  <Button
                    type="submit"
                    loading={submitting}
                    disabled={submitting}
                    className="w-full gap-1.5"
                  >
                    <span>{submitting ? 'Submitting Payment...' : 'Submit Payment Request'}</span>
                    {!submitting && <ArrowRight className="h-3.5 w-3.5" />}
                  </Button>
                </form>
              </div>
            ) : (
              <div className="space-y-5 py-4 text-center">
                <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full border border-emerald-500/30 bg-emerald-500/10 text-emerald-600 dark:text-emerald-400">
                  <CheckCircle2 className="h-6 w-6" />
                </div>
                <div className="space-y-1">
                  <h3 className="text-lg font-semibold text-foreground">
                    Payment Submitted
                  </h3>
                  <p className="mx-auto max-w-sm text-xs text-muted-foreground">
                    Our verification team is reviewing your TrxID. Plan updates typically activate within 1 hour.
                  </p>
                </div>

                <div className="space-y-2 rounded-lg border border-border bg-surface p-4 text-left text-xs">
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">Plan</span>
                    <span className="font-medium text-foreground">{selectedPlan.name}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">Amount</span>
                    <span className="font-mono tabular-nums font-medium text-foreground">
                      ৳{formatBdt(selectedPlan.price)} BDT
                    </span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">Method</span>
                    <span className="font-medium uppercase text-foreground">{paymentMethod}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">TrxID</span>
                    <span className="font-mono font-semibold text-foreground">
                      {trxId.trim().toUpperCase()}
                    </span>
                  </div>
                </div>

                <div className="flex flex-col gap-2 sm:flex-row">
                  <Button
                    type="button"
                    variant="outline"
                    className="w-full"
                    onClick={() => {
                      handleCloseModal();
                      router.push('/profile');
                    }}
                  >
                    View Payment History
                  </Button>
                  <Button
                    type="button"
                    className="w-full"
                    onClick={() => {
                      handleCloseModal();
                      router.push('/dashboard');
                    }}
                  >
                    Return to Dashboard
                  </Button>
                </div>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
