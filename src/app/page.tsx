'use client';

import * as React from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import {
  ArrowRight,
  ArrowUpRight,
  Check,
  Clock,
  Cpu,
  FileText,
  Flag,
  Highlighter,
  Layers,
  LogOut,
  Menu,
  Monitor,
  Radar,
  ShieldCheck,
  Sparkles,
  X,
} from 'lucide-react';
import { BrandLogo } from '@/components/brand/BrandLogo';
import { ThemeToggle } from '@/components/theme/ThemeToggle';
import { Badge } from '@/components/ui/badge';
import { Button, buttonVariants } from '@/components/ui/button';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { subscribeProfileUpdated } from '@/lib/profile-events';
import { getEffectiveTierAt, PLAN_SHORT_LABEL } from '@/lib/subscription';
import { createClient } from '@/lib/supabase/client';
import type { SubscriptionTier } from '@/lib/types';
import { useExamStore } from '@/store/useExamStore';
import type { User } from '@supabase/supabase-js';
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

const BLINDSPOT_ROWS = [
  {
    code: 'L1-ART',
    pattern: 'Zero-article omission before singular countables',
    example: '"Government should build bridge" -> "a bridge"',
    impact: '+0.5 GRA',
    severity: 'warning' as const,
  },
  {
    code: 'L1-LOC',
    pattern: 'Locative "-এ / -তে" preposition transfer',
    example: '"on Dhaka University" -> "at Dhaka University"',
    impact: '+0.5 LR',
    severity: 'warning' as const,
  },
  {
    code: 'L1-PHO',
    pattern: 'F, V & Z consonant clarity',
    example: '"ferry" vs "very" & "zero" sound drill',
    impact: 'Listening P1',
    severity: 'info' as const,
  },
  {
    code: 'CD-WPM',
    pattern: 'Keyboard throughput for 250+ word Task 2',
    example: '38 WPM sustained · 6m 20s revision buffer',
    impact: 'On Target',
    severity: 'success' as const,
  },
] as const;

