'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { createClient } from '@/lib/supabase/client';
import UniversityMatcher from '@/components/dashboard/UniversityMatcher';
import WeaknessAnalytics from '@/components/dashboard/WeaknessAnalytics';
import BanglaBlindspotDashboard from '@/components/dashboard/BanglaBlindspotDashboard';
import { Card } from '@/components/ui/card';
import { Badge, BadgeProps } from '@/components/ui/badge';
import { buttonVariants } from '@/components/ui/button';
import {
  History,
  BookOpen,
  Headphones,
  PenTool,
  Mic,
  ChevronRight,
  Loader2,
  Calendar,
  ArrowRight,
  GraduationCap,
} from 'lucide-react';

interface RecentAttempt {
  id: string;
  test_id: string;
  module_type: string;
  band_score: number;
  raw_score: number | null;
  completed_at: string;
  test_title?: string;
}

export default function DashboardPage() {
  const router = useRouter();
  const [userName, setUserName] = useState<string>('Student');
  const [attempts, setAttempts] = useState<RecentAttempt[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function loadDashboard() {
      try {
        setLoading(true);
        const supabase = createClient();
        const {
          data: { user },
        } = await supabase.auth.getUser();

        if (!user) {
          router.push('/login');
          return;
        }

        const { data: profile } = await supabase
          .from('profiles')
          .select('full_name, email')
          .eq('id', user.id)
          .maybeSingle();

        if (profile?.full_name) {
          setUserName(profile.full_name);
        } else if (user.user_metadata?.full_name) {
          setUserName(user.user_metadata.full_name);
        } else if (user.email) {
          setUserName(user.email.split('@')[0]);
        }

        const { data: attemptsData } = await supabase
          .from('test_attempts')
          .select('id, test_id, module_type, band_score, raw_score, completed_at, tests(title)')
          .eq('user_id', user.id)
          .order('completed_at', { ascending: false })
          .limit(10);

        const getJoinedTitle = (tests: unknown): string | undefined => {
          if (Array.isArray(tests)) {
            const first = tests[0] as { title?: string } | undefined;
            return first?.title;
          }
          if (tests && typeof tests === 'object') {
            return (tests as { title?: string }).title;
          }
          return undefined;
        };

        if (attemptsData && attemptsData.length > 0) {
          const testIdsWithoutTitle = attemptsData
            .filter((a) => !getJoinedTitle(a.tests))
            .map((a) => String(a.test_id));

          const titleMap: Record<string, string> = {};
          if (testIdsWithoutTitle.length > 0) {
            const { data: testsData } = await supabase
              .from('tests')
              .select('id, title')
              .in('id', testIdsWithoutTitle);

            if (testsData) {
              testsData.forEach((t) => {
                titleMap[t.id] = t.title;
              });
            }
          }

          const formatted: RecentAttempt[] = attemptsData.map((a) => {
            const testTitle =
              getJoinedTitle(a.tests) ||
              titleMap[String(a.test_id)] ||
              `${(String(a.module_type || 'Practice')).toUpperCase()} Practice Test`;
            return {
              id: String(a.id),
              test_id: String(a.test_id),
              module_type: String(a.module_type),
              band_score: Number(a.band_score),
              raw_score: a.raw_score !== null ? Number(a.raw_score) : null,
              completed_at: String(a.completed_at),
              test_title: testTitle,
            };
          });

          setAttempts(formatted);
        }
      } catch (err) {
        console.error('Error loading dashboard:', err);
      } finally {
        setLoading(false);
      }
    }

    loadDashboard();
  }, [router]);

  const recentBandAverage =
    attempts.length > 0
      ? attempts.slice(0, 3).reduce((acc, a) => acc + a.band_score, 0) /
        Math.min(attempts.length, 3)
      : null;

  const getModuleIcon = (moduleType: string) => {
    const mod = (moduleType || '').toLowerCase();
    switch (mod) {
      case 'reading':
        return <BookOpen className="h-3 w-3 text-sky-600 dark:text-sky-400" />;
      case 'listening':
        return <Headphones className="h-3 w-3 text-violet-600 dark:text-violet-400" />;
      case 'writing':
        return <PenTool className="h-3 w-3 text-emerald-600 dark:text-emerald-400" />;
      case 'speaking':
        return <Mic className="h-3 w-3 text-amber-600 dark:text-amber-400" />;
      default:
        return <BookOpen className="h-3 w-3 text-muted-foreground" />;
    }
  };

  const getBandVariant = (band: number): BadgeProps['variant'] => {
    if (band >= 7.0) return 'success';
    if (band >= 5.5) return 'warning';
    return 'destructive';
  };

  return (
    <div className="space-y-6 sm:space-y-8">
      {/* Welcome Header */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between border-b border-border pb-6">
        <div>
          <p className="font-mono text-[11px] uppercase tracking-wider text-muted-foreground">
            Performance Overview
          </p>
          <h1 className="mt-1 text-2xl sm:text-3xl font-semibold tracking-[-0.03em] text-foreground">
            Welcome back, {userName}
          </h1>
          <p className="mt-1 text-xs sm:text-sm text-muted-foreground max-w-2xl">
            Complete your 15-minute daily CD-IELTS sprint, monitor your Bangla L1 blindspots, and benchmark against university entry bands.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5 shrink-0">
          <Link
            href="/academy"
            className={buttonVariants({ variant: 'outline', size: 'lg' })}
          >
            <GraduationCap className="h-4 w-4 text-muted-foreground" />
            <span>Master Curriculum</span>
          </Link>
          <Link
            href="/tests"
            className={buttonVariants({ variant: 'default', size: 'lg' })}
          >
            <span>Take a Mock Test</span>
            <ArrowRight className="h-4 w-4" />
          </Link>
        </div>
      </div>

      {/* Row 0: Dynamic Predicted Band & Bangla Blindspot Dashboard */}
      <section aria-label="Bangla Blindspot and Predicted Band">
        <BanglaBlindspotDashboard recentBandAverage={recentBandAverage} />
      </section>

      {/* Row 1: University Matcher */}
      <section aria-label="University Matcher">
        <UniversityMatcher />
      </section>

      {/* Row 2: Weakness Analytics */}
      <section aria-label="Weakness Analytics">
        <WeaknessAnalytics />
      </section>

      {/* Row 3: Recent Test History */}
      <section aria-label="Recent Test History">
        <Card className="overflow-hidden">
          <div className="flex items-center justify-between border-b border-border px-5 py-4">
            <div className="flex items-center gap-3">
              <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border border-border bg-muted text-foreground">
                <History className="h-4 w-4" />
              </div>
              <div>
                <h2 className="text-sm sm:text-base font-semibold tracking-tight text-foreground">
                  Recent Test History
                </h2>
                <p className="text-xs text-muted-foreground">
                  Your last 10 completed mock test attempts and AI evaluations
                </p>
              </div>
            </div>

            <Link
              href="/tests"
              className="inline-flex items-center gap-1 text-xs font-medium text-muted-foreground hover:text-foreground transition-colors shrink-0"
            >
              <span>All Tests</span>
              <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>

          <div>
            {loading ? (
              <div className="flex h-40 items-center justify-center">
                <Loader2 className="h-5 w-5 animate-spin text-muted-foreground" />
              </div>
            ) : attempts.length === 0 ? (
              <div className="flex flex-col items-center justify-center px-6 py-12 text-center">
                <div className="flex h-11 w-11 items-center justify-center rounded-full border border-border bg-muted text-muted-foreground">
                  <History className="h-5 w-5" />
                </div>
                <h3 className="mt-3 text-sm font-semibold text-foreground">
                  No tests taken yet
                </h3>
                <p className="mt-1 text-xs text-muted-foreground max-w-sm">
                  Take your first Reading, Listening, Writing, or Speaking mock test to view detailed performance metrics.
                </p>
                <Link
                  href="/tests"
                  className={buttonVariants({
                    variant: 'default',
                    size: 'sm',
                    className: 'mt-4',
                  })}
                >
                  Start a Test
                </Link>
              </div>
            ) : (
              <>
                {/* Mobile Stacked Cards */}
                <div className="divide-y divide-border sm:hidden">
                  {attempts.map((att) => {
                    const formattedDate = new Date(att.completed_at).toLocaleDateString('en-US', {
                      month: 'short',
                      day: 'numeric',
                      year: 'numeric',
                    });
                    const resultUrl = `/exam/${att.test_id}/results/${att.id}`;

                    return (
                      <div
                        key={att.id}
                        onClick={() => router.push(resultUrl)}
                        className="p-4 space-y-2.5 active:bg-muted cursor-pointer transition-colors"
                      >
                        <div className="flex items-start justify-between gap-2">
                          <div className="font-medium text-sm text-foreground">
                            {att.test_title}
                          </div>
                          <Badge
                            variant={getBandVariant(att.band_score)}
                            className="font-mono tabular-nums shrink-0"
                          >
                            Band {att.band_score.toFixed(1)}
                          </Badge>
                        </div>

                        <div className="flex items-center justify-between text-xs text-muted-foreground">
                          <div className="flex items-center gap-2">
                            <Badge variant="outline" className="capitalize">
                              {getModuleIcon(att.module_type)}
                              <span>{att.module_type}</span>
                            </Badge>
                            <span className="font-mono tabular-nums">
                              {att.raw_score !== null ? `${att.raw_score}/40` : 'AI Graded'}
                            </span>
                          </div>
                          <div className="flex items-center gap-1">
                            <span className="font-mono text-[11px]">{formattedDate}</span>
                            <ChevronRight className="h-3.5 w-3.5 text-muted-foreground" />
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>

                {/* Desktop Table */}
                <div className="hidden sm:block overflow-x-auto">
                  <table className="w-full text-left text-sm">
                    <thead>
                      <tr className="border-b border-border bg-surface text-[11px] font-mono uppercase tracking-wider text-muted-foreground">
                        <th className="py-3 pl-5 font-medium">Date</th>
                        <th className="py-3 font-medium">Test Title</th>
                        <th className="py-3 text-center font-medium">Module</th>
                        <th className="py-3 text-center font-medium">Band Score</th>
                        <th className="py-3 text-center font-medium">Raw Score</th>
                        <th className="py-3 pr-5 text-right font-medium">Action</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-border">
                      {attempts.map((att) => {
                        const formattedDate = new Date(att.completed_at).toLocaleDateString('en-US', {
                          month: 'short',
                          day: 'numeric',
                          year: 'numeric',
                        });

                        const resultUrl = `/exam/${att.test_id}/results/${att.id}`;

                        return (
                          <tr
                            key={att.id}
                            onClick={() => router.push(resultUrl)}
                            className="cursor-pointer hover:bg-surface transition-colors"
                          >
                            <td className="py-3.5 pl-5 whitespace-nowrap font-mono text-xs text-muted-foreground">
                              <div className="flex items-center gap-1.5">
                                <Calendar className="h-3.5 w-3.5 text-muted-foreground/70" />
                                <span>{formattedDate}</span>
                              </div>
                            </td>
                            <td className="py-3.5 font-medium text-foreground">
                              {att.test_title}
                            </td>
                            <td className="py-3.5 text-center">
                              <Badge variant="outline" className="capitalize">
                                {getModuleIcon(att.module_type)}
                                <span>{att.module_type}</span>
                              </Badge>
                            </td>
                            <td className="py-3.5 text-center">
                              <Badge
                                variant={getBandVariant(att.band_score)}
                                className="font-mono tabular-nums"
                              >
                                Band {att.band_score.toFixed(1)}
                              </Badge>
                            </td>
                            <td className="py-3.5 text-center font-mono tabular-nums text-xs text-muted-foreground">
                              {att.raw_score !== null ? `${att.raw_score} / 40` : 'AI Assessed'}
                            </td>
                            <td className="py-3.5 pr-5 text-right">
                              <Link
                                href={resultUrl}
                                onClick={(e) => e.stopPropagation()}
                                className="inline-flex items-center gap-1 text-xs font-medium text-foreground hover:underline"
                              >
                                Analysis <ChevronRight className="h-3.5 w-3.5 text-muted-foreground" />
                              </Link>
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
              </>
            )}
          </div>
        </Card>
      </section>
    </div>
  );
}
