'use client';

import * as React from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { ArrowRight, LogOut, Menu, X } from 'lucide-react';
import { ThemeToggle } from '@/components/theme/ThemeToggle';
import { IconSwap } from '@/components/motion/IconSwap';
import { TextSwap } from '@/components/motion/TextSwap';
import { Badge } from '@/components/ui/badge';
import { Button, buttonVariants } from '@/components/ui/button';
import { PLAN_SHORT_LABEL } from '@/lib/subscription';
import type { SubscriptionTier } from '@/lib/types';
import { useExamStore } from '@/store/useExamStore';
import { cn } from 'cn';

export interface HomeAuthSummary {
  isSignedIn: boolean;
  displayName: string;
  displayEmail: string;
  avatarInitial: string;
  effectiveTier: SubscriptionTier;
}

const NAV_LINKS = [
  { href: '/academy', label: 'Curriculum' },
  { href: '/tests', label: 'Mock Tests' },
  { href: '/cambridge-grader', label: 'Cambridge Grader' },
  { href: '/pricing', label: 'Pricing' },
] as const;

export function HomeMobileMenu({ auth }: { auth: HomeAuthSummary }) {
  const router = useRouter();
  const [mobileMenuOpen, setMobileMenuOpen] = React.useState(false);
  const [signingOut, setSigningOut] = React.useState(false);

  const activeTierLabel =
    auth.effectiveTier !== 'free' ? PLAN_SHORT_LABEL[auth.effectiveTier] : 'Free Tier';

  const handleSignOut = async () => {
    setSigningOut(true);
    try {
      useExamStore.getState().resetExam();
      await fetch('/api/auth/signout', { method: 'POST' });
      setMobileMenuOpen(false);
      router.refresh();
    } finally {
      setSigningOut(false);
    }
  };

  return (
    <>
      <div className="flex items-center gap-2 lg:hidden">
        <ThemeToggle variant="icon" />
        <Button
          type="button"
          variant="outline"
          size="icon-sm"
          aria-label={mobileMenuOpen ? 'Close menu' : 'Open menu'}
          aria-expanded={mobileMenuOpen}
          aria-controls="home-mobile-menu"
          onClick={() => setMobileMenuOpen((prev) => !prev)}
        >
          <IconSwap
            active={mobileMenuOpen}
            on={<X className="size-4" />}
            off={<Menu className="size-4" />}
          />
        </Button>
      </div>

      <div
        id="home-mobile-menu"
        data-open={mobileMenuOpen}
        inert={!mobileMenuOpen}
        className={cn(
          'disclosure absolute inset-x-0 top-14 z-50 bg-background lg:hidden',
          mobileMenuOpen && 'border-b border-border shadow-sm'
        )}
      >
        <div>
          <div className="border-t border-border px-4 py-4">
            <nav className="flex flex-col gap-1" aria-label="Mobile navigation">
              {NAV_LINKS.map((item) => (
                <Link
                  key={item.href}
                  href={item.href}
                  onClick={() => setMobileMenuOpen(false)}
                  className="rounded-lg px-3 py-2 text-sm text-muted-foreground transition-colors hover:bg-muted hover:text-foreground"
                >
                  {item.label}
                </Link>
              ))}
            </nav>
            <div className="mt-4 flex flex-col gap-2 border-t border-border pt-4">
              <div className="flex items-center justify-between pb-2">
                <span className="text-xs font-medium text-muted-foreground">Appearance</span>
                <ThemeToggle variant="segmented" />
              </div>
              {auth.isSignedIn ? (
                <>
                  <Link
                    href="/profile"
                    onClick={() => setMobileMenuOpen(false)}
                    className="flex items-center justify-between gap-3 rounded-lg border border-border bg-surface px-3 py-2.5 transition-colors hover:bg-muted"
                  >
                    <div className="flex items-center gap-2.5 min-w-0">
                      <span className="flex size-7 shrink-0 items-center justify-center rounded-full border border-border bg-foreground font-mono text-xs font-semibold text-background">
                        {auth.avatarInitial}
                      </span>
                      <div className="min-w-0">
                        <p className="truncate text-xs font-medium text-foreground">
                          {auth.displayName}
                        </p>
                        <p className="truncate text-[11px] text-muted-foreground">
                          {auth.displayEmail}
                        </p>
                      </div>
                    </div>
                    <Badge
                      variant={auth.effectiveTier !== 'free' ? 'info' : 'secondary'}
                      className="shrink-0 text-[10px]"
                    >
                      {activeTierLabel}
                    </Badge>
                  </Link>
                  <Link
                    href="/dashboard"
                    onClick={() => setMobileMenuOpen(false)}
                    className={cn(
                      buttonVariants({ variant: 'default', size: 'default' }),
                      'w-full gap-1.5'
                    )}
                  >
                    <span>Go to Dashboard</span>
                    <ArrowRight className="size-4" />
                  </Link>
                  <Button
                    type="button"
                    variant="outline"
                    size="default"
                    loading={signingOut}
                    onClick={handleSignOut}
                    className="w-full gap-1.5"
                  >
                    <LogOut className="size-3.5" />
                    <TextSwap>{signingOut ? 'Signing Out…' : 'Sign Out'}</TextSwap>
                  </Button>
                </>
              ) : (
                <>
                  <Link
                    href="/login"
                    onClick={() => setMobileMenuOpen(false)}
                    className={cn(buttonVariants({ variant: 'outline', size: 'default' }), 'w-full')}
                  >
                    Sign In
                  </Link>
                  <Link
                    href="/dashboard"
                    onClick={() => setMobileMenuOpen(false)}
                    className={cn(buttonVariants({ variant: 'default', size: 'default' }), 'w-full')}
                  >
                    Start Practicing
                  </Link>
                </>
              )}
            </div>
          </div>
        </div>
      </div>
    </>
  );
}
