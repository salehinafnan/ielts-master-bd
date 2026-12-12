import * as React from 'react';
import { Suspense } from 'react';
import Link from 'next/link';
import {
  ArrowRight,
  ArrowUpRight,
  Check,
  Cpu,
  Layers,
  Monitor,
  Radar,
  ShieldCheck,
  Sparkles,
} from 'lucide-react';
import { BrandLogo } from '@/components/brand/BrandLogo';
import { ThemeToggle } from '@/components/theme/ThemeToggle';
import { buttonVariants } from '@/components/ui/button-variants';
import { HomeMobileMenu, type HomeAuthSummary } from '@/components/home/HomeNavControls';
import { HeroShowcaseTabs } from '@/components/home/HeroShowcaseTabs';
import { TextReveal } from '@/components/motion/TextReveal';
import { getServerUserAndProfile } from '@/lib/server-auth';
import { getEffectiveTierAt } from '@/lib/subscription';
import { cn } from 'cn';

const NAV_LINKS = [
  { href: '/academy', label: 'Curriculum' },
  { href: '/tests', label: 'Mock Tests' },
  { href: '/cambridge-grader', label: 'Cambridge Grader' },
  { href: '/pricing', label: 'Pricing' },
] as const;

const FEATURE_CARDS = [
  {
    index: '01 / CURRICULUM',
    title: '5-Step Learning Sprints',
    description:
      'Focused modules covering CD-IELTS mechanics, acoustic traps, T/F/NG logic, PEEL essays, and Bangla L1 grammar.',
    href: '/academy',
    cta: 'Explore Academy',
    icon: Layers,
  },
  {
    index: '02 / EXAM ENGINE',
    title: 'Authentic CD-IELTS UI',
    description:
      'True Inspera split-screen Reading, right-click text highlighting, inline sticky notes, Q1-40 review palette, and power-cut recovery.',
    href: '/tests',
    cta: 'Launch Simulator',
    icon: Monitor,
  },
  {
    index: '03 / AI GRADING',
    title: 'Examiner Vision & Cliché Filter',
    description:
      'Flags memorized coaching templates like "plethora" or "every coin has two sides" while scoring all 4 Cambridge criteria.',
    href: '/cambridge-grader',
    cta: 'Grade an Essay',
    icon: Sparkles,
  },
  {
    index: '04 / DIAGNOSTICS',
    title: 'Bangla L1 Blindspot Radar',
    description:
      'Pinpoints zero-article omissions, locative "-এ / -তে" preposition drift, F, V & Z sound confusion, and 35 WPM typing targets.',
    href: '/dashboard',
    cta: 'Open Radar',
    icon: Radar,
  },
] as const;

const SIGNED_OUT_SUMMARY: HomeAuthSummary = {
  isSignedIn: false,
  displayName: 'Student',
  displayEmail: '',
  avatarInitial: 'S',
  effectiveTier: 'free',
};

async function getHomeAuthSummary(): Promise<HomeAuthSummary> {
  const { user, profile, nowMs } = await getServerUserAndProfile();
  if (!user) return SIGNED_OUT_SUMMARY;

  const metadataName =
    typeof user.user_metadata?.full_name === 'string'
      ? user.user_metadata.full_name
      : typeof user.user_metadata?.name === 'string'
        ? user.user_metadata.name
        : null;
  const displayEmail = user.email || '';
  const displayName = (
    profile?.full_name ||
    metadataName ||
    displayEmail.split('@')[0] ||
    'Student'
  ).trim();

  return {
    isSignedIn: true,
    displayName,
    displayEmail,
    avatarInitial: displayName.charAt(0).toUpperCase() || 'S',
    effectiveTier: profile ? getEffectiveTierAt(profile, nowMs) : 'free',
  };
}

function DesktopSignedOutActions() {
  return (
    <div className="hidden lg:flex items-center gap-2.5 shrink-0">
      <ThemeToggle variant="icon" />
      <Link href="/login" className={buttonVariants({ variant: 'ghost', size: 'sm' })}>
        Sign In
      </Link>
      <Link href="/dashboard" className={buttonVariants({ variant: 'default', size: 'sm' })}>
        Start Practicing
      </Link>
    </div>
  );
}