export default function Home() {
  const router = useRouter();
  const supabase = React.useMemo(() => createClient(), []);
  const [mobileMenuOpen, setMobileMenuOpen] = React.useState(false);
  const [sessionUser, setSessionUser] = React.useState<User | null>(null);
  const [profileName, setProfileName] = React.useState<string | null>(null);
  const [effectiveTier, setEffectiveTier] = React.useState<SubscriptionTier>('free');
  const [signingOut, setSigningOut] = React.useState(false);

  React.useEffect(() => {
    let active = true;

    async function loadProfileForUser(user: User) {
      try {
        const { data } = await supabase
          .from('profiles')
          .select('full_name, subscription_tier, subscription_expires_at')
          .eq('id', user.id)
          .maybeSingle();

        if (!active || !data) return;
        setProfileName(data.full_name || null);
        setEffectiveTier(getEffectiveTierAt(data, Date.now()));
      } catch {
        // Keep metadata fallback if profile query fails
      }
    }

    async function syncAuthState() {
      try {
        const {
          data: { session },
        } = await supabase.auth.getSession();

        if (!active) return;
        if (session?.user) {
          setSessionUser(session.user);
        }

        const {
          data: { user },
        } = await supabase.auth.getUser();

        if (!active) return;

        if (!user) {
          setSessionUser(null);
          setProfileName(null);
          setEffectiveTier('free');
          return;
        }

        setSessionUser(user);
        await loadProfileForUser(user);
      } catch {
        // Leave signed-out fallback if auth check fails
      }
    }

    syncAuthState();

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((_event, session) => {
      if (!active) return;
      const nextUser = session?.user ?? null;
      setSessionUser(nextUser);
      if (!nextUser) {
        setProfileName(null);
        setEffectiveTier('free');
      } else {
        loadProfileForUser(nextUser);
      }
    });

    const unsubscribeProfile = subscribeProfileUpdated((detail) => {
      if (detail.full_name !== undefined) {
        setProfileName(detail.full_name);
      }
    });

    return () => {
      active = false;
      subscription.unsubscribe();
      unsubscribeProfile();
    };
  }, [supabase]);

  const handleSignOut = async () => {
    setSigningOut(true);
    try {
      useExamStore.getState().resetExam();
      await supabase.auth.signOut();
      setSessionUser(null);
      setProfileName(null);
      setEffectiveTier('free');
      setMobileMenuOpen(false);
      router.refresh();
    } finally {
      setSigningOut(false);
    }
  };

  const metadataName =
    typeof sessionUser?.user_metadata?.full_name === 'string'
      ? sessionUser.user_metadata.full_name
      : typeof sessionUser?.user_metadata?.name === 'string'
        ? sessionUser.user_metadata.name
        : null;
  const displayEmail = sessionUser?.email || '';
  const displayName = (profileName || metadataName || displayEmail.split('@')[0] || 'Student').trim();
  const avatarInitial = displayName.charAt(0).toUpperCase() || 'S';
  const activeTierLabel = effectiveTier !== 'free' ? PLAN_SHORT_LABEL[effectiveTier] : 'Free Tier';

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

          <div className="hidden lg:flex items-center gap-2.5 shrink-0">
            <ThemeToggle variant="icon" />
            {sessionUser ? (
              <>
                <Link
                  href="/profile"
                  title={displayEmail || 'Profile & Security'}
                  className={cn(
                    buttonVariants({ variant: 'ghost', size: 'sm' }),
                    'gap-2 px-2.5 text-foreground'
                  )}
                >
                  <span className="flex size-5 shrink-0 items-center justify-center rounded-full border border-border bg-foreground font-mono text-[10px] font-semibold text-background">
                    {avatarInitial}
                  </span>
                  <span className="max-w-[130px] truncate text-xs font-medium">
                    {displayName}
                  </span>
                </Link>
                <Link
                  href="/dashboard"
                  className={cn(buttonVariants({ variant: 'default', size: 'sm' }), 'gap-1.5')}
                >
                  <span>Dashboard</span>
                  <ArrowRight className="size-3.5" />
                </Link>
              </>
            ) : (
              <>
                <Link
                  href="/login"
                  className={buttonVariants({ variant: 'ghost', size: 'sm' })}
                >
                  Sign In
                </Link>
                <Link
                  href="/dashboard"
                  className={buttonVariants({ variant: 'default', size: 'sm' })}
                >
                  Start Practicing
                </Link>
              </>
            )}
          </div>

          <div className="flex items-center gap-2 lg:hidden">
            <ThemeToggle variant="icon" />
            <Button
              type="button"
              variant="outline"
              size="icon-sm"
              aria-label={mobileMenuOpen ? 'Close menu' : 'Open menu'}
              aria-expanded={mobileMenuOpen}
              onClick={() => setMobileMenuOpen((prev) => !prev)}
            >
              {mobileMenuOpen ? <X className="size-4" /> : <Menu className="size-4" />}
            </Button>
          </div>
        </div>

        {mobileMenuOpen && (
          <div className="border-t border-border bg-background px-4 py-4 lg:hidden">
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
              {sessionUser ? (
                <>
                  <Link
                    href="/profile"
                    onClick={() => setMobileMenuOpen(false)}
                    className="flex items-center justify-between gap-3 rounded-lg border border-border bg-surface px-3 py-2.5 transition-colors hover:bg-muted"
                  >
                    <div className="flex items-center gap-2.5 min-w-0">
                      <span className="flex size-7 shrink-0 items-center justify-center rounded-full border border-border bg-foreground font-mono text-xs font-semibold text-background">
                        {avatarInitial}
                      </span>
                      <div className="min-w-0">
                        <p className="truncate text-xs font-medium text-foreground">
                          {displayName}
                        </p>
                        <p className="truncate text-[11px] text-muted-foreground">
                          {displayEmail}
                        </p>
                      </div>
                    </div>
                    <Badge
                      variant={effectiveTier !== 'free' ? 'info' : 'secondary'}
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
                    <span>{signingOut ? 'Signing Out...' : 'Sign Out'}</span>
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
        )}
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
              <div className="inline-flex items-center gap-2 rounded-full border border-border bg-background/90 px-3 py-1 text-xs font-medium text-muted-foreground shadow-2xs">
                <span className="size-1.5 rounded-full bg-emerald-500" aria-hidden="true" />
                <span>Inspera CD-IELTS Fidelity</span>
                <span className="text-border">·</span>
                <span>Built for Bangladesh</span>
              </div>

              <h1 className="mt-6 text-4xl font-semibold tracking-[-0.035em] leading-[1.08] text-foreground sm:text-6xl">
                Master the CD-IELTS Exam With Authentic Precision
              </h1>

              <p className="mx-auto mt-5 max-w-2xl text-base leading-relaxed text-muted-foreground sm:text-lg">
                Practice inside a 1:1 British Council &amp; IDP computer-delivered simulator, eliminate Bangla L1 grammar and acoustic blindspots, and benchmark essays against examiner bands.
              </p>

              <div className="mt-8 flex flex-col items-center justify-center gap-3 sm:flex-row">
                {sessionUser ? (
                  <>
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
                  </>
                ) : (
                  <>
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
                  </>
                )}
              </div>

              <p className="mt-4 inline-flex items-center gap-1.5 font-mono text-[11px] text-muted-foreground">
                <Monitor className="size-3.5" />
                <span>Recommended on desktop or laptop for 1:1 split-pane exam timing.</span>
              </p>
            </div>

            {/* Interactive 3-Tab Product Showcase */}
            <div className="mx-auto mt-12 max-w-5xl">
              <Tabs defaultValue="simulator" className="gap-0">
                <div className="overflow-hidden rounded-xl border border-border bg-card shadow-sm">
                  {/* Window Header + Mode Tabs */}
                  <div className="flex flex-col gap-3 border-b border-border bg-surface px-4 py-3 sm:flex-row sm:items-center sm:justify-between">
                    <div className="flex items-center gap-2">
                      <span className="size-2.5 rounded-full bg-border" aria-hidden="true" />
                      <span className="size-2.5 rounded-full bg-border" aria-hidden="true" />
                      <span className="size-2.5 rounded-full bg-border" aria-hidden="true" />
                      <span className="ml-2 font-mono text-[11px] text-muted-foreground">
                        ieltsmaster.bd / exam-suite
                      </span>
                    </div>

                    <TabsList className="w-full overflow-x-auto sm:w-auto">
                      <TabsTrigger value="simulator">
                        <Monitor className="size-3.5" />
                        <span>CD-IELTS Simulator</span>
                      </TabsTrigger>
                      <TabsTrigger value="radar">
                        <Radar className="size-3.5" />
                        <span>Bangla L1 Radar</span>
                      </TabsTrigger>
                      <TabsTrigger value="examiner">
                        <FileText className="size-3.5" />
                        <span>Examiner Diff</span>
                      </TabsTrigger>
                    </TabsList>
                  </div>

                  {/* Tab 1: Authentic CD-IELTS Simulator Preview */}
                  <TabsContent value="simulator" className="p-4 sm:p-5 bg-surface/40">
                    <div className="overflow-hidden rounded-lg border border-border bg-[#ffffff] text-[#111827]">
                      {/* Inspera Top Exam Bar (Authentic light clinical chrome) */}
                      <div className="flex items-center justify-between border-b border-[#e5e7eb] bg-[#f8fafc] px-4 py-2 text-xs">
                        <div className="flex items-center gap-3">
                          <span className="font-semibold tracking-tight text-[#0f172a]">
                            IELTS Academic Reading
                          </span>
                          <span className="hidden rounded bg-[#e2e8f0] px-2 py-0.5 font-mono text-[11px] text-[#334155] sm:inline-block">
                            Part 1 · Questions 1–13
                          </span>
                        </div>
                        <div className="flex items-center gap-3 font-mono text-xs tabular-nums text-[#0f172a]">
                          <span className="inline-flex items-center gap-1 rounded border border-[#cbd5e1] bg-white px-2 py-0.5">
                            <Clock className="size-3 text-[#475569]" />
                            58:14 left
                          </span>
                          <span className="hidden sm:inline-flex items-center gap-1 rounded border border-[#cbd5e1] bg-white px-2 py-0.5 text-[11px] text-[#334155]">
                            <Highlighter className="size-3" />
                            Highlight · Note
                          </span>
                        </div>
                      </div>

                      {/* Split-pane Reading Preview */}
                      <div className="grid grid-cols-1 divide-y divide-[#e5e7eb] md:grid-cols-2 md:divide-x md:divide-y-0">
                        <div className="p-4 sm:p-5 text-left">
                          <p className="text-[11px] font-semibold uppercase tracking-wider text-[#64748b]">
                            Passage 1 · Urban Microclimates in Dhaka
                          </p>
                          <h3 className="mt-1.5 text-sm font-semibold text-[#0f172a]">
                            Passive Cooling &amp; Monsoon Canopy Architecture
                          </h3>
                          <p className="mt-2.5 text-xs leading-relaxed text-[#334155]">
                            While concrete densification elevated ambient evening temperatures by{' '}
                            <mark className="rounded-xs bg-[#fef08a] px-0.5 text-[#0f172a]">
                              3.4°C across central wards between 1998 and 2022
                            </mark>
                            , shaded courtyard typologies consistently retained cross-ventilation
                            velocities sufficient for nocturnal cooling.
                          </p>
                          <div className="mt-3 inline-flex items-center gap-1.5 rounded border border-[#fde047] bg-[#fefce8] px-2 py-1 text-[11px] text-[#713f12]">
                            <span>Note attached: Contrast between concrete vs courtyard trend</span>
                          </div>
                        </div>

                        <div className="p-4 sm:p-5 text-left bg-[#fcfcfd]">
                          <div className="flex items-center justify-between">
                            <span className="text-xs font-semibold text-[#0f172a]">
                              Question 2 · TRUE / FALSE / NOT GIVEN
                            </span>
                            <span className="inline-flex items-center gap-1 text-[11px] font-medium text-[#b45309]">
                              <Flag className="size-3" />
                              Review
                            </span>
                          </div>
                          <p className="mt-2 text-xs leading-relaxed text-[#334155]">
                            Shaded courtyard designs prevented evening heat retention less
                            effectively than modern concrete blocks.
                          </p>
                          <div className="mt-3 grid grid-cols-3 gap-2">
                            {['TRUE', 'FALSE', 'NOT GIVEN'].map((choice) => {
                              const selected = choice === 'FALSE';
                              return (
                                <div
                                  key={choice}
                                  className={cn(
                                    'rounded border px-2 py-1.5 text-center text-[11px] font-medium',
                                    selected
                                      ? 'border-[#0f172a] bg-[#0f172a] text-white'
                                      : 'border-[#cbd5e1] bg-white text-[#334155]'
                                  )}
                                >
                                  {choice}
                                </div>
                              );
                            })}
                          </div>
                        </div>
                      </div>

                      {/* Inspera Footer Number Strip */}
                      <div className="flex flex-wrap items-center justify-between gap-2 border-t border-[#e5e7eb] bg-[#f8fafc] px-4 py-2">
                        <div className="flex items-center gap-1 font-mono text-[11px] tabular-nums">
                          {[1, 2, 3, 4, 5, 6, 7, 8].map((num) => (
                            <span
                              key={num}
                              className={cn(
                                'inline-flex size-6 items-center justify-center rounded border text-[11px]',
                                num === 1
                                  ? 'border-[#0f172a] bg-[#0f172a] text-white'
                                  : num === 2
                                    ? 'border-[#d97706] bg-[#fef3c7] text-[#92400e]'
                                    : 'border-[#cbd5e1] bg-white text-[#475569]'
                              )}
                            >
                              {num}
                            </span>
                          ))}
                          <span className="px-1 text-[#64748b]">… 40</span>
                        </div>
                        <span className="text-[11px] text-[#64748b]">
                          1:1 Inspera light paper fidelity · Auto-saved every keystroke
                        </span>
                      </div>
                    </div>
                  </TabsContent>

                  {/* Tab 2: Bangla L1 Radar Preview */}
                  <TabsContent value="radar" className="p-4 sm:p-5">
                    <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                      {BLINDSPOT_ROWS.map((row) => (
                        <div
                          key={row.code}
                          className="flex flex-col justify-between gap-2 rounded-lg border border-border bg-background p-4 text-left"
                        >
                          <div className="flex items-center justify-between gap-2">
                            <span className="font-mono text-[11px] font-medium text-muted-foreground">
                              {row.code}
                            </span>
                            <Badge variant={row.severity} className="tabular-nums">
                              {row.impact}
                            </Badge>
                          </div>
                          <div>
                            <p className="text-sm font-medium text-foreground">{row.pattern}</p>
                            <p className="mt-1 font-mono text-xs text-muted-foreground">
                              {row.example}
                            </p>
                          </div>
                        </div>
                      ))}
                    </div>
                  </TabsContent>

                  {/* Tab 3: Examiner Diff Preview */}
                  <TabsContent value="examiner" className="p-4 sm:p-5">
                    <div className="grid grid-cols-1 gap-4 md:grid-cols-12">
                      <div className="rounded-lg border border-border bg-background p-4 text-left md:col-span-8">
                        <div className="flex items-center justify-between border-b border-border pb-2.5">
                          <span className="font-mono text-[11px] font-medium text-muted-foreground">
                            TASK 2 · CLICHÉ &amp; GRAMMAR DIFF
                          </span>
                          <Badge variant="warning">Coach Cliché Detected</Badge>
                        </div>
                        <div className="mt-3 space-y-3 text-xs leading-relaxed">
                          <div className="rounded-md border border-rose-500/20 bg-rose-500/5 px-3 py-2 text-muted-foreground">
                            <span className="font-mono text-[10px] uppercase tracking-wider text-rose-600 dark:text-rose-400">
                              Original Draft
                            </span>
                            <p className="mt-1 text-foreground">
                              <span className="line-through text-rose-600 dark:text-rose-400">
                                Every coin has two sides, and in this day and age, a plethora of
                              </span>{' '}
                              commuters depend on private vehicles.
                            </p>
                          </div>
                          <div className="rounded-md border border-emerald-500/20 bg-emerald-500/5 px-3 py-2 text-muted-foreground">
                            <span className="font-mono text-[10px] uppercase tracking-wider text-emerald-600 dark:text-emerald-400">
                              Band 7.5+ Revision
                            </span>
                            <p className="mt-1 text-foreground">
                              Despite expanding metro lines, a growing proportion of urban commuters still rely on private cars due to fragmented feeder transit.
                            </p>
                          </div>
                        </div>
                      </div>

                      <div className="flex flex-col justify-between rounded-lg border border-border bg-background p-4 text-left md:col-span-4">
                        <div>
                          <span className="font-mono text-[11px] font-medium text-muted-foreground">
                            ESTIMATED BAND
                          </span>
                          <div className="mt-1 flex items-baseline gap-2">
                            <span className="font-mono text-3xl font-semibold tracking-tight tabular-nums text-foreground">
                              7.5
                            </span>
                            <span className="text-xs text-muted-foreground">Cambridge Rubric</span>
                          </div>
                        </div>
                        <div className="mt-4 space-y-2 border-t border-border pt-3 text-xs">
                          {[
                            ['Task Response', '7.5'],
                            ['Coherence & Cohesion', '7.5'],
                            ['Lexical Resource', '7.0'],
                            ['Grammar Range & Acc.', '7.5'],
                          ].map(([label, score]) => (
                            <div key={label} className="flex items-center justify-between">
                              <span className="text-muted-foreground">{label}</span>
                              <span className="font-mono font-medium tabular-nums text-foreground">
                                {score}
                              </span>
                            </div>
                          ))}
                        </div>
                      </div>
                    </div>
                  </TabsContent>
                </div>
              </Tabs>
            </div>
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
                  className="flex flex-col justify-between gap-6 bg-background p-6 transition-colors hover:bg-surface/60"
                >
                  <div>
                    <div className="flex items-center justify-between">
                      <span className="font-mono text-[11px] text-muted-foreground">
                        {card.index}
                      </span>
                      <Icon className="size-4 text-muted-foreground" />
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
                    className="inline-flex items-center gap-1 text-xs font-medium text-foreground hover:underline underline-offset-4"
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
            {sessionUser ? (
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
                  <Link
                    href="/dashboard"
                    className={cn(buttonVariants({ variant: 'default', size: 'lg' }), 'gap-2')}
                  >
                    <span>Go to Dashboard</span>
                    <ArrowRight className="size-4" />
                  </Link>
                  <Link
                    href={effectiveTier === 'pro_1y' ? '/profile' : '/pricing'}
                    className={buttonVariants({ variant: 'outline', size: 'lg' })}
                  >
                    {effectiveTier === 'pro_1y' ? 'Manage Account' : 'View Plans'}
                  </Link>
                </div>
              </>
            ) : (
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
                  <Link
                    href="/register"
                    className={buttonVariants({ variant: 'default', size: 'lg' })}
                  >
                    Create Free Account
                    <ArrowRight className="size-4" />
                  </Link>
                  <Link
                    href="/pricing"
                    className={buttonVariants({ variant: 'outline', size: 'lg' })}
                  >
                    View Plans
                  </Link>
                </div>
              </>
            )}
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
            {sessionUser ? (
              <>
                <Link href="/dashboard" className="hover:text-foreground transition-colors">
                  Dashboard
                </Link>
                <Link href="/profile" className="hover:text-foreground transition-colors">
                  Account
                </Link>
              </>
            ) : (
              <Link href="/login" className="hover:text-foreground transition-colors">
                Sign In
              </Link>
            )}
            <ThemeToggle variant="segmented" />
          </div>
        </div>
      </footer>
    </div>
  );
}
