import { NextRequest, NextResponse } from 'next/server';
import type { EmailOtpType } from '@supabase/supabase-js';
import { createClient } from '@/lib/supabase/server';

export async function GET(request: NextRequest) {
  const { searchParams, origin } = new URL(request.url);
  const code = searchParams.get('code');
  const tokenHash = searchParams.get('token_hash');
  const type = searchParams.get('type') as EmailOtpType | null;
  const errorDescription = searchParams.get('error_description');
  const next = searchParams.get('redirectTo') || '/dashboard';
  const safeNext = next.startsWith('/') && !next.startsWith('//') ? next : '/dashboard';

  if (errorDescription) {
    const errorTarget = safeNext.startsWith('/reset-password') ? '/reset-password' : '/login';
    return NextResponse.redirect(
      `${origin}${errorTarget}?error=${encodeURIComponent(errorDescription)}`
    );
  }

  const supabase = await createClient();
  let authenticatedUser: {
    id: string;
    email?: string | null;
    user_metadata?: Record<string, unknown>;
  } | null = null;

  if (code) {
    const { data, error } = await supabase.auth.exchangeCodeForSession(code);
    if (!error && data.user) {
      authenticatedUser = data.user;
    }
  } else if (tokenHash && type) {
    const { data, error } = await supabase.auth.verifyOtp({
      type,
      token_hash: tokenHash,
    });
    if (!error && data.user) {
      authenticatedUser = data.user;
    }
  }

  if (authenticatedUser) {
    const metadataFullName =
      typeof authenticatedUser.user_metadata?.full_name === 'string'
        ? authenticatedUser.user_metadata.full_name.trim()
        : '';
    const metadataName =
      typeof authenticatedUser.user_metadata?.name === 'string'
        ? authenticatedUser.user_metadata.name.trim()
        : '';
    const fallbackName =
      metadataFullName ||
      metadataName ||
      authenticatedUser.email?.split('@')[0] ||
      'Student';

    // Preserve any custom full_name set in profiles instead of overwriting it
    // on subsequent OAuth logins or password-recovery callbacks.
    const { data: existingProfile } = await supabase
      .from('profiles')
      .select('id, full_name, email')
      .eq('id', authenticatedUser.id)
      .maybeSingle();

    if (!existingProfile) {
      await supabase.from('profiles').insert({
        id: authenticatedUser.id,
        email: authenticatedUser.email || '',
        full_name: fallbackName,
      });
    } else {
      const updates: { email?: string; full_name?: string } = {};
      if (authenticatedUser.email && existingProfile.email !== authenticatedUser.email) {
        updates.email = authenticatedUser.email;
      }
      if (!existingProfile.full_name || existingProfile.full_name.trim().length === 0) {
        updates.full_name = fallbackName;
      }
      if (Object.keys(updates).length > 0) {
        await supabase.from('profiles').update(updates).eq('id', authenticatedUser.id);
      }
    }

    return NextResponse.redirect(`${origin}${safeNext}`);
  }

  const failureTarget =
    safeNext.startsWith('/reset-password') || type === 'recovery' ? '/reset-password' : '/login';
  const failureMessage =
    failureTarget === '/reset-password'
      ? 'Your password reset link is invalid or has expired. Please request a new one.'
      : 'Could not authenticate user';

  return NextResponse.redirect(
    `${origin}${failureTarget}?error=${encodeURIComponent(failureMessage)}`
  );
}