async function DesktopHeaderAuthActions() {
  const auth = await getHomeAuthSummary();
  if (!auth.isSignedIn) {
    return <DesktopSignedOutActions />;
  }

  return (
    <div className="hidden lg:flex items-center gap-2.5 shrink-0">
      <ThemeToggle variant="icon" />
      <Link
        href="/profile"
        title={auth.displayEmail || 'Profile & Security'}
        className={cn(
          buttonVariants({ variant: 'ghost', size: 'sm' }),
          'gap-2 px-2.5 text-foreground'
        )}
      >
        <span className="flex size-5 shrink-0 items-center justify-center rounded-full border border-border bg-foreground font-mono text-[10px] font-semibold text-background">
          {auth.avatarInitial}
        </span>
        <span className="max-w-[130px] truncate text-xs font-medium">{auth.displayName}</span>
      </Link>
      <Link
        href="/dashboard"
        className={cn(buttonVariants({ variant: 'default', size: 'sm' }), 'gap-1.5')}
      >
        <span>Dashboard</span>
        <ArrowRight className="size-3.5" />
      </Link>
    </div>
  );
}

async function MobileHeaderAuthSlot() {
  const auth = await getHomeAuthSummary();
  return <HomeMobileMenu auth={auth} />;
}

function HeroSignedOutCta() {
  return (
    <div className="mt-8 flex flex-col items-center justify-center gap-3 sm:flex-row">
      <Link
        href="/tests"
        className={cn(
          buttonVariants({ variant: 'default', size: 'lg' }),
          'h-11 w-full px-6 text-sm sm:w-auto'
        )}
      >
        Launch Free Mock Exam
        <ArrowRight className="size-4" />
      </Link>
      <Link
        href="/academy"
        className={cn(
          buttonVariants({ variant: 'outline', size: 'lg' }),
          'h-11 w-full px-6 text-sm sm:w-auto'
        )}
      >
        Explore 5-Step Sprints
      </Link>
    </div>
  );
}

async function HeroAuthCta() {
  const auth = await getHomeAuthSummary();
  if (!auth.isSignedIn) {
    return <HeroSignedOutCta />;
  }

  return (
    <div className="mt-8 flex flex-col items-center justify-center gap-3 sm:flex-row">
      <Link
        href="/dashboard"
        className={cn(
          buttonVariants({ variant: 'default', size: 'lg' }),
          'h-11 w-full px-6 text-sm sm:w-auto'
        )}
      >
        Open Dashboard
        <ArrowRight className="size-4" />
      </Link>
      <Link
        href="/tests"
        className={cn(
          buttonVariants({ variant: 'outline', size: 'lg' }),
          'h-11 w-full px-6 text-sm sm:w-auto'
        )}
      >
        Launch Mock Exam
      </Link>
    </div>
  );
}

function FinalCtaSignedOutBody() {
  return (
    <>
      <div>
        <h2 className="text-xl font-semibold tracking-tight text-foreground sm:text-2xl">
          Ready to measure your real CD-IELTS readiness?
        </h2>
        <p className="mt-1 text-sm text-muted-foreground">
          Start with a full diagnostic mock test or jump directly into 5-step sprints.
        </p>
      </div>
      <div className="flex flex-wrap items-center gap-3">
        <Link href="/register" className={buttonVariants({ variant: 'default', size: 'lg' })}>
          Create Free Account
          <ArrowRight className="size-4" />
        </Link>
        <Link href="/pricing" className={buttonVariants({ variant: 'outline', size: 'lg' })}>
          View Plans
        </Link>
      </div>
    </>
  );
}

async function FinalCtaAuthBody() {
  const auth = await getHomeAuthSummary();
  if (!auth.isSignedIn) {
    return <FinalCtaSignedOutBody />;
  }

  return (
    <>
      <div>
        <h2 className="text-xl font-semibold tracking-tight text-foreground sm:text-2xl">
          Ready to continue your CD-IELTS prep?
        </h2>
        <p className="mt-1 text-sm text-muted-foreground">
          Jump back into your overview dashboard, full mock tests, or 5-step sprints.
        </p>
      </div>
      <div className="flex flex-wrap items-center gap-3">
        <Link href="/dashboard" className={cn(buttonVariants({ variant: 'default', size: 'lg' }), 'gap-2')}>
          <span>Go to Dashboard</span>
          <ArrowRight className="size-4" />
        </Link>
        <Link
          href={auth.effectiveTier === 'pro_1y' ? '/profile' : '/pricing'}
          className={buttonVariants({ variant: 'outline', size: 'lg' })}
        >
          {auth.effectiveTier === 'pro_1y' ? 'Manage Account' : 'View Plans'}
        </Link>
      </div>
    </>
  );
}

