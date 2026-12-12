'use client';

import * as React from 'react';
import Link from 'next/link';
import { useSearchParams } from 'next/navigation';
import { AlertCircle, ArrowLeft, Mail } from 'lucide-react';
import { BrandLogo } from '@/components/brand/BrandLogo';
import { ThemeToggle } from '@/components/theme/ThemeToggle';
import { Button, buttonVariants } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { useShakingError } from '@/components/motion/useShakeOnError';
import { isValidEmail } from '@/lib/password-strength';
import { createClient } from '@/lib/supabase/client';
import { cn } from 'cn';

const RESEND_COOLDOWN_SECONDS = 60;

function ForgotPasswordContent() {
  const searchParams = useSearchParams();
  const initialEmail = searchParams.get('email') || '';

  const [email, setEmail] = React.useState(initialEmail);
  const [error, setError, errorRef] = useShakingError();
  const [loading, setLoading] = React.useState(false);

  const [sentEmail, setSentEmail] = React.useState<string | null>(null);
  const [resending, setResending] = React.useState(false);
  const [resendCooldown, setResendCooldown] = React.useState(0);
  const [resendNotice, setResendNotice] = React.useState<string | null>(null);

  const emailInputRef = React.useRef<HTMLInputElement>(null);

  React.useEffect(() => {
    if (resendCooldown <= 0) return;
    const timer = window.setInterval(() => {
      setResendCooldown((prev) => (prev <= 1 ? 0 : prev - 1));
    }, 1000);
    return () => window.clearInterval(timer);
  }, [resendCooldown]);

  const sendResetEmail = async (targetEmail: string) => {
    const supabase = createClient();
    return supabase.auth.resetPasswordForEmail(targetEmail, {
      redirectTo: `${window.location.origin}/auth/callback?redirectTo=/reset-password`,
    });
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    const trimmedEmail = email.trim();
    if (!isValidEmail(trimmedEmail)) {
      setError('Please enter a valid email address.');
      emailInputRef.current?.focus();
      return;
    }

    setLoading(true);
    const { error: resetError } = await sendResetEmail(trimmedEmail);

    if (resetError) {
      const normalized = resetError.message.toLowerCase();
      if (normalized.includes('rate') || normalized.includes('seconds') || normalized.includes('limit')) {
        setError(resetError.message);
        setLoading(false);
        return;
      }
    }

    setSentEmail(trimmedEmail);
    setResendCooldown(RESEND_COOLDOWN_SECONDS);
    setResendNotice(null);
    setLoading(false);
  };

  const handleResend = async () => {
    if (!sentEmail || resending || resendCooldown > 0) return;
    setResending(true);
    setResendNotice(null);

    const { error: resendError } = await sendResetEmail(sentEmail);
    if (resendError) {
      setResendNotice(resendError.message);
    } else {
      setResendNotice('If an account exists for that email, a fresh reset link has been sent.');
      setResendCooldown(RESEND_COOLDOWN_SECONDS);
    }

    setResending(false);
  };

  return (
    <div className="relative flex min-h-screen flex-col bg-background text-foreground">
      <div
        aria-hidden="true"
        className="bg-vercel-grid pointer-events-none absolute inset-0 opacity-45 [mask-image:radial-gradient(ellipse_65%_55%_at_50%_20%,#000_45%,transparent_100%)]"
      />

      {/* Minimal Top Bar */}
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
        {sentEmail ? (
          <Card className="w-full max-w-[420px] shadow-xs">
            <CardContent className="p-7 text-center">
              <div className="mx-auto mb-4 flex size-11 items-center justify-center rounded-full border border-emerald-500/20 bg-emerald-500/10 text-emerald-600 dark:text-emerald-400">
                <Mail className="size-5" />
              </div>
              <h1 className="text-lg font-semibold tracking-tight text-foreground">
                Check your inbox
              </h1>
              <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
                If an account exists for{' '}
                <span className="font-mono text-xs text-foreground">{sentEmail}</span>, we sent a
                password reset link. Open the link on this browser to choose a new password.
              </p>

              {resendNotice && (
                <p className="mt-3 rounded-md border border-border bg-muted/50 px-3 py-2 text-xs text-muted-foreground">
                  {resendNotice}
                </p>
              )}

              <div className="mt-6 space-y-2.5">
                <Link
                  href="/login"
                  className={cn(
                    buttonVariants({ variant: 'default', size: 'default' }),
                    'h-10 w-full'
                  )}
                >
                  Back to Sign In
                </Link>
                <Button
                  type="button"
                  variant="outline"
                  loading={resending}
                  disabled={resending || resendCooldown > 0}
                  onClick={handleResend}
                  className="h-10 w-full text-xs"
                >
                  {resendCooldown > 0
                    ? `Resend reset link (${resendCooldown}s)`
                    : 'Resend reset link'}
                </Button>
              </div>
            </CardContent>
          </Card>
        ) : (
          <div className="w-full max-w-[400px]">
            <div className="mb-6 flex flex-col items-center text-center">
              <Link href="/" className="mb-5">
                <BrandLogo variant="default" />
              </Link>
              <h1 className="text-xl font-semibold tracking-tight text-foreground">
                Reset your password
              </h1>
              <p className="mt-1 text-sm text-muted-foreground">
                Enter your registered email and we&apos;ll send you a secure reset link.
              </p>
            </div>

            <Card className="shadow-xs">
              <CardContent className="p-6">
                {error && (
                  <div
                    ref={errorRef}
                    role="alert"
                    aria-live="assertive"
                    className="mb-4 flex items-start gap-2 rounded-lg border border-rose-500/30 bg-rose-500/10 px-3.5 py-2.5 text-xs text-rose-600 dark:text-rose-400"
                  >
                    <AlertCircle className="mt-0.5 size-3.5 shrink-0" />
                    <span>{error}</span>
                  </div>
                )}

                <form onSubmit={handleSubmit} noValidate className="space-y-4">
                  <div className="space-y-1.5">
                    <label
                      htmlFor="forgot-email"
                      className="block text-xs font-medium text-foreground"
                    >
                      Email address
                    </label>
                    <input
                      ref={emailInputRef}
                      id="forgot-email"
                      type="email"
                      inputMode="email"
                      autoCapitalize="none"
                      spellCheck={false}
                      required
                      autoComplete="email"
                      aria-invalid={Boolean(error)}
                      value={email}
                      onChange={(e) => {
                        setEmail(e.target.value);
                        if (error) setError(null);
                      }}
                      placeholder="you@example.com"
                      className={cn(
                        'h-10 w-full rounded-lg border bg-background px-3 text-sm text-foreground placeholder:text-muted-foreground transition-colors focus:outline-none focus:ring-2',
                        error
                          ? 'border-rose-500/70 focus:border-rose-500 focus:ring-rose-500/20'
                          : 'border-input focus:border-foreground focus:ring-ring/20'
                      )}
                    />
                  </div>

                  <Button
                    type="submit"
                    variant="default"
                    loading={loading}
                    disabled={loading}
                    className="h-10 w-full"
                  >
                    Send Reset Link
                  </Button>
                </form>
              </CardContent>
            </Card>

            <p className="mt-5 text-center text-xs text-muted-foreground">
              Remembered your password?{' '}
              <Link
                href="/login"
                className="font-medium text-foreground underline-offset-4 hover:underline"
              >
                Sign in
              </Link>
            </p>
          </div>
        )}
      </main>
    </div>
  );
}

export default function ForgotPasswordPage() {
  return (
    <React.Suspense
      fallback={
        <div className="flex min-h-screen items-center justify-center bg-background text-sm text-muted-foreground">
          Loading password reset…
        </div>
      }
    >
      <ForgotPasswordContent />
    </React.Suspense>
  );
}
