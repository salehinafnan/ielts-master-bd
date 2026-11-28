/**
 * Industry-standard client-side password strength & registration validation helpers.
 * Mirrors NIST SP 800-63B guidance: prioritizes length + uniqueness while checking
 * character variety, common/leeted breached roots, sequences/repeats, and personal info.
 */

export type PasswordStrengthScore = 0 | 1 | 2 | 3 | 4;

export type PasswordStrengthLabel = 'Empty' | 'Weak' | 'Fair' | 'Good' | 'Strong';

export interface PasswordChecks {
  minLength: boolean;
  hasLower: boolean;
  hasUpper: boolean;
  hasNumber: boolean;
  hasSymbol: boolean;
  hasLongLength: boolean;
}

export interface PasswordContext {
  fullName?: string;
  email?: string;
}

export interface PasswordStrengthResult {
  score: PasswordStrengthScore;
  label: PasswordStrengthLabel;
  checks: PasswordChecks;
  varietyCount: number;
  hasCommonPattern: boolean;
  hasSequenceOrRepeat: boolean;
  hasPersonalInfo: boolean;
  isAcceptable: boolean;
  hint: string | null;
}

export type ConfirmPasswordState = 'empty' | 'typing_match' | 'matched' | 'mismatch';

export const MIN_PASSWORD_LENGTH = 8;
export const RECOMMENDED_LONG_PASSWORD_LENGTH = 12;

const COMMON_PASSWORD_ROOTS = new Set([
  'password',
  'passwrd',
  'qwerty',
  'qwertyui',
  'qwertyuiop',
  'asdfgh',
  'asdfghjk',
  'zxcvbn',
  'zxcvbnm',
  'admin',
  'administrator',
  'welcome',
  'letmein',
  'iloveyou',
  'monkey',
  'dragon',
  'football',
  'baseball',
  'superman',
  'trustno',
  'default',
  'changeme',
  'abcdef',
  'abcdefg',
  'abcdefgh',
  'ieltsmaster',
]);

const SEQUENCE_TRACKS = [
  '0123456789',
  'abcdefghijklmnopqrstuvwxyz',
  'qwertyuiop',
  'asdfghjkl',
  'zxcvbnm',
];

function normalizeLeet(value: string): string {
  return value
    .replace(/0/g, 'o')
    .replace(/[1!|]/g, 'i')
    .replace(/3/g, 'e')
    .replace(/[4@]/g, 'a')
    .replace(/[5$]/g, 's')
    .replace(/7/g, 't')
    .replace(/9/g, 'g');
}

function detectCommonPattern(password: string): boolean {
  const lower = password.toLowerCase();
  const compact = lower.replace(/[^a-z0-9]/g, '');

  if (/^(.)\1+$/.test(compact) && compact.length > 0) {
    return true;
  }

  const alphaOnly = lower.replace(/[^a-z]/g, '');
  if ((alphaOnly === 'test' || alphaOnly === 'ielts') && password.length < 14) {
    return true;
  }

  // Decode common leetspeak substitutions (preserving digits/symbols around the root)
  const leetDecoded = normalizeLeet(lower);
  const deLeetedAlpha = leetDecoded.replace(/[^a-z]/g, '');
  if (COMMON_PASSWORD_ROOTS.has(deLeetedAlpha) && password.length < 16) {
    return true;
  }

  if (password.length < 16) {
    for (const root of COMMON_PASSWORD_ROOTS) {
      if (root.length >= 6) {
        if (lower.includes(root) || leetDecoded.includes(root)) {
          return true;
        }
      } else {
        const boundaryPattern = new RegExp(`(?:^|[^a-z])${root}(?:[^a-z]|$)`);
        if (boundaryPattern.test(lower) || boundaryPattern.test(leetDecoded)) {
          return true;
        }
      }
    }
  }

  // Catch bare numeric sequences like 12345678 / 87654321
  if (/^\d+$/.test(compact) && compact.length <= 12) {
    return true;
  }

  return false;
}

function detectSequenceOrRepeat(password: string): boolean {
  if (/(.)\1{3,}/.test(password)) {
    return true;
  }
  if (password.length < 12 && /(.)\1{2,}/.test(password)) {
    return true;
  }

  const lower = password.toLowerCase();
  for (const track of SEQUENCE_TRACKS) {
    const reversed = track.split('').reverse().join('');
    for (let i = 0; i <= track.length - 4; i++) {
      const forwardSlice = track.slice(i, i + 4);
      const reverseSlice = reversed.slice(i, i + 4);
      if (lower.includes(forwardSlice) || lower.includes(reverseSlice)) {
        return true;
      }
    }
  }

  return false;
}

