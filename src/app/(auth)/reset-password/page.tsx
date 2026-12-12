'use client';

import * as React from 'react';
import Link from 'next/link';
import { useSearchParams } from 'next/navigation';
import type { EmailOtpType } from '@supabase/supabase-js';
import { AlertCircle, ArrowLeft, KeyRound, Loader2 } from 'lucide-react';
import {
  ConfirmPasswordFeedback,
  PasswordField,
  PasswordStrengthMeter,
} from '@/components/auth/PasswordStrengthPanel';
import { BrandLogo } from '@/components/brand/BrandLogo';
import { ThemeToggle } from '@/components/theme/ThemeToggle';
import { Button, buttonVariants } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { SuccessCheck } from '@/components/motion/SuccessCheck';
import { useShakingError } from '@/components/motion/useShakeOnError';
import {
  evaluateConfirmPassword,
  evaluatePasswordStrength,
  validatePasswordUpdate,
} from '@/lib/password-strength';
import { createClient } from '@/lib/supabase/client';
import { cn } from 'cn';

type RecoveryStatus = 'verifying' | 'ready' | 'invalid' | 'success';

function ResetPasswordContent() {
  const searchParams = useSearchParams();
  const supabase = React.useMemo(() => createClient(), []);

  const codeParam = searchParams.get('code');
  const tokenHashParam = searchParams.get('token_hash');
  const typeParam = searchParams.get('type') as EmailOtpType | null;
  const urlError = searchParams.get('error_description') || searchParams.get('error');

  const [status, setStatus] = React.useState<RecoveryStatus>(() =>
    urlError ? 'invalid' : 'verifying'
  );
  const [linkErrorMessage, setLinkErrorMessage] = React.useState<string>(
    urlError ||
      'Your password reset link is invalid or has expired. Please request a fresh reset link.'
  );

  const [userEmail, setUserEmail] = React.useState<string>('');
  const [userName, setUserName] = React.useState<string>('');

  const [password, setPassword] = React.useState('');
  const [confirmPassword, setConfirmPassword] = React.useState('');
  const [confirmTouched, setConfirmTouched] = React.useState(false);
  const [submitted, setSubmitted] = React.useState(false);
  const [capsLockOn, setCapsLockOn] = React.useState(false);
  const [formError, setFormError, errorRef] = useShakingError();
  const [errorField, setErrorField] = React.useState<'password' | 'confirmPassword' | null>(null);
  const [saving, setSaving] = React.useState(false);

  const passwordInputRef = React.useRef<HTMLInputElement>(null);
  const confirmInputRef = React.useRef<HTMLInputElement>(null);

  React.useEffect(() => {
    if (urlError) {
      return;
    }

    let cancelled = false;
    let fallbackTimer: number | null = null;

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((event, session) => {
      if (cancelled) return;
      if (
        (event === 'PASSWORD_RECOVERY' || event === 'SIGNED_IN') &&
        session?.user
      ) {
        if (fallbackTimer !== null) {
          window.clearTimeout(fallbackTimer);
          fallbackTimer = null;
        }
        setUserEmail(session.user.email || '');
        setUserName(
          typeof session.user.user_metadata?.full_name === 'string'
            ? session.user.user_metadata.full_name
            : ''
        );
        setStatus((prev) => (prev === 'success' ? prev : 'ready'));
      }
    });

    async function verifyRecoverySession() {
      if (codeParam) {
        const { data, error } = await supabase.auth.exchangeCodeForSession(codeParam);
        if (cancelled) return;
        if (!error && data.user) {
          setUserEmail(data.user.email || '');
          setUserName(
            typeof data.user.user_metadata?.full_name === 'string'
              ? data.user.user_metadata.full_name
              : ''
          );
          setStatus('ready');
          return;
        }
        setLinkErrorMessage(
          error?.message ||
            'Your password reset link is invalid or has expired. Please request a fresh one.'
        );
        setStatus('invalid');
        return;
      }

      if (tokenHashParam && typeParam) {
        const { data, error } = await supabase.auth.verifyOtp({
          type: typeParam,
          token_hash: tokenHashParam,
        });
        if (cancelled) return;
        if (!error && data.user) {
          setUserEmail(data.user.email || '');
          setUserName(
            typeof data.user.user_metadata?.full_name === 'string'
              ? data.user.user_metadata.full_name
              : ''
          );
          setStatus('ready');
          return;
        }
        setLinkErrorMessage(
          error?.message ||
            'Your password reset link is invalid or has expired. Please request a fresh one.'
        );
        setStatus('invalid');
        return;
      }

      const {
        data: { session },
      } = await supabase.auth.getSession();

      if (cancelled) return;

      if (session?.user) {
        setUserEmail(session.user.email || '');
        setUserName(
          typeof session.user.user_metadata?.full_name === 'string'
            ? session.user.user_metadata.full_name
            : ''
        );
        setStatus('ready');
        return;
      }

      // Brief grace window in case implicit hash tokens emit PASSWORD_RECOVERY asynchronously.
      fallbackTimer = window.setTimeout(() => {
        if (!cancelled) {
          setStatus((prev) => (prev === 'verifying' ? 'invalid' : prev));
        }
      }, 600);
    }

    verifyRecoverySession();

    return () => {
      cancelled = true;
      if (fallbackTimer !== null) window.clearTimeout(fallbackTimer);
      subscription.unsubscribe();
    };
  }, [supabase, codeParam, tokenHashParam, typeParam, urlError]);

  const strength = React.useMemo(
    () =>
      evaluatePasswordStrength(password, {
        fullName: userName,
        email: userEmail,
      }),
    [password, userName, userEmail]
  );

  const confirmState = React.useMemo(
    () => evaluateConfirmPassword(password, confirmPassword, confirmTouched || submitted),
    [password, confirmPassword, confirmTouched, submitted]
  );

  const handleResetSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (saving) return;

    setSubmitted(true);
    setFormError(null);
    setErrorField(null);

    const validation = validatePasswordUpdate({
      password,
      confirmPassword,
      context: {
        fullName: userName,
        email: userEmail,
      },
    });

    if (!validation.valid) {
      setFormError(validation.error);
      const targetField =
        validation.field === 'confirmPassword' ? 'confirmPassword' : 'password';
      setErrorField(targetField);
      if (targetField === 'confirmPassword') confirmInputRef.current?.focus();
      else passwordInputRef.current?.focus();
      return;
    }

    setSaving(true);
    const { error: updateError } = await supabase.auth.updateUser({
      password,
    });

    if (updateError) {
      const lower = updateError.message.toLowerCase();
      if (lower.includes('different from the old password')) {
        setFormError('New password must be different from your previous password.');
        setErrorField('password');
        passwordInputRef.current?.focus();
      } else {
        setFormError(updateError.message);
      }
      setSaving(false);
      return;
    }

    setSaving(false);
    setStatus('success');
  };

  return (
    <div className="relative flex min-h-screen flex-col bg-background text-foreground">
      <div
        aria-hidden="true"
        className="bg-vercel-grid pointer-events-none absolute inset-0 opacity-45 [mask-image:radial-gradient(ellipse_65%_55%_at_50%_20%,#000_45%,transparent_100%)]"
      />

      <header className="relative z-10 mx-auto flex w-full max-w-6xl items-center justify-between px-4 py-5 sm:px-6">
        <Link
          href="/login"
          className="inline-flex items-center gap-1.5 text-xs font-medium text-muted-foreground transition-colors hover:text-foreground"
        >
          <ArrowLeft className="size-3.5" />
          <span>Back to sign in</span>
        </Link>
        <ThemeToggle variant="icon" />
      </header>

      <main className="relative z-10 flex flex-1 items-center justify-center px-4 py-8">
        {status === 'verifying' && (
          <Card className="w-full max-w-[400px] shadow-xs">
            <CardContent className="flex flex-col items-center p-8 text-center">
              <Loader2 className="mb-3 size-5 animate-spin text-muted-foreground" />
              <p className="text-sm font-medium text-foreground">Verifying reset session…</p>
              <p className="mt-1 text-xs text-muted-foreground">
                Please wait while we validate your recovery link.
              </p>
            </CardContent>
          </Card>
        )}

        {status === 'invalid' && (
          <Card className="w-full max-w-[420px] shadow-xs">
            <CardContent className="p-7 text-center">
              <div className="mx-auto mb-4 flex size-11 items-center justify-center rounded-full border border-rose-500/20 bg-rose-500/10 text-rose-600 dark:text-rose-400">
                <AlertCircle className="size-5" />
              </div>
              <h1 className="text-lg font-semibold tracking-tight text-foreground">
                Reset link unavailable
              </h1>
              <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
                {linkErrorMessage}
              </p>
              <div className="mt-6 space-y-2.5">
                <Link
                  href="/forgot-password"
                  className={cn(
                    buttonVariants({ variant: 'default', size: 'default' }),
                    'h-10 w-full'
                  )}
                >
                  Request a New Reset Link
                </Link>
                <Link
                  href="/login"
                  className={cn(
                    buttonVariants({ variant: 'outline', size: 'default' }),
                    'h-10 w-full text-xs'
                  )}
                >
                  Back to Sign In
                </Link>
              </div>
            </CardContent>
          </Card>
        )}

        {status === 'success' && (
          <Card className="w-full max-w-[420px] shadow-xs animate-fade-up">
            <CardContent className="p-7 text-center">
              <div className="mx-auto mb-4 flex size-11 items-center justify-center rounded-full border border-emerald-500/20 bg-emerald-500/10 text-emerald-600 dark:text-emerald-400">
                <SuccessCheck className="size-6" />
              </div>
              <h1 className="text-lg font-semibold tracking-tight text-foreground">
                Password updated
              </h1>
              <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
                Your new password is saved and your session is active. You can head straight into your study dashboard.
              </p>
              <div className="mt-6 space-y-2.5">
                <Link
                  href="/dashboard"
                  className={cn(
                    buttonVariants({ variant: 'default', size: 'default' }),
                    'h-10 w-full'
                  )}
                >
                  Continue to Dashboard
                </Link>
                <Link
                  href="/login"
                  className={cn(
                    buttonVariants({ variant: 'outline', size: 'default' }),
                    'h-10 w-full text-xs'
                  )}
                >
                  Go to Sign In
                </Link>
              </div>
            </CardContent>
          </Card>
        )}

        {status === 'ready' && (
          <div className="w-full max-w-[420px]">
            <div className="mb-6 flex flex-col items-center text-center">
              <Link href="/" className="mb-5">
                <BrandLogo variant="default" />
              </Link>
              <div className="mb-3 inline-flex items-center gap-1.5 rounded-full border border-border bg-muted/60 px-2.5 py-0.5 font-mono text-[10px] uppercase tracking-wider text-muted-foreground">
                <KeyRound className="size-3" />
                Password Recovery
              </div>
              <h1 className="text-xl font-semibold tracking-tight text-foreground">
                Choose a new password
              </h1>
              <p className="mt-1 text-sm text-muted-foreground">
                {userEmail
                  ? `Setting a new password for ${userEmail}`
                  : 'Create a strong password for your IELTS Master BD account.'}
              </p>
            </div>

            <Card className="shadow-xs">
              <CardContent className="p-6">
                {formError && (
                  <div
                    ref={errorRef}
                    role="alert"
                    aria-live="assertive"
                    className="mb-4 flex items-start gap-2 rounded-lg border border-rose-500/30 bg-rose-500/10 px-3.5 py-2.5 text-xs text-rose-600 dark:text-rose-400"
                  >
                    <AlertCircle className="mt-0.5 size-3.5 shrink-0" />
                    <span>{formError}</span>
                  </div>
                )}

                <form onSubmit={handleResetSubmit} noValidate className="space-y-4">
                  <div className="space-y-2">
                    <PasswordField
                      id="reset-new-password"
                      label="New password"
                      value={password}
                      onChange={(val) => {
                        setPassword(val);
                        if (errorField === 'password') {
                          setFormError(null);
                          setErrorField(null);
                        }
                      }}
                      placeholder="Create a strong new password"
                      autoComplete="new-password"
                      minLength={8}
                      inputRef={passwordInputRef}
                      invalid={errorField === 'password'}
                      ariaDescribedBy="reset-password-strength-feedback"
                      capsLockOn={capsLockOn}
                      onCapsLockChange={setCapsLockOn}
                    />

                    <PasswordStrengthMeter
                      id="reset-password-strength-feedback"
                      password={password}
                      strength={strength}
                      strongReadyMessage="Strong password — ready to reset."
                    />
                  </div>

                  <div className="space-y-1.5">
                    <PasswordField
                      id="reset-confirm-password"
                      label="Confirm new password"
                      value={confirmPassword}
                      onChange={(val) => {
                        setConfirmPassword(val);
                        if (errorField === 'confirmPassword') {
                          setFormError(null);
                          setErrorField(null);
                        }
                      }}
                      onBlur={() => setConfirmTouched(true)}
                      placeholder="Re-enter your new password"
                      autoComplete="new-password"
                      minLength={8}
                      inputRef={confirmInputRef}
                      invalid={
                        confirmState === 'mismatch' || errorField === 'confirmPassword'
                      }
                      valid={confirmState === 'matched'}
                      ariaDescribedBy="reset-confirm-password-feedback"
                      capsLockOn={capsLockOn}
                      onCapsLockChange={setCapsLockOn}
                    />

                    <ConfirmPasswordFeedback
                      id="reset-confirm-password-feedback"
                      confirmState={confirmState}
                      showRequiredEmpty={submitted && confirmPassword.length === 0}
                    />
                  </div>

                  <Button
                    type="submit"
                    variant="default"
                    loading={saving}
                    disabled={saving}
                    className="h-10 w-full"
                  >
                    Update Password
                  </Button>
                </form>
              </CardContent>
            </Card>
          </div>
        )}
      </main>
    </div>
  );
}

export default function ResetPasswordPage() {
  return (
    <React.Suspense
      fallback={
        <div className="flex min-h-screen items-center justify-center bg-background text-sm text-muted-foreground">
          Loading password reset…
        </div>
      }
    >
      <ResetPasswordContent />
    </React.Suspense>
  );
}
