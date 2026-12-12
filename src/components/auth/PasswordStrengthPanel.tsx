'use client';

import * as React from 'react';
import {
  AlertCircle,
  AlertTriangle,
  Check,
  CheckCircle2,
  Eye,
  EyeOff,
} from 'lucide-react';
import { IconSwap } from '@/components/motion/IconSwap';
import {
  type ConfirmPasswordState,
  type PasswordStrengthResult,
  type PasswordStrengthScore,
} from '@/lib/password-strength';
import { cn } from 'cn';

export const STRENGTH_BAR_COLOR: Record<PasswordStrengthScore, string> = {
  0: 'bg-muted',
  1: 'bg-rose-500',
  2: 'bg-amber-500',
  3: 'bg-sky-500',
  4: 'bg-emerald-500',
};

export const STRENGTH_TEXT_COLOR: Record<PasswordStrengthScore, string> = {
  0: 'text-muted-foreground',
  1: 'text-rose-600 dark:text-rose-400',
  2: 'text-amber-600 dark:text-amber-400',
  3: 'text-sky-600 dark:text-sky-400',
  4: 'text-emerald-600 dark:text-emerald-400',
};

interface PasswordFieldProps {
  id: string;
  label: string;
  value: string;
  onChange: (value: string) => void;
  onBlur?: () => void;
  placeholder: string;
  autoComplete: 'current-password' | 'new-password';
  inputRef?: React.RefObject<HTMLInputElement | null>;
  invalid?: boolean;
  valid?: boolean;
  minLength?: number;
  maxLength?: number;
  required?: boolean;
  disabled?: boolean;
  ariaDescribedBy?: string;
  capsLockOn?: boolean;
  onCapsLockChange?: (active: boolean) => void;
  headerRight?: React.ReactNode;
}

/**
 * Accessible password input with show/hide toggle and Caps Lock detection.
 */
export function PasswordField({
  id,
  label,
  value,
  onChange,
  onBlur,
  placeholder,
  autoComplete,
  inputRef,
  invalid = false,
  valid = false,
  minLength,
  maxLength = 128,
  required = true,
  disabled = false,
  ariaDescribedBy,
  capsLockOn = false,
  onCapsLockChange,
  headerRight,
}: PasswordFieldProps) {
  const [visible, setVisible] = React.useState(false);

  const handleKeyEvent = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (onCapsLockChange && typeof e.getModifierState === 'function') {
      onCapsLockChange(e.getModifierState('CapsLock'));
    }
  };

  return (
    <div className="space-y-1.5">
      <div className="flex items-center justify-between gap-2">
        <label htmlFor={id} className="block text-xs font-medium text-foreground">
          {label}
        </label>
        <div className="flex items-center gap-2">
          {capsLockOn && (
            <span className="inline-flex items-center gap-1 font-mono text-[10px] font-medium text-amber-600 dark:text-amber-400">
              <AlertTriangle className="size-3" />
              Caps Lock on
            </span>
          )}
          {headerRight}
        </div>
      </div>

      <div className="relative">
        <input
          ref={inputRef}
          id={id}
          type={visible ? 'text' : 'password'}
          required={required}
          minLength={minLength}
          maxLength={maxLength}
          disabled={disabled}
          autoComplete={autoComplete}
          aria-invalid={invalid}
          aria-describedby={ariaDescribedBy}
          value={value}
          onKeyDown={handleKeyEvent}
          onKeyUp={handleKeyEvent}
          onBlur={onBlur}
          onChange={(e) => onChange(e.target.value)}
          placeholder={placeholder}
          className={cn(
            'h-10 w-full rounded-lg border bg-background pl-3 pr-10 text-sm text-foreground placeholder:text-muted-foreground transition-colors focus:outline-none focus:ring-2 disabled:opacity-50',
            invalid
              ? 'border-rose-500/70 focus:border-rose-500 focus:ring-rose-500/20'
              : valid
                ? 'border-emerald-500/60 focus:border-emerald-500 focus:ring-emerald-500/20'
                : 'border-input focus:border-foreground focus:ring-ring/20'
          )}
        />
        <button
          type="button"
          disabled={disabled}
          onClick={() => setVisible((prev) => !prev)}
          aria-label={visible ? `Hide ${label.toLowerCase()}` : `Show ${label.toLowerCase()}`}
          aria-pressed={visible}
          className="absolute right-2.5 top-1/2 -translate-y-1/2 rounded p-1 text-muted-foreground hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring cursor-pointer disabled:pointer-events-none"
        >
          <IconSwap
            active={visible}
            on={<EyeOff className="size-4" />}
            off={<Eye className="size-4" />}
          />
        </button>
      </div>
    </div>
  );
}