function detectPersonalInfo(password: string, context?: PasswordContext): boolean {
  if (!context) return false;
  const lower = password.toLowerCase();
  const normalized = lower.replace(/[^a-z0-9]/g, '');
  const tokens = new Set<string>();

  if (context.fullName) {
    const cleanName = context.fullName.toLowerCase().replace(/[^a-z0-9]/g, '');
    if (cleanName.length >= 4) {
      tokens.add(cleanName);
    }
    for (const part of context.fullName.toLowerCase().split(/[\s._-]+/)) {
      const clean = part.replace(/[^a-z0-9]/g, '');
      if (clean.length >= 4) {
        tokens.add(clean);
      }
    }
  }

  if (context.email && context.email.includes('@')) {
    const localPart = context.email.split('@')[0].toLowerCase();
    const cleanLocal = localPart.replace(/[^a-z0-9]/g, '');
    if (cleanLocal.length >= 4) {
      tokens.add(cleanLocal);
    }
    for (const part of localPart.split(/[._+-]+/)) {
      const clean = part.replace(/[^a-z0-9]/g, '');
      if (clean.length >= 4) {
        tokens.add(clean);
      }
    }
  }

  for (const token of tokens) {
    if (lower.includes(token) || normalized.includes(token)) {
      return true;
    }
  }

  return false;
}

const SCORE_LABELS: Record<PasswordStrengthScore, PasswordStrengthLabel> = {
  0: 'Empty',
  1: 'Weak',
  2: 'Fair',
  3: 'Good',
  4: 'Strong',
};

/**
 * Evaluates password strength on a 0..4 scale (`Empty`..`Strong`) with concrete improvement hints.
 */
export function evaluatePasswordStrength(
  password: string,
  context?: PasswordContext
): PasswordStrengthResult {
  const checks: PasswordChecks = {
    minLength: password.length >= MIN_PASSWORD_LENGTH,
    hasLower: /[a-z]/.test(password),
    hasUpper: /[A-Z]/.test(password),
    hasNumber: /[0-9]/.test(password),
    hasSymbol: /[^A-Za-z0-9\s]/.test(password),
    hasLongLength: password.length >= RECOMMENDED_LONG_PASSWORD_LENGTH,
  };

  const varietyCount = [
    checks.hasLower,
    checks.hasUpper,
    checks.hasNumber,
    checks.hasSymbol,
  ].filter(Boolean).length;

  if (password.length === 0) {
    return {
      score: 0,
      label: 'Empty',
      checks,
      varietyCount: 0,
      hasCommonPattern: false,
      hasSequenceOrRepeat: false,
      hasPersonalInfo: false,
      isAcceptable: false,
      hint: null,
    };
  }

  if (password.trim().length === 0) {
    return {
      score: 1,
      label: 'Weak',
      checks,
      varietyCount: 0,
      hasCommonPattern: true,
      hasSequenceOrRepeat: true,
      hasPersonalInfo: false,
      isAcceptable: false,
      hint: 'Password cannot be blank spaces.',
    };
  }

  const hasCommonPattern = detectCommonPattern(password);
  const hasSequenceOrRepeat = detectSequenceOrRepeat(password);
  const hasPersonalInfo = detectPersonalInfo(password, context);

  let score: PasswordStrengthScore;

  if (!checks.minLength) {
    score = 1;
  } else if (varietyCount < 2 && password.length < 14) {
    score = 1;
  } else {
    let points = 1; // >= 8 chars
    if (password.length >= 10) points += 1;
    if (password.length >= 12) points += 1;
    if (password.length >= 16) points += 1;
    points += varietyCount;

    if (points <= 3) {
      score = 2;
    } else if (points <= 5) {
      score = 3;
    } else {
      score = 4;
    }
  }

  if (hasCommonPattern) {
    score = 1;
  } else if (hasPersonalInfo) {
    score = password.length >= 16 ? (Math.min(score, 2) as PasswordStrengthScore) : 1;
  } else if (hasSequenceOrRepeat && score > 1) {
    score = (score - 1) as PasswordStrengthScore;
  }

  let hint: string | null = null;
  if (!checks.minLength) {
    hint = `Use at least ${MIN_PASSWORD_LENGTH} characters (${MIN_PASSWORD_LENGTH - password.length} more needed).`;
  } else if (hasPersonalInfo) {
    hint = 'Avoid including your name or email in your password.';
  } else if (hasCommonPattern) {
    hint = 'Too predictable. Avoid common words or simple number sequences.';
  } else if (hasSequenceOrRepeat) {
    hint = 'Avoid repeated characters or keyboard sequences like "1234" or "abcd".';
  } else if (varietyCount < 2) {
    hint = 'Mix uppercase letters, numbers, or symbols so your password is not Weak.';
  } else if (score === 2) {
    hint = 'Add a number or symbol to strengthen your password.';
  } else if (score === 3) {
    hint = checks.hasLongLength
      ? 'Almost there — add a missing character type for Strong.'
      : 'Use 10–12+ characters with mixed character types for Strong.';
  }

  const isAcceptable =
    checks.minLength &&
    score >= 2 &&
    !hasCommonPattern &&
    !hasPersonalInfo &&
    password.trim().length > 0;

  return {
    score,
    label: SCORE_LABELS[score],
    checks,
    varietyCount,
    hasCommonPattern,
    hasSequenceOrRepeat,
    hasPersonalInfo,
    isAcceptable,
    hint,
  };
}

