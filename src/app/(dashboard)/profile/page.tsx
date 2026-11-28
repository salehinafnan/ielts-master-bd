'use client';

import * as React from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import {
  AlertCircle,
  ArrowRight,
  Calendar,
  CheckCircle2,
  Clock,
  CreditCard,
  Loader2,
  Lock,
  Mail,
  ShieldCheck,
  Sparkles,
  User,
  XCircle,
} from 'lucide-react';
import {
  ConfirmPasswordFeedback,
  PasswordField,
  PasswordStrengthMeter,
} from '@/components/auth/PasswordStrengthPanel';
import { Badge, type BadgeProps } from '@/components/ui/badge';
import { Button, buttonVariants } from '@/components/ui/button';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import { appToast } from '@/components/ui/toast';
import {
  evaluateConfirmPassword,
  evaluatePasswordStrength,
  MAX_DISPLAY_NAME_LENGTH,
  validateDisplayName,
  validatePasswordUpdate,
} from '@/lib/password-strength';
import { broadcastProfileUpdated } from '@/lib/profile-events';
import { createClient } from '@/lib/supabase/client';
import {
  PLAN_CATALOG,
  type SubscriptionPlanId,
  type SubscriptionTier,
  type UserProfile,
} from '@/lib/types';
import { cn, getDailyAiLimit, getEffectiveSubscriptionTier } from '@/lib/utils';

interface PaymentHistoryItem {
  id: string;
  plan_requested: SubscriptionPlanId;
  amount_bdt: number;
  payment_method: 'bkash' | 'nagad';
  trx_id: string;
  status: 'pending' | 'approved' | 'rejected';
  created_at: string;
}

const TIER_BADGES: Record<
  SubscriptionTier,
  { label: string; title: string; variant: BadgeProps['variant'] }
> = {
  free: { label: 'Free Tier', title: 'Free Explorer', variant: 'secondary' },
  crash_7d: { label: 'Crash 7-Day', title: '7-Day Exam Sprint', variant: 'warning' },
  pro_1m: { label: 'Pro 1 Month', title: '1-Month Pro', variant: 'info' },
  pro_3m: { label: 'Pro 3 Months', title: '3-Month Master Pack', variant: 'info' },
  pro_1y: { label: 'Pro 1 Year', title: '1-Year Complete Access', variant: 'success' },
};

const PAYMENT_STATUS_BADGE: Record<
  PaymentHistoryItem['status'],
  { label: string; variant: BadgeProps['variant']; icon: React.ComponentType<{ className?: string }> }
> = {
  approved: { label: 'Approved', variant: 'success', icon: CheckCircle2 },
  pending: { label: 'Pending', variant: 'warning', icon: Clock },
  rejected: { label: 'Rejected', variant: 'destructive', icon: XCircle },
};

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

function getDaysRemaining(expiresAt: string | null | undefined): number | null {
  if (!expiresAt) return null;
  const expiresMs = new Date(expiresAt).getTime();
  if (Number.isNaN(expiresMs)) return null;
  const diffDays = Math.ceil((expiresMs - Date.now()) / (1000 * 60 * 60 * 24));
  return diffDays;
}