interface PasswordStrengthMeterProps {
  id: string;
  password: string;
  strength: PasswordStrengthResult;
  strongReadyMessage?: string;
}

/**
 * 4-segment visual strength bar + 2x2 requirement checklist aligned with Vercel monochrome theme.
 */
export function PasswordStrengthMeter({
  id,
  password,
  strength,
  strongReadyMessage = 'Strong password — ready for account creation.',
}: PasswordStrengthMeterProps) {
  const requirements = React.useMemo(
    () => [
      { label: '8+ characters', met: strength.checks.minLength },
      {
        label: 'Upper & lowercase',
        met: strength.checks.hasUpper && strength.checks.hasLower,
      },
      { label: 'At least 1 number', met: strength.checks.hasNumber },
      { label: 'Special symbol', met: strength.checks.hasSymbol },
    ],
    [strength.checks]
  );

  return (
    <div
      id={id}
      aria-live="polite"
      className="rounded-lg border border-border/80 bg-surface/60 px-3 py-2.5 space-y-2"
    >
      <div className="flex items-center justify-between gap-2">
        <span className="font-mono text-[10px] uppercase tracking-wider text-muted-foreground">
          Password strength
        </span>
        <span
          className={cn(
            'font-mono text-[11px] font-semibold tracking-tight',
            STRENGTH_TEXT_COLOR[strength.score]
          )}
        >
          {strength.score === 0 ? 'Enter password' : strength.label}
        </span>
      </div>

      <div className="grid grid-cols-4 gap-1.5" aria-hidden="true">
        {[1, 2, 3, 4].map((segment) => {
          const active = strength.score >= segment;
          return (
            <div
              key={segment}
              className={cn(
                'h-1.5 rounded-full transition-colors duration-300 ease-out-strong',
                active ? STRENGTH_BAR_COLOR[strength.score] : 'bg-muted'
              )}
            />
          );
        })}
      </div>

      <ul className="grid grid-cols-2 gap-x-3 gap-y-1 pt-0.5">
        {requirements.map((req) => (
          <li
            key={req.label}
            className={cn(
              'flex items-center gap-1.5 text-[11px] transition-colors',
              req.met ? 'text-emerald-600 dark:text-emerald-400' : 'text-muted-foreground'
            )}
          >
            <IconSwap
              active={req.met}
              className="size-3 shrink-0"
              on={<Check className="size-3" />}
              off={<span className="size-1.5 rounded-full bg-muted-foreground/45" />}
            />
            <span>{req.label}</span>
          </li>
        ))}
      </ul>

      {password.length > 0 && (strength.hint || strength.score === 4) && (
        <p
          className={cn(
            'text-[11px] leading-snug pt-0.5',
            !strength.isAcceptable
              ? 'text-rose-600 dark:text-rose-400'
              : strength.score === 4
                ? 'text-emerald-600 dark:text-emerald-400'
                : 'text-muted-foreground'
          )}
        >
          {strength.score === 4 ? strongReadyMessage : strength.hint}
        </p>
      )}
    </div>
  );
}

interface ConfirmPasswordFeedbackProps {
  id: string;
  confirmState: ConfirmPasswordState;
  showRequiredEmpty: boolean;
}

export function ConfirmPasswordFeedback({
  id,
  confirmState,
  showRequiredEmpty,
}: ConfirmPasswordFeedbackProps) {
  return (
    <div id={id} aria-live="polite">
      {confirmState === 'matched' && (
        <p className="flex items-center gap-1.5 text-[11px] text-emerald-600 dark:text-emerald-400">
          <CheckCircle2 className="size-3.5 shrink-0" />
          <span>Passwords match</span>
        </p>
      )}
      {confirmState === 'mismatch' && (
        <p className="flex items-center gap-1.5 text-[11px] text-rose-600 dark:text-rose-400">
          <AlertCircle className="size-3.5 shrink-0" />
          <span>Passwords do not match</span>
        </p>
      )}
      {showRequiredEmpty && (
        <p className="flex items-center gap-1.5 text-[11px] text-rose-600 dark:text-rose-400">
          <AlertCircle className="size-3.5 shrink-0" />
          <span>Please confirm your password</span>
        </p>
      )}
    </div>
  );
}
