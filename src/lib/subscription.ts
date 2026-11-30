import {
  PLAN_CATALOG,
  type SubscriptionPlanId,
  type SubscriptionTier,
} from './types';

export const MS_PER_DAY = 24 * 60 * 60 * 1000;

export const PLAN_RANK: Record<SubscriptionTier, number> = {
  free: 0,
  crash_7d: 1,
  pro_1m: 2,
  pro_3m: 3,
  pro_1y: 4,
};

/**
 * Number of remaining days before an active plan's expiry when a user is
 * allowed to renew/extend the exact same plan early. Outside this window,
 * re-purchasing the same plan is blocked so users don't double-pay by mistake.
 */
export const RENEWAL_WINDOW_DAYS: Record<SubscriptionPlanId, number> = {
  crash_7d: 2,
  pro_1m: 7,
  pro_3m: 14,
  pro_1y: 30,
};

export const PLAN_SHORT_LABEL: Record<SubscriptionPlanId, string> = {
  crash_7d: '7-Day Sprint',
  pro_1m: '1-Month Pro',
  pro_3m: '3-Month Pack',
  pro_1y: '1-Year Access',
};

export interface SubscriptionProfileSnapshot {
  subscription_tier?: string | null;
  subscription_expires_at?: string | null;
}

export interface PendingPaymentSnapshot {
  id: string;
  plan_requested: SubscriptionPlanId;
  amount_bdt: number;
  payment_method: 'bkash' | 'nagad';
  trx_id: string;
  created_at: string;
}

export type PlanAvailabilityReason =
  | 'subscribe'
  | 'renew_expired'
  | 'extend_current'
  | 'upgrade'
  | 'pending_same_plan'
  | 'pending_other_plan'
  | 'lower_tier_blocked'
  | 'same_plan_plenty_remaining';

export interface PlanPurchaseEvaluation {
  allowed: boolean;
  reason: PlanAvailabilityReason;
  ctaLabel: string;
  shortNote: string | null;
  blockReason: string | null;
  isCurrentActivePlan: boolean;
  daysRemaining: number | null;
  renewalWindowDays: number;
  projectedExpiryIso: string | null;
  currentActiveTier: SubscriptionTier;
}

export function isValidSubscriptionPlanId(value: unknown): value is SubscriptionPlanId {
  return (
    value === 'crash_7d' ||
    value === 'pro_1m' ||
    value === 'pro_3m' ||
    value === 'pro_1y'
  );
}

export function isSubscriptionCurrentlyActive(
  profile?: SubscriptionProfileSnapshot | null,
  nowMs = Date.now()
): boolean {
  if (!profile || !profile.subscription_tier || profile.subscription_tier === 'free') {
    return false;
  }
  if (!profile.subscription_expires_at) {
    return false;
  }
  const expiresMs = new Date(profile.subscription_expires_at).getTime();
  return !Number.isNaN(expiresMs) && expiresMs > nowMs;
}

export function getEffectiveTierAt(
  profile?: SubscriptionProfileSnapshot | null,
  nowMs = Date.now()
): SubscriptionTier {
  if (!isSubscriptionCurrentlyActive(profile, nowMs)) {
    return 'free';
  }
  const tier = profile?.subscription_tier;
  return isValidSubscriptionPlanId(tier) ? tier : 'free';
}

export function getRemainingSubscriptionDays(
  expiresAt: string | null | undefined,
  nowMs = Date.now()
): number | null {
  if (!expiresAt) return null;
  const expiresMs = new Date(expiresAt).getTime();
  if (Number.isNaN(expiresMs)) return null;
  return Math.ceil((expiresMs - nowMs) / MS_PER_DAY);
}

export function computeExtendedExpiryIso(
  currentExpiresAt: string | null | undefined,
  addDays: number,
  nowMs = Date.now()
): string {
  const currentMs = currentExpiresAt ? new Date(currentExpiresAt).getTime() : 0;
  const baseTimeMs = !Number.isNaN(currentMs) && currentMs > nowMs ? currentMs : nowMs;
  return new Date(baseTimeMs + addDays * MS_PER_DAY).toISOString();
}

/**
 * Ensures admin approval of a lower-tier payment never accidentally
 * downgrades an active higher-tier user's daily AI quota.
 */
export function resolvePostApprovalTier(
  profile: SubscriptionProfileSnapshot | null | undefined,
  purchasedPlanId: SubscriptionPlanId,
  nowMs = Date.now()
): SubscriptionPlanId {
  const currentEffective = getEffectiveTierAt(profile, nowMs);
  if (
    currentEffective !== 'free' &&
    PLAN_RANK[currentEffective] > PLAN_RANK[purchasedPlanId]
  ) {
    return currentEffective;
  }
  return purchasedPlanId;
}

