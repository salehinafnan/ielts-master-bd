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

export interface RegistrationValidationResult {
  valid: boolean;
  error: string | null;
  field: 'fullName' | 'email' | 'password' | 'confirmPassword' | null;
  trimmedName: string;
  trimmedEmail: string;
}

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export function validateRegistrationFields(input: {
  fullName: string;
  email: string;
  password: string;
  confirmPassword: string;
}): RegistrationValidationResult {
  const trimmedName = input.fullName.trim();
  const trimmedEmail = input.email.trim();

  if (trimmedName.length < 2) {
    return {
      valid: false,
      error: 'Please enter your full name (at least 2 characters).',
      field: 'fullName',
      trimmedName,
      trimmedEmail,
    };
  }

  if (!EMAIL_PATTERN.test(trimmedEmail)) {
    return {
      valid: false,
      error: 'Please enter a valid email address.',
      field: 'email',
      trimmedName,
      trimmedEmail,
    };
  }

  const strength = evaluatePasswordStrength(input.password, {
    fullName: trimmedName,
    email: trimmedEmail,
  });

  if (!strength.checks.minLength) {
    return {
      valid: false,
      error: `Password must be at least ${MIN_PASSWORD_LENGTH} characters long.`,
      field: 'password',
      trimmedName,
      trimmedEmail,
    };
  }

  if (!strength.isAcceptable) {
    return {
      valid: false,
      error:
        strength.hint ||
        'Please choose a stronger password with mixed letters, numbers, or symbols.',
      field: 'password',
      trimmedName,
      trimmedEmail,
    };
  }

  if (input.confirmPassword.length === 0) {
    return {
      valid: false,
      error: 'Please confirm your password.',
      field: 'confirmPassword',
      trimmedName,
      trimmedEmail,
    };
  }

  if (input.password !== input.confirmPassword) {
    return {
      valid: false,
      error: 'Passwords do not match. Please re-enter carefully.',
      field: 'confirmPassword',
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
