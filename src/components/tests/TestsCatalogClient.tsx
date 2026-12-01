'use client';

import React, { useEffect, useState, useMemo } from 'react';
import Link from 'next/link';
import { useRouter, useSearchParams } from 'next/navigation';
import { Button, buttonVariants } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Tabs, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { ConfirmDialog } from '@/components/ui/confirm-dialog';
import {
  BookOpen,
  Headphones,
  PenTool,
  Mic,
  Lock,
  Unlock,
  Play,
  Sparkles,
  Clock,
  FileText,
  CheckCircle2,
  Monitor,
  ArrowUpRight,
} from 'lucide-react';

export interface MockTestItem {
  id: string;
  title: string;
  test_category: string;
  module_type: 'reading' | 'listening' | 'writing' | 'speaking';
  is_premium: boolean;
  audio_url?: string | null;
  created_at?: string;
}

type ModuleFilter = 'all' | 'reading' | 'listening' | 'writing' | 'speaking';

const MODULE_CONFIG = {
  reading: {
    label: 'Reading',
    icon: BookOpen,
    time: '60 min',
    questions: '40 questions · 3 passages',
    surfaceNote: 'Authentic Inspera CD-IELTS split-screen UI',
  },
  listening: {
    label: 'Listening',
    icon: Headphones,
    time: '30 min',
    questions: '40 questions · 4 sections',
    surfaceNote: 'Locked-seek Inspera audio exam engine',
  },
  writing: {
    label: 'Writing',
    icon: PenTool,
    time: '60 min',
    questions: 'Task 1 (150w) & Task 2 (250w)',
    surfaceNote: 'Inspera dual-task editor with AI Examiner',
  },
  speaking: {
    label: 'Speaking',
    icon: Mic,
    time: '11–14 min',
    questions: 'Parts 1, 2 (Cue Card) & 3',
    surfaceNote: 'Live speech interview studio + transcript',
  },
} as const;