/**
 * Evaluates confirmation match without flashing an error while the user is still typing a matching prefix.
 */
export function evaluateConfirmPassword(
  password: string,
  confirmPassword: string,
  touched: boolean
): ConfirmPasswordState {
  if (confirmPassword.length === 0) {
    return 'empty';
  }
  if (password.length > 0 && confirmPassword === password) {
    return 'matched';
  }
  if (
    !touched &&
    password.length > 0 &&
    confirmPassword.length <= password.length &&
    password.startsWith(confirmPassword)
  ) {
    return 'typing_match';
  }
  return 'mismatch';
}

export interface DisplayNameValidationResult {
  valid: boolean;
  error: string | null;
  trimmedName: string;
}

export const MAX_DISPLAY_NAME_LENGTH = 100;

export function validateDisplayName(fullName: string): DisplayNameValidationResult {
  const trimmedName = fullName.trim();
  if (trimmedName.length < 2) {
    return {
      valid: false,
      error: 'Please enter your full name (at least 2 characters).',
      trimmedName,
    };
  }
  if (trimmedName.length > MAX_DISPLAY_NAME_LENGTH) {
    return {
      valid: false,
      error: `Full name must be ${MAX_DISPLAY_NAME_LENGTH} characters or fewer.`,
      trimmedName,
    };
  }
  return {
    valid: true,
    error: null,
    trimmedName,
  };
}

export interface PasswordUpdateValidationResult {
  valid: boolean;
  error: string | null;
  field: 'currentPassword' | 'password' | 'confirmPassword' | null;
}

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export function isValidEmail(email: string): boolean {
  return EMAIL_PATTERN.test(email.trim());
}

/**
 * Shared validator for new-password creation (registration, password reset, and profile updates).
 */
export function validatePasswordUpdate(input: {
  password: string;
  confirmPassword: string;
  currentPassword?: string;
  requireCurrentPassword?: boolean;
  context?: PasswordContext;
}): PasswordUpdateValidationResult {
  if (input.requireCurrentPassword && (!input.currentPassword || input.currentPassword.length === 0)) {
    return {
      valid: false,
      error: 'Please enter your current password.',
      field: 'currentPassword',
    };
  }

  const strength = evaluatePasswordStrength(input.password, input.context);

  if (!strength.checks.minLength) {
    return {
      valid: false,
      error: `Password must be at least ${MIN_PASSWORD_LENGTH} characters long.`,
      field: 'password',
    };
  }

  if (!strength.isAcceptable) {
    return {
      valid: false,
      error:
        strength.hint ||
        'Please choose a stronger password with mixed letters, numbers, or symbols.',
      field: 'password',
    };
  }

  if (input.requireCurrentPassword && input.currentPassword === input.password) {
    return {
      valid: false,
      error: 'New password must be different from your current password.',
      field: 'password',
    };
  }

  if (input.confirmPassword.length === 0) {
    return {
      valid: false,
      error: 'Please confirm your password.',
      field: 'confirmPassword',
    };
  }

  if (input.password !== input.confirmPassword) {
    return {
      valid: false,
      error: 'Passwords do not match. Please re-enter carefully.',
      field: 'confirmPassword',
    };
  }

  return {
    valid: true,
    error: null,
    field: null,
  };
}

export interface RegistrationValidationResult {
  valid: boolean;
  error: string | null;
  field: 'fullName' | 'email' | 'password' | 'confirmPassword' | null;
  trimmedName: string;
  trimmedEmail: string;
}

export function validateRegistrationFields(input: {
  fullName: string;
  email: string;
  password: string;
  confirmPassword: string;
}): RegistrationValidationResult {
  const nameResult = validateDisplayName(input.fullName);
  const trimmedName = nameResult.trimmedName;
  const trimmedEmail = input.email.trim();

  if (!nameResult.valid) {
    return {
      valid: false,
      error: nameResult.error,
      field: 'fullName',
      trimmedName,
      trimmedEmail,
    };
  }

  if (!isValidEmail(trimmedEmail)) {
    return {
      valid: false,
      error: 'Please enter a valid email address.',
      field: 'email',
      trimmedName,
      trimmedEmail,
    };
  }

  const passwordResult = validatePasswordUpdate({
    password: input.password,
    confirmPassword: input.confirmPassword,
    context: {
      fullName: trimmedName,
      email: trimmedEmail,
    },
  });

  if (!passwordResult.valid) {
    return {
      valid: false,
      error: passwordResult.error,
      field: passwordResult.field === 'confirmPassword' ? 'confirmPassword' : 'password',
      trimmedName,
      trimmedEmail,
    };
  }

  return {
    valid: true,
    error: null,
    field: null,
    trimmedName,
    trimmedEmail,
  };
}
