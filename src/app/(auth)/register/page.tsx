'use client';

import * as React from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { AlertCircle, ArrowLeft, Mail } from 'lucide-react';
import {
  ConfirmPasswordFeedback,
  PasswordField,
  PasswordStrengthMeter,
} from '@/components/auth/PasswordStrengthPanel';
import { BrandLogo } from '@/components/brand/BrandLogo';
import { ThemeToggle } from '@/components/theme/ThemeToggle';
import { Button, buttonVariants } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { useShakingError } from '@/components/motion/useShakeOnError';
import {
  evaluateConfirmPassword,
  evaluatePasswordStrength,
  validateRegistrationFields,
} from '@/lib/password-strength';
import { createClient } from '@/lib/supabase/client';
import { cn } from 'cn';

function GoogleMark() {
  return (
    <svg className="size-4" viewBox="0 0 24 24" aria-hidden="true">
      <path
        fill="#4285F4"
        d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"
      />
      <path
        fill="#34A853"
        d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
      />
      <path
        fill="#FBBC05"
        d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z"
      />
      <path
        fill="#EA4335"
        d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"
      />
    </svg>
  );
}

const RESEND_COOLDOWN_SECONDS = 60;

export default function RegisterPage() {
  const router = useRouter();

  const [fullName, setFullName] = React.useState('');
  const [email, setEmail] = React.useState('');
  const [password, setPassword] = React.useState('');
  const [confirmPassword, setConfirmPassword] = React.useState('');

  const [capsLockOn, setCapsLockOn] = React.useState(false);

  const [confirmTouched, setConfirmTouched] = React.useState(false);
  const [submitted, setSubmitted] = React.useState(false);
  const [errorField, setErrorField] = React.useState<
    'fullName' | 'email' | 'password' | 'confirmPassword' | null
  >(null);
  const [error, setError, errorRef] = useShakingError();

  const [success, setSuccess] = React.useState(false);
  const [submittedEmail, setSubmittedEmail] = React.useState('');
  const [loading, setLoading] = React.useState(false);
  const [googleLoading, setGoogleLoading] = React.useState(false);

  const [resending, setResending] = React.useState(false);
  const [resendCooldown, setResendCooldown] = React.useState(0);
  const [resendMessage, setResendMessage] = React.useState<string | null>(null);

  const nameInputRef = React.useRef<HTMLInputElement>(null);
  const emailInputRef = React.useRef<HTMLInputElement>(null);
  const passwordInputRef = React.useRef<HTMLInputElement>(null);
  const confirmInputRef = React.useRef<HTMLInputElement>(null);

  React.useEffect(() => {
    let active = true;
    const supabase = createClient();
    supabase.auth.getUser().then(({ data: { user } }) => {
      if (active && user) {
        router.replace('/dashboard');
      }
    });
    return () => {
      active = false;
    };
  }, [router]);

  React.useEffect(() => {
    if (resendCooldown <= 0) return;
    const timer = window.setInterval(() => {
      setResendCooldown((prev) => (prev <= 1 ? 0 : prev - 1));
    }, 1000);
    return () => window.clearInterval(timer);
  }, [resendCooldown]);

  const strength = React.useMemo(
    () =>
      evaluatePasswordStrength(password, {
        fullName,
        email,
      }),
    [password, fullName, email]
  );

  const confirmState = React.useMemo(
    () => evaluateConfirmPassword(password, confirmPassword, confirmTouched || submitted),
    [password, confirmPassword, confirmTouched, submitted]
  );

  const focusField = (field: 'fullName' | 'email' | 'password' | 'confirmPassword' | null) => {
    if (field === 'fullName') nameInputRef.current?.focus();
    else if (field === 'email') emailInputRef.current?.focus();
    else if (field === 'password') passwordInputRef.current?.focus();
    else if (field === 'confirmPassword') confirmInputRef.current?.focus();
  };

  const handleRegister = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitted(true);
    setError(null);
    setErrorField(null);

    const validation = validateRegistrationFields({
      fullName,
      email,
      password,
      confirmPassword,
    });

    if (!validation.valid) {
      setError(validation.error);
      setErrorField(validation.field);
      focusField(validation.field);
      return;
    }

    setLoading(true);
    const supabase = createClient();
    const redirectTarget = `${window.location.origin}/auth/callback?redirectTo=%2Fdashboard`;

    const { data, error: signUpError } = await supabase.auth.signUp({
      email: validation.trimmedEmail,
      password,
      options: {
        emailRedirectTo: redirectTarget,
        data: {
          full_name: validation.trimmedName,
        },
      },
    });

    if (signUpError) {
      const normalized = signUpError.message.toLowerCase();
      if (normalized.includes('already registered') || normalized.includes('already exists')) {
        setError('An account with this email already exists. Please sign in instead.');
        setErrorField('email');
      } else {
        setError(signUpError.message);
      }
      setLoading(false);
      return;
    }

    if (data.user && Array.isArray(data.user.identities) && data.user.identities.length === 0) {
      setError('An account with this email already exists. Please sign in instead.');
      setErrorField('email');
      setLoading(false);
      return;
    }

    if (data.user) {
      const { error: profileError } = await supabase.from('profiles').insert({
        id: data.user.id,
        full_name: validation.trimmedName,
        email: validation.trimmedEmail,
      });

      if (profileError && profileError.code !== '23505') {
        console.error('Profile creation error:', profileError);
      }
    }

    if (data.session) {
      router.push('/dashboard');
      router.refresh();
      return;
    }

    setSubmittedEmail(validation.trimmedEmail);
    setResendCooldown(RESEND_COOLDOWN_SECONDS);
    setSuccess(true);
    setLoading(false);
  };

  const handleResendConfirmation = async () => {
    if (!submittedEmail || resending || resendCooldown > 0) return;
    setResending(true);
    setResendMessage(null);

    const supabase = createClient();
    const { error: resendError } = await supabase.auth.resend({
      type: 'signup',
      email: submittedEmail,
      options: {
        emailRedirectTo: `${window.location.origin}/auth/callback?redirectTo=%2Fdashboard`,
      },
    });

    if (resendError) {
      setResendMessage(resendError.message);
    } else {
      setResendMessage('A new verification link has been sent to your inbox.');
      setResendCooldown(RESEND_COOLDOWN_SECONDS);
    }

    setResending(false);
  };

  const handleGoogleSignup = async () => {
    setError(null);
    setErrorField(null);
    setGoogleLoading(true);

    const supabase = createClient();
    const { error: oauthError } = await supabase.auth.signInWithOAuth({
      provider: 'google',
      options: {
        redirectTo: `${window.location.origin}/auth/callback?redirectTo=%2Fdashboard`,
      },
    });

    if (oauthError) {
      setError(oauthError.message);
      setGoogleLoading(false);
    }
  };

  if (success) {
    return (
      <div className="relative flex min-h-screen flex-col bg-background text-foreground">
        <div
          aria-hidden="true"
          className="bg-vercel-grid pointer-events-none absolute inset-0 opacity-45 [mask-image:radial-gradient(ellipse_65%_55%_at_50%_20%,#000_45%,transparent_100%)]"
        />

        <header className="relative z-10 mx-auto flex w-full max-w-6xl items-center justify-between px-4 py-5 sm:px-6">
          <Link
            href="/"
            className="inline-flex items-center gap-1.5 text-xs font-medium text-muted-foreground transition-colors hover:text-foreground"
          >
            <ArrowLeft className="size-3.5" />
            <span>Back to home</span>
          </Link>
          <ThemeToggle variant="icon" />
        </header>

        <main className="relative z-10 flex flex-1 items-center justify-center px-4 py-8">
          <Card className="w-full max-w-[420px] shadow-xs animate-fade-up">
            <CardContent className="p-7 text-center">
              <div className="mx-auto mb-4 flex size-11 items-center justify-center rounded-full border border-emerald-500/20 bg-emerald-500/10 text-emerald-600 dark:text-emerald-400">
                <Mail className="size-5" />
              </div>
              <h1 className="text-lg font-semibold tracking-tight text-foreground">
                Verify your email
              </h1>
              <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
                We sent a confirmation link to{' '}
                <span className="font-mono text-xs text-foreground">{submittedEmail}</span>. Open
                the link to activate your account and launch your dashboard.
              </p>

              {resendMessage && (
                <p className="mt-3 rounded-md border border-border bg-muted/50 px-3 py-2 text-xs text-muted-foreground">
                  {resendMessage}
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
                  Go to Sign In
                </Link>
                <Button
                  type="button"
                  variant="outline"
                  loading={resending}
                  disabled={resending || resendCooldown > 0}
                  onClick={handleResendConfirmation}
                  className="h-10 w-full text-xs"
                >
                  {resendCooldown > 0
                    ? `Resend confirmation email (${resendCooldown}s)`
                    : 'Resend confirmation email'}
                </Button>
              </div>
            </CardContent>
          </Card>
        </main>
      </div>
    );
  }

  return (
    <div className="relative flex min-h-screen flex-col bg-background text-foreground">
      <div
        aria-hidden="true"
        className="bg-vercel-grid pointer-events-none absolute inset-0 opacity-45 [mask-image:radial-gradient(ellipse_65%_55%_at_50%_20%,#000_45%,transparent_100%)]"
      />

      {/* Minimal Top Bar */}
      <header className="relative z-10 mx-auto flex w-full max-w-6xl items-center justify-between px-4 py-5 sm:px-6">
        <Link
          href="/"
          className="inline-flex items-center gap-1.5 text-xs font-medium text-muted-foreground transition-colors hover:text-foreground"
        >
          <ArrowLeft className="size-3.5" />
          <span>Back to home</span>
        </Link>
        <ThemeToggle variant="icon" />
      </header>

      {/* Centered Registration Card */}
      <main className="relative z-10 flex flex-1 items-center justify-center px-4 py-8">
        <div className="w-full max-w-[420px]">
          <div className="mb-6 flex flex-col items-center text-center">
            <Link href="/" className="mb-5">
              <BrandLogo variant="default" />
            </Link>
            <h1 className="text-xl font-semibold tracking-tight text-foreground">
              Create your account
            </h1>
            <p className="mt-1 text-sm text-muted-foreground">
              Start training on the 1:1 Inspera CD-IELTS simulator.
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

              <Button
                type="button"
                variant="outline"
                loading={googleLoading}
                disabled={loading || googleLoading}
                onClick={handleGoogleSignup}
                className="h-10 w-full"
              >
                <GoogleMark />
                <span>Sign up with Google</span>
              </Button>

              <div className="relative my-5">
                <div className="absolute inset-0 flex items-center">
                  <span className="w-full border-t border-border" />
                </div>
                <div className="relative flex justify-center">
                  <span className="bg-card px-2.5 font-mono text-[10px] uppercase tracking-wider text-muted-foreground">
                    or register with email
                  </span>
                </div>
              </div>

              <form onSubmit={handleRegister} noValidate className="space-y-4">
                <div className="space-y-1.5">
                  <label
                    htmlFor="register-name"
                    className="block text-xs font-medium text-foreground"
                  >
                    Full name
                  </label>
                  <input
                    ref={nameInputRef}
                    id="register-name"
                    type="text"
                    required
                    maxLength={100}
                    autoComplete="name"
                    aria-invalid={errorField === 'fullName'}
                    value={fullName}
                    onChange={(e) => {
                      setFullName(e.target.value);
                      if (errorField === 'fullName') {
                        setError(null);
                        setErrorField(null);
                      }
                    }}
                    placeholder="John Doe"
                    className={cn(
                      'h-10 w-full rounded-lg border bg-background px-3 text-sm text-foreground placeholder:text-muted-foreground transition-colors focus:outline-none focus:ring-2',
                      errorField === 'fullName'
                        ? 'border-rose-500/70 focus:border-rose-500 focus:ring-rose-500/20'
                        : 'border-input focus:border-foreground focus:ring-ring/20'
                    )}
                  />
                </div>

                <div className="space-y-1.5">
                  <label
                    htmlFor="register-email"
                    className="block text-xs font-medium text-foreground"
                  >
                    Email address
                  </label>
                  <input
                    ref={emailInputRef}
                    id="register-email"
                    type="email"
                    inputMode="email"
                    autoCapitalize="none"
                    spellCheck={false}
                    required
                    autoComplete="email"
                    aria-invalid={errorField === 'email'}
                    value={email}
                    onChange={(e) => {
                      setEmail(e.target.value);
                      if (errorField === 'email') {
                        setError(null);
                        setErrorField(null);
                      }
                    }}
                    placeholder="you@example.com"
                    className={cn(
                      'h-10 w-full rounded-lg border bg-background px-3 text-sm text-foreground placeholder:text-muted-foreground transition-colors focus:outline-none focus:ring-2',
                      errorField === 'email'
                        ? 'border-rose-500/70 focus:border-rose-500 focus:ring-rose-500/20'
                        : 'border-input focus:border-foreground focus:ring-ring/20'
                    )}
                  />
                </div>

                <div className="space-y-2">
                  <PasswordField
                    id="register-password"
                    label="Password"
                    value={password}
                    onChange={(val) => {
                      setPassword(val);
                      if (errorField === 'password') {
                        setError(null);
                        setErrorField(null);
                      }
                    }}
                    placeholder="Create a strong password"
                    autoComplete="new-password"
                    minLength={8}
                    inputRef={passwordInputRef}
                    invalid={errorField === 'password'}
                    ariaDescribedBy="password-strength-feedback"
                    capsLockOn={capsLockOn}
                    onCapsLockChange={setCapsLockOn}
                  />

                  <PasswordStrengthMeter
                    id="password-strength-feedback"
                    password={password}
                    strength={strength}
                    strongReadyMessage="Strong password — ready for account creation."
                  />
                </div>

                <div className="space-y-1.5">
                  <PasswordField
                    id="register-confirm-password"
                    label="Confirm password"
                    value={confirmPassword}
                    onChange={(val) => {
                      setConfirmPassword(val);
                      if (errorField === 'confirmPassword') {
                        setError(null);
                        setErrorField(null);
                      }
                    }}
                    onBlur={() => setConfirmTouched(true)}
                    placeholder="Re-enter your password"
                    autoComplete="new-password"
                    minLength={8}
                    inputRef={confirmInputRef}
                    invalid={
                      confirmState === 'mismatch' || errorField === 'confirmPassword'
                    }
                    valid={confirmState === 'matched'}
                    ariaDescribedBy="confirm-password-feedback"
                    capsLockOn={capsLockOn}
                    onCapsLockChange={setCapsLockOn}
                  />

                  <ConfirmPasswordFeedback
                    id="confirm-password-feedback"
                    confirmState={confirmState}
                    showRequiredEmpty={submitted && confirmPassword.length === 0}
                  />
                </div>

                <Button
                  type="submit"
                  variant="default"
                  loading={loading}
                  disabled={loading || googleLoading}
                  className="h-10 w-full"
                >
                  Create Free Account
                </Button>
              </form>
            </CardContent>
          </Card>

          <p className="mt-5 text-center text-xs text-muted-foreground">
            Already have an account?{' '}
            <Link
              href="/login"
              className="font-medium text-foreground underline-offset-4 hover:underline"
            >
              Sign in
            </Link>
          </p>
        </div>
      </main>
    </div>
  );
}