export function TestsCatalogClient({
  initialTests,
  initialIsUserPro,
}: {
  initialTests: MockTestItem[];
  initialIsUserPro: boolean;
}) {
  const router = useRouter();
  const searchParams = useSearchParams();
  const rawModuleParam = searchParams.get('module')?.toLowerCase();
  const initialModuleFilter: ModuleFilter =
    rawModuleParam === 'reading' ||
    rawModuleParam === 'listening' ||
    rawModuleParam === 'writing' ||
    rawModuleParam === 'speaking'
      ? rawModuleParam
      : 'all';

  const [selectedModule, setSelectedModule] = useState<ModuleFilter>(initialModuleFilter);
  const [isMobileDevice, setIsMobileDevice] = useState<boolean>(false);
  const [pendingMobileTest, setPendingMobileTest] = useState<MockTestItem | null>(null);

  useEffect(() => {
    const checkDevice = () => {
      const ua = typeof navigator !== 'undefined' ? navigator.userAgent : '';
      const isTouch = /Android|webOS|iPhone|iPad|iPod|BlackBerry|IEMobile|Opera Mini/i.test(ua);
      setIsMobileDevice(isTouch || window.innerWidth < 1024);
    };
    checkDevice();
    window.addEventListener('resize', checkDevice);
    return () => window.removeEventListener('resize', checkDevice);
  }, []);

  const moduleCounts = useMemo(() => {
    const counts: Record<ModuleFilter, number> = {
      all: initialTests.length,
      reading: 0,
      listening: 0,
      writing: 0,
      speaking: 0,
    };
    initialTests.forEach((t) => {
      if (t.module_type in counts) {
        counts[t.module_type] += 1;
      }
    });
    return counts;
  }, [initialTests]);

  const filteredTests = useMemo(() => {
    if (selectedModule === 'all') return initialTests;
    return initialTests.filter((t) => t.module_type === selectedModule);
  }, [initialTests, selectedModule]);

  const handleStartExam = (test: MockTestItem) => {
    const isLocked = test.is_premium && !initialIsUserPro;
    if (isLocked) {
      router.push('/pricing');
      return;
    }

    if (isMobileDevice) {
      setPendingMobileTest(test);
      return;
    }

    router.push(`/exam/${test.id}/${test.module_type}`);
  };

  return (
    <div className="space-y-8 pb-10">
      {/* Header */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between border-b border-border pb-6">
        <div className="space-y-2">
          <Badge variant="secondary" className="gap-1.5 font-mono uppercase tracking-wider text-[11px]">
            <Sparkles className="h-3 w-3" />
            Inspera CD-IELTS Exam Suite
          </Badge>
          <h1 className="text-2xl sm:text-3xl font-semibold tracking-tight text-foreground">
            Full Mock Test Catalog
          </h1>
          <p className="text-sm text-muted-foreground max-w-2xl">
            Sit full timed exams inside the authentic British Council &amp; IDP Computer-Delivered test interface, plus live AI Writing &amp; Speaking evaluation.
          </p>
        </div>

        {!initialIsUserPro && (
          <Link href="/pricing" className={buttonVariants({ size: 'sm', className: 'w-fit gap-1.5' })}>
            <Sparkles className="h-3.5 w-3.5" />
            <span>Upgrade to Pro</span>
            <ArrowUpRight className="h-3.5 w-3.5" />
          </Link>
        )}
      </div>

      {/* Desktop Hardware Notice for Mobile / Tablet Viewports */}
      {isMobileDevice && (
        <Card className="border-amber-500/30 bg-amber-500/5">
          <CardContent className="flex items-start gap-3 p-4">
            <Monitor className="h-4 w-4 text-amber-600 dark:text-amber-400 shrink-0 mt-0.5" />
            <div className="text-xs text-muted-foreground leading-relaxed">
              <span className="font-semibold text-foreground">CD-IELTS Hardware Recommendation:</span>{' '}
              Your official test at the centre is taken on a desktop PC. For full split-screen highlighting, real keyboard pacing, and authentic layout accuracy, use{' '}
              <span className="font-medium text-foreground">Google Chrome on a desktop or laptop</span>.
            </div>
          </CardContent>
        </Card>
      )}

      {/* Module Filter Tabs */}
      <Tabs
        value={selectedModule}
        onValueChange={(value) => setSelectedModule(value as ModuleFilter)}
      >
        <TabsList className="max-w-full overflow-x-auto overscroll-x-contain">
          {(
            [
              { id: 'all', label: 'All Modules' },
              { id: 'reading', label: 'Reading' },
              { id: 'listening', label: 'Listening' },
              { id: 'writing', label: 'Writing' },
              { id: 'speaking', label: 'Speaking' },
            ] as const
          ).map((tab) => (
            <TabsTrigger key={tab.id} value={tab.id} className="gap-1.5">
              <span>{tab.label}</span>
              <span className="font-mono tabular-nums text-[11px] opacity-70">
                {moduleCounts[tab.id]}
              </span>
            </TabsTrigger>
          ))}
        </TabsList>
      </Tabs>

      {/* Catalog Grid */}
      {filteredTests.length === 0 ? (
        <Card className="border-dashed">
          <CardContent className="py-14 text-center space-y-3 max-w-md mx-auto">
            <div className="mx-auto flex h-11 w-11 items-center justify-center rounded-xl border border-border bg-muted/40 text-muted-foreground">
              {selectedModule === 'listening' ? (
                <Headphones className="h-5 w-5" />
              ) : (
                <FileText className="h-5 w-5" />
              )}
            </div>
            <h3 className="text-sm font-semibold text-foreground">
              {selectedModule === 'listening'
                ? 'Academic Listening Mocks Coming Soon'
                : 'No mock tests found'}
            </h3>
            <p className="text-xs leading-relaxed text-muted-foreground">
              {selectedModule === 'listening'
                ? 'Full 4-part locked-seek CD-IELTS Listening audio mocks are being prepared for the catalog. In the meantime, practice Reading, Writing, and Speaking mocks or drill Listening techniques in Lesson L-3.'
                : 'No mock tests match this module filter yet. Switch tabs to view other available modules.'}
            </p>
            <div className="flex flex-wrap items-center justify-center gap-2 pt-2">
              {initialTests.length > 0 && (
                <Button
                  type="button"
                  size="sm"
                  onClick={() => setSelectedModule('all')}
                >
                  Browse Active Mock Tests
                </Button>
              )}
              {selectedModule === 'listening' && (
                <Link
                  href="/academy/l-3"
                  className={buttonVariants({ variant: 'outline', size: 'sm' })}
                >
                  Open Listening Lesson L-3
                </Link>
              )}
            </div>
          </CardContent>
        </Card>
      ) : (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {filteredTests.map((test) => {
            const config = MODULE_CONFIG[test.module_type] || MODULE_CONFIG.reading;
            const ModuleIcon = config.icon;
            const isLocked = test.is_premium && !initialIsUserPro;

            return (
              <Card
                key={test.id}
                className="group flex flex-col justify-between transition-colors hover:border-foreground/30"
              >
                <CardContent className="p-5 flex-1 flex flex-col justify-between space-y-6">
                  <div>
                    <div className="flex items-center justify-between gap-2">
                      <Badge variant="outline" className="gap-1.5 font-mono text-[11px] uppercase tracking-wider">
                        <ModuleIcon className="h-3 w-3" />
                        <span>{config.label}</span>
                      </Badge>

                      {test.is_premium ? (
                        isLocked ? (
                          <Badge variant="warning" className="gap-1">
                            <Lock className="h-3 w-3" />
                            <span>Pro Only</span>
                          </Badge>
                        ) : (
                          <Badge variant="secondary" className="gap-1">
                            <Unlock className="h-3 w-3" />
                            <span>Pro</span>
                          </Badge>
                        )
                      ) : (
                        <Badge variant="success" className="gap-1">
                          <CheckCircle2 className="h-3 w-3" />
                          <span>Free</span>
                        </Badge>
                      )}
                    </div>

                    <h3 className="mt-4 text-base font-semibold tracking-tight text-foreground">
                      {test.title}
                    </h3>
                    <p className="mt-1 text-xs text-muted-foreground">
                      {config.surfaceNote}
                    </p>

                    <div className="mt-4 space-y-1.5 border-t border-border pt-4 text-xs text-muted-foreground">
                      <div className="flex items-center justify-between">
                        <span className="flex items-center gap-1.5">
                          <Clock className="h-3.5 w-3.5" />
                          Duration
                        </span>
                        <span className="font-mono tabular-nums text-foreground font-medium">
                          {config.time}
                        </span>
                      </div>
                      <div className="flex items-center justify-between">
                        <span className="flex items-center gap-1.5">
                          <FileText className="h-3.5 w-3.5" />
                          Format
                        </span>
                        <span className="text-foreground font-medium text-right">
                          {config.questions}
                        </span>
                      </div>
                    </div>
                  </div>

                  <div>
                    {isLocked ? (
                      <Button
                        type="button"
                        variant="outline"
                        className="w-full gap-1.5"
                        onClick={() => router.push('/pricing')}
                      >
                        <Lock className="h-3.5 w-3.5" />
                        <span>Unlock with Pro</span>
                      </Button>
                    ) : (
                      <Button
                        type="button"
                        variant="default"
                        className="w-full gap-1.5"
                        onClick={() => handleStartExam(test)}
                      >
                        <Play className="h-3.5 w-3.5 fill-current" />
                        <span>Start Mock Exam</span>
                      </Button>
                    )}
                  </div>
                </CardContent>
              </Card>
            );
          })}
        </div>
      )}

      {/* Pre-Launch Mobile Confirmation Modal */}
      <ConfirmDialog
        open={Boolean(pendingMobileTest)}
        onOpenChange={(open) => {
          if (!open) setPendingMobileTest(null);
        }}
        title="Taking a CD-IELTS Exam on Mobile?"
        description="Official British Council & IDP tests run on a desktop PC with Google Chrome, a full keyboard, and a mouse for side-by-side split view and right-click highlights. Continue on mobile to preview, or switch to desktop for real test conditions."
        cancelLabel="Cancel"
        confirmLabel="Continue on Mobile"
        onConfirm={() => {
          if (!pendingMobileTest) return;
          const target = pendingMobileTest;
          setPendingMobileTest(null);
          router.push(`/exam/${target.id}/${target.module_type}`);
        }}
      />
    </div>
  );
}