export default function ProfilePage() {
  const router = useRouter();
  const supabase = React.useMemo(() => createClient(), []);

  const [loading, setLoading] = React.useState(true);
  const [userId, setUserId] = React.useState<string | null>(null);
  const [userEmail, setUserEmail] = React.useState('');
  const [profile, setProfile] = React.useState<UserProfile | null>(null);
  const [profileRowExists, setProfileRowExists] = React.useState(true);
  const [createdAt, setCreatedAt] = React.useState<string | null>(null);

  const [hasEmailPassword, setHasEmailPassword] = React.useState(true);
  const [hasGoogleLinked, setHasGoogleLinked] = React.useState(false);

  const [fullName, setFullName] = React.useState('');
  const [savedFullName, setSavedFullName] = React.useState('');
  const [nameError, setNameError] = React.useState<string | null>(null);
  const [savingName, setSavingName] = React.useState(false);

  const [currentPassword, setCurrentPassword] = React.useState('');
  const [newPassword, setNewPassword] = React.useState('');
  const [confirmPassword, setConfirmPassword] = React.useState('');
  const [confirmTouched, setConfirmTouched] = React.useState(false);
  const [passwordSubmitted, setPasswordSubmitted] = React.useState(false);
  const [capsLockOn, setCapsLockOn] = React.useState(false);
  const [passwordError, setPasswordError] = React.useState<string | null>(null);
  const [passwordErrorField, setPasswordErrorField] = React.useState<
    'currentPassword' | 'password' | 'confirmPassword' | null
  >(null);
  const [passwordSuccessMsg, setPasswordSuccessMsg] = React.useState<string | null>(null);
  const [savingPassword, setSavingPassword] = React.useState(false);

  const [payments, setPayments] = React.useState<PaymentHistoryItem[]>([]);

  const fullNameRef = React.useRef<HTMLInputElement>(null);
  const currentPasswordRef = React.useRef<HTMLInputElement>(null);
  const newPasswordRef = React.useRef<HTMLInputElement>(null);
  const confirmPasswordRef = React.useRef<HTMLInputElement>(null);

  React.useEffect(() => {
    let active = true;

    async function loadProfile() {
      try {
        setLoading(true);
        const {
          data: { user },
        } = await supabase.auth.getUser();

        if (!user) {
          router.push('/login?redirectTo=/profile');
          return;
        }

        if (!active) return;

        setUserId(user.id);
        setUserEmail(user.email || '');
        setCreatedAt(user.created_at || null);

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

        setHasGoogleLinked(googleConnected);
        setHasEmailPassword(emailConnected);

        const [{ data: profileData }, { data: paymentRows }] = await Promise.all([
          supabase.from('profiles').select('*').eq('id', user.id).maybeSingle(),
          supabase
            .from('payment_requests')
            .select('id, plan_requested, amount_bdt, payment_method, trx_id, status, created_at')
            .eq('user_id', user.id)
            .order('created_at', { ascending: false })
            .limit(5),
        ]);

        if (!active) return;

        const typedProfile = (profileData as UserProfile | null) || null;
        setProfile(typedProfile);
        setProfileRowExists(Boolean(typedProfile));

        const resolvedName =
          typedProfile?.full_name?.trim() ||
          (typeof user.user_metadata?.full_name === 'string'
            ? user.user_metadata.full_name.trim()
            : '') ||
          (typeof user.user_metadata?.name === 'string' ? user.user_metadata.name.trim() : '') ||
          user.email?.split('@')[0] ||
          'Student';

        setFullName(resolvedName);
        setSavedFullName(resolvedName);

        if (Array.isArray(paymentRows)) {
          setPayments(paymentRows as PaymentHistoryItem[]);
        }
      } finally {
        if (active) setLoading(false);
      }
    }

    loadProfile();

    return () => {
      active = false;
    };
  }, [supabase, router]);

  const strength = React.useMemo(
    () =>
      evaluatePasswordStrength(newPassword, {
        fullName: savedFullName || fullName,
        email: userEmail,
      }),
    [newPassword, savedFullName, fullName, userEmail]
  );

  const confirmState = React.useMemo(
    () =>
      evaluateConfirmPassword(
        newPassword,
        confirmPassword,
        confirmTouched || passwordSubmitted
      ),
    [newPassword, confirmPassword, confirmTouched, passwordSubmitted]
  );

  const handleSaveName = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!userId || savingName) return;

    setNameError(null);
    const validation = validateDisplayName(fullName);
    if (!validation.valid) {
      setNameError(validation.error);
      fullNameRef.current?.focus();
      return;
    }

    if (validation.trimmedName === savedFullName.trim()) {
      return;
    }

    setSavingName(true);

    try {
      const dbOperation = profileRowExists
        ? supabase
            .from('profiles')
            .update({ full_name: validation.trimmedName })
            .eq('id', userId)
        : supabase.from('profiles').upsert(
            {
              id: userId,
              email: userEmail,
              full_name: validation.trimmedName,
            },
            { onConflict: 'id' }
          );

      const { error: dbError } = await dbOperation;
      if (dbError) {
        throw new Error(dbError.message);
      }

      const { error: authError } = await supabase.auth.updateUser({
        data: { full_name: validation.trimmedName },
      });

      if (authError) {
        console.warn('Could not sync auth display name metadata:', authError.message);
      }

      setProfileRowExists(true);
      setProfile((prev) =>
        prev
          ? { ...prev, full_name: validation.trimmedName }
          : {
              id: userId,
              full_name: validation.trimmedName,
              email: userEmail,
              role: 'student',
              subscription_tier: 'free',
              subscription_expires_at: null,
              target_university_id: null,
              target_overall_band: 7.0,
              free_ai_credits_used: 0,
              created_at: createdAt || new Date().toISOString(),
            }
      );
      setFullName(validation.trimmedName);
      setSavedFullName(validation.trimmedName);
      broadcastProfileUpdated({ full_name: validation.trimmedName });
      router.refresh();
      appToast.success('Display name updated', 'Your profile now shows your updated name.');
    } catch (err: unknown) {
      const message =
        err instanceof Error ? err.message : 'Unable to update your display name right now.';
      setNameError(message);
      appToast.error('Update failed', message);
    } finally {
      setSavingName(false);
    }
  };

  const focusPasswordField = (
    field: 'currentPassword' | 'password' | 'confirmPassword' | null
  ) => {
    if (field === 'currentPassword') currentPasswordRef.current?.focus();
    else if (field === 'password') newPasswordRef.current?.focus();
    else if (field === 'confirmPassword') confirmPasswordRef.current?.focus();
  };

  const handleUpdatePassword = async (e: React.FormEvent) => {
    e.preventDefault();
    if (savingPassword) return;

    setPasswordSubmitted(true);
    setPasswordError(null);
    setPasswordErrorField(null);
    setPasswordSuccessMsg(null);

    const validation = validatePasswordUpdate({
      currentPassword,
      password: newPassword,
      confirmPassword,
      requireCurrentPassword: hasEmailPassword,
      context: {
        fullName: savedFullName || fullName,
        email: userEmail,
      },
    });

    if (!validation.valid) {
      setPasswordError(validation.error);
      setPasswordErrorField(validation.field);
      focusPasswordField(validation.field);
      return;
    }

    setSavingPassword(true);

    try {
      if (hasEmailPassword) {
        if (!userEmail) {
          throw new Error('Could not verify your current email session. Please sign in again.');
        }

        const { error: reauthError } = await supabase.auth.signInWithPassword({
          email: userEmail,
          password: currentPassword,
        });

        if (reauthError) {
          setPasswordError('Current password is incorrect. Please check and try again.');
          setPasswordErrorField('currentPassword');
          focusPasswordField('currentPassword');
          setSavingPassword(false);
          return;
        }
      }

      const { error: updateError } = await supabase.auth.updateUser({
        password: newPassword,
      });

      if (updateError) {
        const lower = updateError.message.toLowerCase();
        if (lower.includes('different from the old password')) {
          setPasswordError('New password must be different from your current password.');
          setPasswordErrorField('password');
          focusPasswordField('password');
        } else {
          setPasswordError(updateError.message);
        }
        setSavingPassword(false);
        return;
      }

      const wasOAuthOnly = !hasEmailPassword;
      setHasEmailPassword(true);
      setCurrentPassword('');
      setNewPassword('');
      setConfirmPassword('');
      setConfirmTouched(false);
      setPasswordSubmitted(false);
      setPasswordError(null);
      setPasswordErrorField(null);

      const successText = wasOAuthOnly
        ? 'Password added to your account. You can now sign in with email & password or Google.'
        : 'Your account password has been updated securely.';

      setPasswordSuccessMsg(successText);
      appToast.success(wasOAuthOnly ? 'Password added' : 'Password updated', successText);
    } catch (err: unknown) {
      const message =
        err instanceof Error ? err.message : 'Unable to update your password right now.';
      setPasswordError(message);
      appToast.error('Password update failed', message);
    } finally {
      setSavingPassword(false);
    }
  };

  if (loading) {
    return (
      <div className="flex min-h-[60vh] items-center justify-center">
        <div className="flex items-center gap-2.5 text-sm text-muted-foreground">
          <Loader2 className="h-4 w-4 animate-spin" />
          <span>Loading profile settings…</span>
        </div>
      </div>
    );
  }

  const effectiveTier = getEffectiveSubscriptionTier(profile);
  const tierInfo = TIER_BADGES[effectiveTier];
  const activePlan =
    effectiveTier !== 'free' ? PLAN_CATALOG[effectiveTier as SubscriptionPlanId] : null;
  const dailyAiLimit = getDailyAiLimit(profile);
  const daysRemaining =
    effectiveTier !== 'free' ? getDaysRemaining(profile?.subscription_expires_at) : null;
  const wasExpiredPaid =
    effectiveTier === 'free' &&
    profile?.subscription_tier &&
    profile.subscription_tier !== 'free';

  const displayNameForAvatar = savedFullName.trim() || 'Student';
  const avatarInitial = displayNameForAvatar.charAt(0).toUpperCase() || 'S';
  const isNameDirty = fullName.trim() !== savedFullName.trim();
  const forgotPasswordHref = userEmail
    ? `/forgot-password?email=${encodeURIComponent(userEmail)}`
    : '/forgot-password';

  return (
    <div className="space-y-6 pb-12">
      {/* Header */}
      <div className="flex flex-col gap-3 border-b border-border pb-6 sm:flex-row sm:items-end sm:justify-between">
        <div className="space-y-1">
          <p className="font-mono text-[11px] uppercase tracking-wider text-muted-foreground">
            Account &amp; Security
          </p>
          <h1 className="text-2xl sm:text-3xl font-semibold tracking-tight text-foreground">
            Profile Settings
          </h1>
          <p className="text-sm text-muted-foreground">
            Manage your display name, password security, and IELTS Master BD membership.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <Badge variant={tierInfo.variant}>{tierInfo.label}</Badge>
          {profile?.role === 'admin' && <Badge variant="outline">Admin</Badge>}
        </div>
      </div>

      {/* Main Responsive Grid */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        {/* Left Column: Account Details & Password */}
        <div className="space-y-6 lg:col-span-7">
          {/* Identity & Display Name */}
          <Card>
            <CardHeader className="border-b border-border">
              <div className="flex flex-wrap items-center justify-between gap-4">
                <div className="flex items-center gap-3.5 min-w-0">
                  <div
                    aria-hidden="true"
                    className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full border border-border bg-muted text-base font-semibold text-foreground"
                  >
                    {avatarInitial}
                  </div>
                  <div className="min-w-0">
                    <CardTitle className="truncate">{displayNameForAvatar}</CardTitle>
                    <CardDescription className="truncate font-mono text-xs mt-0.5">
                      {userEmail}
                    </CardDescription>
                  </div>
                </div>

                <div className="flex flex-wrap items-center gap-1.5">
                  {hasGoogleLinked && (
                    <Badge variant="outline" className="text-[10px] font-mono">
                      Google Linked
                    </Badge>
                  )}
                  {hasEmailPassword && (
                    <Badge variant="outline" className="text-[10px] font-mono">
                      Email &amp; Password
                    </Badge>
                  )}
                </div>
              </div>
            </CardHeader>

            <CardContent className="p-6">
              <form onSubmit={handleSaveName} noValidate className="space-y-5">
                {nameError && (
                  <div
                    role="alert"
                    className="flex items-start gap-2 rounded-lg border border-rose-500/30 bg-rose-500/10 px-3.5 py-2.5 text-xs text-rose-600 dark:text-rose-400"
                  >
                    <AlertCircle className="mt-0.5 size-3.5 shrink-0" />
                    <span>{nameError}</span>
                  </div>
                )}

                <div className="space-y-1.5">
                  <div className="flex items-center justify-between gap-2">
                    <label
                      htmlFor="profile-full-name"
                      className="flex items-center gap-1.5 text-xs font-medium text-foreground"
                    >
                      <User className="size-3.5 text-muted-foreground" />
                      <span>Full name</span>
                    </label>
                    <span className="font-mono text-[10px] text-muted-foreground">
                      {fullName.trim().length}/{MAX_DISPLAY_NAME_LENGTH}
                    </span>
                  </div>
                  <input
                    ref={fullNameRef}
                    id="profile-full-name"
                    type="text"
                    required
                    maxLength={MAX_DISPLAY_NAME_LENGTH}
                    autoComplete="name"
                    aria-invalid={Boolean(nameError)}
                    value={fullName}
                    onChange={(e) => {
                      setFullName(e.target.value);
                      if (nameError) setNameError(null);
                    }}
                    placeholder="John Doe"
                    className={cn(
                      'h-10 w-full rounded-lg border bg-background px-3 text-sm text-foreground placeholder:text-muted-foreground transition-colors focus:outline-none focus:ring-2',
                      nameError
                        ? 'border-rose-500/70 focus:border-rose-500 focus:ring-rose-500/20'
                        : 'border-input focus:border-foreground focus:ring-ring/20'
                    )}
                  />
                  <p className="text-[11px] text-muted-foreground">
                    Shown on your dashboard greeting, workspace sidebar, and mock scorecards.
                  </p>
                </div>

                {/* Read-only Email Address */}
                <div className="space-y-1.5">
                  <div className="flex items-center justify-between gap-2">
                    <label
                      htmlFor="profile-email-readonly"
                      className="flex items-center gap-1.5 text-xs font-medium text-foreground"
                    >
                      <Mail className="size-3.5 text-muted-foreground" />
                      <span>Email address</span>
                    </label>
                    <span className="inline-flex items-center gap-1 rounded-full border border-border bg-muted/60 px-2 py-0.5 font-mono text-[10px] text-muted-foreground">
                      <Lock className="size-2.5" />
                      Read-only
                    </span>
                  </div>
                  <input
                    id="profile-email-readonly"
                    type="email"
                    readOnly
                    aria-readonly="true"
                    value={userEmail}
                    className="h-10 w-full cursor-not-allowed rounded-lg border border-border bg-muted/40 px-3 font-mono text-xs text-muted-foreground focus:outline-none"
                  />
                  <p className="text-[11px] text-muted-foreground">
                    Email cannot be modified directly so your mock attempts and subscription remain linked safely.
                  </p>
                </div>

                <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
                  <div className="flex items-center gap-2 text-xs text-muted-foreground">
                    <Calendar className="size-3.5 shrink-0" />
                    <span>Member since {formatDisplayDate(profile?.created_at || createdAt)}</span>
                  </div>

                  <Button
                    type="submit"
                    variant="default"
                    loading={savingName}
                    disabled={savingName || !isNameDirty}
                  >
                    Save Name
                  </Button>
                </div>
              </form>
            </CardContent>
          </Card>

          {/* Password & Security */}
          <Card>
            <CardHeader className="border-b border-border">
              <div className="flex items-center justify-between gap-3">
                <div>
                  <CardTitle className="flex items-center gap-2">
                    <ShieldCheck className="size-4 text-muted-foreground" />
                    <span>{hasEmailPassword ? 'Change Password' : 'Set Account Password'}</span>
                  </CardTitle>
                  <CardDescription className="mt-1">
                    {hasEmailPassword
                      ? 'Confirm your current password first, then choose a strong new password.'
                      : 'Your account uses Google sign-in. Optionally add a password as a backup sign-in method.'}
                  </CardDescription>
                </div>
              </div>
            </CardHeader>

            <CardContent className="p-6">
              {passwordError && (
                <div
                  role="alert"
                  aria-live="assertive"
                  className="mb-4 flex items-start gap-2 rounded-lg border border-rose-500/30 bg-rose-500/10 px-3.5 py-2.5 text-xs text-rose-600 dark:text-rose-400"
                >
                  <AlertCircle className="mt-0.5 size-3.5 shrink-0" />
                  <span>{passwordError}</span>
                </div>
              )}

              {passwordSuccessMsg && (
                <div
                  role="status"
                  aria-live="polite"
                  className="mb-4 flex items-start gap-2 rounded-lg border border-emerald-500/30 bg-emerald-500/10 px-3.5 py-2.5 text-xs text-emerald-700 dark:text-emerald-400"
                >
                  <CheckCircle2 className="mt-0.5 size-3.5 shrink-0" />
                  <span>{passwordSuccessMsg}</span>
                </div>
              )}

              <form onSubmit={handleUpdatePassword} noValidate className="space-y-4">
                {hasEmailPassword ? (
                  <PasswordField
                    id="profile-current-password"
                    label="Current password"
                    value={currentPassword}
                    onChange={(val) => {
                      setCurrentPassword(val);
                      if (passwordErrorField === 'currentPassword') {
                        setPasswordError(null);
                        setPasswordErrorField(null);
                      }
                      if (passwordSuccessMsg) setPasswordSuccessMsg(null);
                    }}
                    placeholder="Enter your current password"
                    autoComplete="current-password"
                    inputRef={currentPasswordRef}
                    invalid={passwordErrorField === 'currentPassword'}
                    capsLockOn={capsLockOn}
                    onCapsLockChange={setCapsLockOn}
                    headerRight={
                      <Link
                        href={forgotPasswordHref}
                        className="text-[11px] font-medium text-muted-foreground underline-offset-4 transition-colors hover:text-foreground hover:underline"
                      >
                        Forgot current password?
                      </Link>
                    }
                  />
                ) : (
                  <div className="rounded-lg border border-border bg-surface/60 px-3.5 py-2.5 text-xs text-muted-foreground">
                    Because you signed in with Google, you do not have a current password yet. Setting one below lets you sign in with either Google or email + password.
                  </div>
                )}

                <div className="space-y-2">
                  <PasswordField
                    id="profile-new-password"
                    label="New password"
                    value={newPassword}
                    onChange={(val) => {
                      setNewPassword(val);
                      if (passwordErrorField === 'password') {
                        setPasswordError(null);
                        setPasswordErrorField(null);
                      }
                      if (passwordSuccessMsg) setPasswordSuccessMsg(null);
                    }}
                    placeholder="Create a strong new password"
                    autoComplete="new-password"
                    minLength={8}
                    inputRef={newPasswordRef}
                    invalid={passwordErrorField === 'password'}
                    ariaDescribedBy="profile-password-strength-feedback"
                    capsLockOn={capsLockOn}
                    onCapsLockChange={setCapsLockOn}
                  />

                  <PasswordStrengthMeter
                    id="profile-password-strength-feedback"
                    password={newPassword}
                    strength={strength}
                    strongReadyMessage="Strong password — ready to save."
                  />
                </div>

                <div className="space-y-1.5">
                  <PasswordField
                    id="profile-confirm-password"
                    label="Confirm new password"
                    value={confirmPassword}
                    onChange={(val) => {
                      setConfirmPassword(val);
                      if (passwordErrorField === 'confirmPassword') {
                        setPasswordError(null);
                        setPasswordErrorField(null);
                      }
                      if (passwordSuccessMsg) setPasswordSuccessMsg(null);
                    }}
                    onBlur={() => setConfirmTouched(true)}
                    placeholder="Re-enter your new password"
                    autoComplete="new-password"
                    minLength={8}
                    inputRef={confirmPasswordRef}
                    invalid={
                      confirmState === 'mismatch' || passwordErrorField === 'confirmPassword'
                    }
                    valid={confirmState === 'matched'}
                    ariaDescribedBy="profile-confirm-password-feedback"
                    capsLockOn={capsLockOn}
                    onCapsLockChange={setCapsLockOn}
                  />

                  <ConfirmPasswordFeedback
                    id="profile-confirm-password-feedback"
                    confirmState={confirmState}
                    showRequiredEmpty={passwordSubmitted && confirmPassword.length === 0}
                  />
                </div>

                <div className="flex justify-end pt-1">
                  <Button type="submit" variant="default" loading={savingPassword}>
                    {hasEmailPassword ? 'Update Password' : 'Set Password'}
                  </Button>
                </div>
              </form>
            </CardContent>
          </Card>
        </div>

        {/* Right Column: Membership & Billing Summary */}
        <div className="space-y-6 lg:col-span-5">
          <Card>
            <CardHeader className="border-b border-border">
              <div className="flex items-start justify-between gap-3">
                <div>
                  <CardTitle className="flex items-center gap-2">
                    <CreditCard className="size-4 text-muted-foreground" />
                    <span>Membership &amp; Plan</span>
                  </CardTitle>
                  <CardDescription className="mt-1">
                    Current access tier, daily AI grading quota, and validity.
                  </CardDescription>
                </div>
                <Badge variant={tierInfo.variant}>{tierInfo.label}</Badge>
              </div>
            </CardHeader>

            <CardContent className="p-6 space-y-5">
              <div className="rounded-lg border border-border bg-surface/60 p-4 space-y-1">
                <div className="flex items-center justify-between gap-2">
                  <span className="font-mono text-[10px] uppercase tracking-wider text-muted-foreground">
                    Active Plan
                  </span>
                  <span
                    className={cn(
                      'inline-flex items-center gap-1.5 text-[11px] font-medium',
                      effectiveTier !== 'free'
                        ? 'text-emerald-600 dark:text-emerald-400'
                        : 'text-muted-foreground'
                    )}
                  >
                    <span
                      className={cn(
                        'size-1.5 rounded-full',
                        effectiveTier !== 'free' ? 'bg-emerald-500' : 'bg-muted-foreground/60'
                      )}
                    />
                    {effectiveTier !== 'free'
                      ? 'Active Access'
                      : wasExpiredPaid
                        ? 'Plan Expired'
                        : 'Standard Access'}
                  </span>
                </div>
                <p className="text-base font-semibold tracking-tight text-foreground">
                  {activePlan ? activePlan.name : tierInfo.title}
                </p>
                <p className="text-xs text-muted-foreground">
                  {activePlan
                    ? activePlan.tagline
                    : 'Includes free sample mocks and 1 complimentary AI Writing or Speaking evaluation.'}
                </p>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div className="rounded-lg border border-border bg-background p-3">
                  <p className="font-mono text-[10px] uppercase tracking-wider text-muted-foreground">
                    Daily AI Quota
                  </p>
                  <p className="mt-1 font-mono text-lg font-semibold text-foreground">
                    {effectiveTier !== 'free' ? `${dailyAiLimit} / day` : '1 lifetime'}
                  </p>
                  <p className="mt-0.5 text-[11px] text-muted-foreground">
                    {effectiveTier !== 'free'
                      ? 'Writing & Speaking AI'
                      : `${Math.max(0, 1 - (profile?.free_ai_credits_used ?? 0))} remaining free`}
                  </p>
                </div>

                <div className="rounded-lg border border-border bg-background p-3">
                  <p className="font-mono text-[10px] uppercase tracking-wider text-muted-foreground">
                    {effectiveTier !== 'free' ? 'Valid Until' : 'Target Band'}
                  </p>
                  <p className="mt-1 font-mono text-lg font-semibold text-foreground">
                    {effectiveTier !== 'free'
                      ? daysRemaining !== null && daysRemaining > 0
                        ? `${daysRemaining}d left`
                        : 'Active'
                      : `Band ${(profile?.target_overall_band ?? 7.0).toFixed(1)}`}
                  </p>
                  <p className="mt-0.5 text-[11px] text-muted-foreground">
                    {effectiveTier !== 'free'
                      ? formatDisplayDate(profile?.subscription_expires_at)
                      : 'Edit goal on Overview'}
                  </p>
                </div>
              </div>

              <div className="flex flex-col gap-2">
                <Link
                  href="/pricing"
                  className={cn(
                    buttonVariants({
                      variant: effectiveTier === 'free' ? 'default' : 'outline',
                      size: 'default',
                    }),
                    'h-10 w-full justify-between'
                  )}
                >
                  <span className="inline-flex items-center gap-2">
                    <Sparkles className="size-4" />
                    {effectiveTier === 'free' ? 'Upgrade to Pro' : 'Extend or Switch Plan'}
                  </span>
                  <ArrowRight className="size-4" />
                </Link>

                {effectiveTier === 'free' && (
                  <p className="text-center text-[11px] text-muted-foreground">
                    Pay once via bKash or Nagad · Zero recurring charges
                  </p>
                )}
              </div>

              {/* Recent Manual Payment Requests */}
              <div className="border-t border-border pt-4 space-y-3">
                <div className="flex items-center justify-between">
                  <h3 className="font-mono text-[10px] uppercase tracking-wider text-muted-foreground">
                    Recent Payment Requests
                  </h3>
                  <span className="font-mono text-[10px] text-muted-foreground">
                    bKash / Nagad
                  </span>
                </div>

                {payments.length === 0 ? (
                  <p className="rounded-lg border border-dashed border-border px-3 py-3 text-center text-xs text-muted-foreground">
                    No payment requests submitted yet.
                  </p>
                ) : (
                  <ul className="space-y-2">
                    {payments.map((payment) => {
                      const statusMeta = PAYMENT_STATUS_BADGE[payment.status];
                      const StatusIcon = statusMeta.icon;
                      const planLabel =
                        PLAN_CATALOG[payment.plan_requested]?.name || payment.plan_requested;

                      return (
                        <li
                          key={payment.id}
                          className="flex items-center justify-between gap-3 rounded-lg border border-border bg-background px-3 py-2.5"
                        >
                          <div className="min-w-0">
                            <p className="truncate text-xs font-medium text-foreground">
                              {planLabel}
                            </p>
                            <p className="truncate font-mono text-[10px] text-muted-foreground mt-0.5">
                              {payment.payment_method.toUpperCase()} · ৳
                              {payment.amount_bdt.toLocaleString('en-US')} · Trx {payment.trx_id}
                            </p>
                          </div>

                          <div className="flex shrink-0 flex-col items-end gap-1">
                            <Badge variant={statusMeta.variant} className="text-[10px] px-2 py-0">
                              <StatusIcon className="size-2.5" />
                              {statusMeta.label}
                            </Badge>
                            <span className="font-mono text-[10px] text-muted-foreground">
                              {formatDisplayDate(payment.created_at)}
                            </span>
                          </div>
                        </li>
                      );
                    })}
                  </ul>
                )}
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