export function evaluatePlanPurchaseAvailability({
  profile,
  targetPlanId,
  pendingPayment = null,
  nowMs = Date.now(),
}: {
  profile?: SubscriptionProfileSnapshot | null;
  targetPlanId: SubscriptionPlanId;
  pendingPayment?: PendingPaymentSnapshot | null;
  nowMs?: number;
}): PlanPurchaseEvaluation {
  const targetPlan = PLAN_CATALOG[targetPlanId];
  const currentActiveTier = getEffectiveTierAt(profile, nowMs);
  const rawTier = (profile?.subscription_tier as SubscriptionTier | undefined) || 'free';
  const daysRemaining =
    currentActiveTier !== 'free'
      ? Math.max(1, getRemainingSubscriptionDays(profile?.subscription_expires_at, nowMs) ?? 1)
      : null;
  const renewalWindowDays = RENEWAL_WINDOW_DAYS[targetPlanId];
  const isCurrentActivePlan = currentActiveTier !== 'free' && currentActiveTier === targetPlanId;

  // 1. Pause all new submissions while any payment request is awaiting admin review.
  if (pendingPayment) {
    const pendingPlanName =
      PLAN_CATALOG[pendingPayment.plan_requested]?.name || pendingPayment.plan_requested;
    const isSamePendingPlan = pendingPayment.plan_requested === targetPlanId;

    return {
      allowed: false,
      reason: isSamePendingPlan ? 'pending_same_plan' : 'pending_other_plan',
      ctaLabel: isSamePendingPlan ? 'Pending Verification' : 'Submissions Paused',
      shortNote: isSamePendingPlan
        ? `TrxID ${pendingPayment.trx_id} under review`
        : `Reviewing ${PLAN_SHORT_LABEL[pendingPayment.plan_requested] || pendingPlanName}`,
      blockReason: `You already have a pending payment for ${pendingPlanName} (TrxID: ${pendingPayment.trx_id}). New submissions are paused until it is reviewed.`,
      isCurrentActivePlan,
      daysRemaining,
      renewalWindowDays,
      projectedExpiryIso: null,
      currentActiveTier,
    };
  }

  // 2. Active paid subscription checks (block lower tiers, gate same-tier early repurchase, allow upgrades).
  if (currentActiveTier !== 'free' && daysRemaining !== null) {
    const currentPlan = PLAN_CATALOG[currentActiveTier as SubscriptionPlanId];
    const currentRank = PLAN_RANK[currentActiveTier];
    const targetRank = PLAN_RANK[targetPlanId];

    if (targetRank < currentRank) {
      return {
        allowed: false,
        reason: 'lower_tier_blocked',
        ctaLabel: 'Included in Your Plan',
        shortNote: `Covered by ${PLAN_SHORT_LABEL[currentActiveTier as SubscriptionPlanId]} (${currentPlan.dailyAiLimit} AI/day)`,
        blockReason: `Your active ${currentPlan.name} (${currentPlan.dailyAiLimit} AI gradings/day) already exceeds ${targetPlan.name} (${targetPlan.dailyAiLimit} AI gradings/day).`,
        isCurrentActivePlan: false,
        daysRemaining,
        renewalWindowDays,
        projectedExpiryIso: null,
        currentActiveTier,
      };
    }

    if (targetRank === currentRank) {
      if (daysRemaining > renewalWindowDays) {
        return {
          allowed: false,
          reason: 'same_plan_plenty_remaining',
          ctaLabel: `Active · ${daysRemaining}d Left`,
          shortNote: `Renewal opens in final ${renewalWindowDays} days`,
          blockReason: `Your ${currentPlan.name} still has ${daysRemaining} days left. Early renewal opens within the final ${renewalWindowDays} days before expiry.`,
          isCurrentActivePlan: true,
          daysRemaining,
          renewalWindowDays,
          projectedExpiryIso: null,
          currentActiveTier,
        };
      }

      return {
        allowed: true,
        reason: 'extend_current',
        ctaLabel: `Extend +${targetPlan.durationDays} Days`,
        shortNote: `Adds +${targetPlan.durationDays}d to current expiry`,
        blockReason: null,
        isCurrentActivePlan: true,
        daysRemaining,
        renewalWindowDays,
        projectedExpiryIso: computeExtendedExpiryIso(
          profile?.subscription_expires_at,
          targetPlan.durationDays,
          nowMs
        ),
        currentActiveTier,
      };
    }

    // targetRank > currentRank -> Upgrade
    return {
      allowed: true,
      reason: 'upgrade',
      ctaLabel: `Upgrade to ${PLAN_SHORT_LABEL[targetPlanId]}`,
      shortNote: `Stacks +${targetPlan.durationDays}d · ${targetPlan.dailyAiLimit} AI/day`,
      blockReason: null,
      isCurrentActivePlan: false,
      daysRemaining,
      renewalWindowDays,
      projectedExpiryIso: computeExtendedExpiryIso(
        profile?.subscription_expires_at,
        targetPlan.durationDays,
        nowMs
      ),
      currentActiveTier,
    };
  }

  // 3. Free tier or expired paid tier -> allowed cleanly.
  if (rawTier === targetPlanId) {
    return {
      allowed: true,
      reason: 'renew_expired',
      ctaLabel: `Renew ${PLAN_SHORT_LABEL[targetPlanId]}`,
      shortNote: null,
      blockReason: null,
      isCurrentActivePlan: false,
      daysRemaining: null,
      renewalWindowDays,
      projectedExpiryIso: computeExtendedExpiryIso(null, targetPlan.durationDays, nowMs),
      currentActiveTier: 'free',
    };
  }

  return {
    allowed: true,
    reason: 'subscribe',
    ctaLabel: targetPlan.ctaLabel || 'Subscribe Now',
    shortNote: null,
    blockReason: null,
    isCurrentActivePlan: false,
    daysRemaining: null,
    renewalWindowDays,
    projectedExpiryIso: computeExtendedExpiryIso(null, targetPlan.durationDays, nowMs),
    currentActiveTier: 'free',
  };
}
