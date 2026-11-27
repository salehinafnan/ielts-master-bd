'use client';

import React, { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { PLAN_CATALOG, type PricingPlanConfig } from '@/lib/types';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardFooter, CardHeader } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { appToast } from '@/components/ui/toast';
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

export default function PricingPage() {
  const router = useRouter();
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

    const cleanTrx = trxId.trim();
    if (!cleanTrx) {
      setErrorMsg('Please enter your transaction ID (TrxID).');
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

  return (
    <div className="mx-auto max-w-7xl space-y-10 pb-12">
      {/* Header & Exam-Fee Value Reframing */}
      <div className="space-y-3 border-b border-border pb-8 text-center">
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

      {/* Pricing Grid */}
      <div className="grid grid-cols-1 gap-5 md:grid-cols-2 lg:grid-cols-4 items-stretch">
        {PLANS.map((plan) => (
          <Card
            key={plan.id}
            className={`relative flex flex-col justify-between transition-colors ${
              plan.popular
                ? 'border-2 border-foreground shadow-sm lg:-translate-y-1'
                : 'hover:border-foreground/30'
            }`}
          >
            <CardHeader className="space-y-3.5 pb-4">
              <div className="flex items-center justify-between gap-2 min-h-[24px]">
                <h2 className="text-base font-semibold tracking-tight text-foreground">
                  {plan.name}
                </h2>
                {plan.popular && plan.badge ? (
                  <Badge variant="default" className="text-[10px] font-mono uppercase tracking-wider shrink-0">
                    {plan.badge}
                  </Badge>
                ) : plan.savingsBadge ? (
                  <Badge variant="success" className="text-[10px] font-mono uppercase tracking-wider shrink-0">
                    {plan.savingsBadge}
                  </Badge>
                ) : null}
              </div>

              <p className="text-xs text-muted-foreground leading-relaxed min-h-[38px]">
                {plan.tagline}
              </p>

              <div className="space-y-1 pt-1">
                <div className="flex flex-wrap items-baseline gap-2">
                  <span className="font-mono tabular-nums text-3xl font-semibold tracking-tight text-foreground">
                    ৳{formatBdt(plan.price)}
                  </span>
                  {plan.compareAtPrice && (
                    <span className="font-mono tabular-nums text-xs text-muted-foreground line-through">
                      ৳{formatBdt(plan.compareAtPrice)}
                    </span>
                  )}
                  <span className="text-xs font-medium text-muted-foreground">
                    / {plan.duration}
                  </span>
                </div>

                <div className="flex flex-wrap items-center gap-2 min-h-[20px]">
                  {plan.dailyRateLabel && (
                    <span className="font-mono tabular-nums text-[11px] text-muted-foreground">
                      {plan.dailyRateLabel}
                    </span>
                  )}
                  {plan.popular && plan.savingsBadge && (
                    <Badge variant="success" className="text-[10px] font-mono px-2 py-0">
                      {plan.savingsBadge}
                    </Badge>
                  )}
                </div>
              </div>

              {plan.valueHook && (
                <div className="rounded-lg border border-emerald-500/25 bg-emerald-500/10 px-3 py-2 text-[11px] font-medium text-emerald-700 dark:text-emerald-300">
                  {plan.valueHook}
                </div>
              )}
            </CardHeader>

            <CardContent className="flex-1 pt-0">
              <div className="border-t border-border pt-4 space-y-3">
                <div className="font-mono text-[10px] font-medium uppercase tracking-wider text-muted-foreground">
                  Included in plan
                </div>
                <ul className="space-y-2.5 text-xs text-muted-foreground">
                  {plan.features.map((feature, idx) => (
                    <li key={idx} className="flex items-start gap-2">
                      <Check className="mt-0.5 h-3.5 w-3.5 shrink-0 text-emerald-600 dark:text-emerald-400" />
                      <span className="leading-snug text-foreground/90">{feature}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </CardContent>

            <CardFooter>
              <Button
                type="button"
                variant={plan.popular ? 'default' : 'outline'}
                className="w-full gap-1.5"
                onClick={() => handleOpenModal(plan)}
              >
                <span>{plan.ctaLabel || 'Subscribe Now'}</span>
                {plan.popular && <ArrowRight className="h-3.5 w-3.5" />}
              </Button>
            </CardFooter>
          </Card>
        ))}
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
                className="absolute right-4 top-4 rounded-md p-1.5 text-muted-foreground hover:bg-accent hover:text-foreground transition-colors"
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
                      Complete Subscription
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
                        <Badge variant="success" className="text-[10px] font-mono px-1.5 py-0">
                          {selectedPlan.savingsBadge}
                        </Badge>
                      )}
                    </div>
                    <div className="text-[11px] text-muted-foreground mt-0.5">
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

                {/* Merchant Send Money Instructions + One-Click Copy */}
                <div className="rounded-lg border border-amber-500/30 bg-amber-500/5 p-3.5 text-xs space-y-2.5">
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
                      className="gap-1.5 shrink-0"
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

                  <ol className="list-inside list-decimal space-y-1 text-[11px] text-muted-foreground leading-relaxed">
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
              <div className="py-4 text-center space-y-5">
                <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full border border-emerald-500/30 bg-emerald-500/10 text-emerald-600 dark:text-emerald-400">
                  <CheckCircle2 className="h-6 w-6" />
                </div>
                <div className="space-y-1">
                  <h3 className="text-lg font-semibold text-foreground">
                    Payment Submitted
                  </h3>
                  <p className="mx-auto max-w-sm text-xs text-muted-foreground">
                    Our verification team is reviewing your TrxID. Pro access typically activates within 1 hour.
                  </p>
                </div>

                <div className="rounded-lg border border-border bg-surface p-4 text-left text-xs space-y-2">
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
            )}
          </div>
        </div>
      )}
    </div>
  );
}