async function FooterAuthLinks() {
  const auth = await getHomeAuthSummary();
  if (!auth.isSignedIn) {
    return (
      <Link href="/login" className="hover:text-foreground transition-colors">
        Sign In
      </Link>
    );
  }
  return (
    <>
      <Link href="/dashboard" className="hover:text-foreground transition-colors">
        Dashboard
      </Link>
      <Link href="/profile" className="hover:text-foreground transition-colors">
        Account
      </Link>
    </>
  );
}

export default function Home() {
  return (
    <div className="min-h-screen bg-background text-foreground flex flex-col selection:bg-foreground selection:text-background">
      {/* Sticky Translucent Navigation */}
      <header className="sticky top-0 z-50 border-b border-border bg-background/80 backdrop-blur-md">
        <div className="mx-auto flex h-14 max-w-6xl items-center justify-between gap-4 px-4 sm:px-6">
          <div className="flex items-center gap-8 min-w-0">
            <Link
              href="/"
              className="shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring rounded-md"
              aria-label="IELTS Master BD home"
            >
              <BrandLogo variant="default" />
            </Link>

            <nav className="hidden lg:flex items-center gap-6" aria-label="Primary navigation">
              {NAV_LINKS.map((item) => (
                <Link
                  key={item.href}
                  href={item.href}
                  className="whitespace-nowrap text-sm text-muted-foreground transition-colors hover:text-foreground"
                >
                  {item.label}
                </Link>
              ))}
            </nav>
          </div>

          <Suspense fallback={<DesktopSignedOutActions />}>
            <DesktopHeaderAuthActions />
          </Suspense>

          <Suspense fallback={<HomeMobileMenu auth={SIGNED_OUT_SUMMARY} />}>
            <MobileHeaderAuthSlot />
          </Suspense>
        </div>
      </header>

      <main className="flex-1">
        {/* Hero Section */}
        <section className="relative overflow-hidden border-b border-border">
          <div
            aria-hidden="true"
            className="bg-vercel-grid pointer-events-none absolute inset-0 opacity-60 [mask-image:radial-gradient(ellipse_75%_65%_at_50%_15%,#000_55%,transparent_100%)]"
          />

          <div className="relative mx-auto max-w-6xl px-4 pt-16 pb-14 sm:px-6 sm:pt-24 sm:pb-20">
            <div className="mx-auto max-w-3xl text-center">
              <div className="inline-flex items-center gap-2 rounded-full border border-border bg-background/90 px-3 py-1 text-xs font-medium text-muted-foreground shadow-2xs animate-fade-up">
                <span className="size-1.5 rounded-full bg-emerald-500" aria-hidden="true" />
                <span>Inspera CD-IELTS Fidelity</span>
                <span className="text-border">·</span>
                <span>Built for Bangladesh</span>
              </div>

              <h1 className="mt-6 text-4xl font-semibold tracking-[-0.035em] leading-[1.08] text-foreground sm:text-6xl">
                <TextReveal text="Master the CD-IELTS Exam With Authentic Precision" delay={80} />
              </h1>

              <p
                className="mx-auto mt-5 max-w-2xl text-base leading-relaxed text-muted-foreground sm:text-lg animate-fade-up"
                style={{ '--i': 9 } as React.CSSProperties}
              >
                Practice inside a 1:1 British Council &amp; IDP computer-delivered simulator, eliminate Bangla L1 grammar and acoustic blindspots, and benchmark essays against examiner bands.
              </p>

              <div className="animate-fade-up" style={{ '--i': 11 } as React.CSSProperties}>
                <Suspense fallback={<HeroSignedOutCta />}>
                  <HeroAuthCta />
                </Suspense>
              </div>

              <p
                style={{ '--i': 13 } as React.CSSProperties}
                className="animate-fade-up mt-4 inline-flex items-center gap-1.5 font-mono text-[11px] text-muted-foreground">
                <Monitor className="size-3.5" />
                <span>Recommended on desktop or laptop for 1:1 split-pane exam timing.</span>
              </p>
            </div>

            {/* Interactive 3-Tab Product Showcase */}
            <HeroShowcaseTabs />
          </div>
        </section>

        {/* Architectural 1px Bento Grid */}
        <section className="mx-auto max-w-6xl px-4 py-16 sm:px-6 sm:py-24">
          <div className="max-w-2xl">
            <span className="font-mono text-xs uppercase tracking-widest text-muted-foreground">
              Built for Serious Candidates
            </span>
            <h2 className="mt-2 text-2xl font-semibold tracking-[-0.025em] text-foreground sm:text-3xl">
              Four tightly coupled systems for Band 7.5+ execution.
            </h2>
          </div>

          <div className="mt-10 grid grid-cols-1 gap-px overflow-hidden rounded-xl border border-border bg-border md:grid-cols-2 lg:grid-cols-4">
            {FEATURE_CARDS.map((card) => {
              const Icon = card.icon;
              return (
                <div
                  key={card.index}
                  className="group/more flex flex-col justify-between gap-6 bg-background p-6 transition-colors duration-200 hover:bg-surface/60"
                >
                  <div>
                    <div className="flex items-center justify-between">
                      <span className="font-mono text-[11px] text-muted-foreground">
                        {card.index}
                      </span>
                      <Icon className="size-4 text-muted-foreground transition-[color,transform] duration-300 ease-out-strong group-hover/more:-translate-y-0.5 group-hover/more:text-foreground" />
                    </div>
                    <h3 className="mt-4 text-base font-semibold tracking-tight text-foreground">
                      {card.title}
                    </h3>
                    <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
                      {card.description}
                    </p>
                  </div>

                  <Link
                    href={card.href}
                    className="link-more w-fit text-xs font-medium text-foreground"
                  >
                    <span>{card.cta}</span>
                    <ArrowUpRight className="size-3.5" />
                  </Link>
                </div>
              );
            })}
          </div>

          {/* Local Resilience & Precision Callout Row */}
          <div className="mt-10 grid grid-cols-1 gap-4 sm:grid-cols-3">
            {[
              {
                icon: ShieldCheck,
                title: 'Load-Shedding Safe',
                detail: 'Highlights, sticky notes, and answers persist continuously in local storage so power cuts never erase your progress.',
              },
              {
                icon: Cpu,
                title: 'Criterion-Level Grading',
                detail: 'Separate scoring across TR, CC, LR, and GRA with sentence-level cliché flags tuned against real examiner reports.',
              },
              {
                icon: Check,
                title: 'Exam-Day Pacing',
                detail: 'Authentic Reading split-pane resizing and locked-seek Listening playback train your exact test-day habits.',
              },
            ].map((item) => {
              const Icon = item.icon;
              return (
                <div
                  key={item.title}
                  className="rounded-xl border border-border bg-card p-5"
                >
                  <div className="flex items-center gap-2 text-sm font-medium text-foreground">
                    <Icon className="size-4 text-muted-foreground" />
                    <span>{item.title}</span>
                  </div>
                  <p className="mt-2 text-xs leading-relaxed text-muted-foreground">
                    {item.detail}
                  </p>
                </div>
              );
            })}
          </div>
        </section>

        {/* Final CTA Strip */}
        <section className="border-t border-border bg-surface/50">
          <div className="mx-auto flex max-w-6xl flex-col items-start justify-between gap-6 px-4 py-14 sm:flex-row sm:items-center sm:px-6">
            <Suspense fallback={<FinalCtaSignedOutBody />}>
              <FinalCtaAuthBody />
            </Suspense>
          </div>
        </section>
      </main>

      {/* Footer */}
      <footer className="border-t border-border bg-background">
        <div className="mx-auto flex max-w-6xl flex-col gap-6 px-4 py-8 sm:flex-row sm:items-center sm:justify-between sm:px-6">
          <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:gap-4">
            <BrandLogo variant="compact" />
            <span className="text-xs text-muted-foreground">
              © 2026 IELTS Master BD. All rights reserved.
            </span>
          </div>

          <div className="flex flex-wrap items-center gap-5 text-xs text-muted-foreground">
            {NAV_LINKS.map((item) => (
              <Link key={item.href} href={item.href} className="hover:text-foreground transition-colors">
                {item.label}
              </Link>
            ))}
            <Link href="/privacy" className="hover:text-foreground transition-colors">
              Privacy
            </Link>
            <Link href="/terms" className="hover:text-foreground transition-colors">
              Terms
            </Link>
            <Suspense
              fallback={
                <Link href="/login" className="hover:text-foreground transition-colors">
                  Sign In
                </Link>
              }
            >
              <FooterAuthLinks />
            </Suspense>
            <ThemeToggle variant="segmented" />
          </div>
        </div>
      </footer>
    </div>
  );
}
