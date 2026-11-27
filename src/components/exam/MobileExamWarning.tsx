'use client';

import React, { useState, useSyncExternalStore } from 'react';
import { useRouter } from 'next/navigation';
import {
  Monitor,
  Smartphone,
  Keyboard,
  MousePointer2,
  Globe,
  AlertTriangle,
  ArrowLeft,
  ArrowRight,
  Info,
} from 'lucide-react';
import { useExamStore, ExamContrast } from '@/store/useExamStore';
import { INSPERA_CONTRAST_THEMES } from '@/components/exam/inspera-theme';

interface MobileExamWarningProps {
  moduleName: string;
  variant?: 'vercel' | 'inspera';
}

function subscribeMobileCheck(callback: () => void) {
  window.addEventListener('resize', callback);
  return () => window.removeEventListener('resize', callback);
}

function getIsMobileSnapshot() {
  if (typeof window === 'undefined') return false;
  const ua = typeof navigator !== 'undefined' ? navigator.userAgent : '';
  const isTouchDevice =
    /Android|webOS|iPhone|iPad|iPod|BlackBerry|IEMobile|Opera Mini/i.test(ua);
  const isSmallViewport = window.innerWidth < 1024;
  return isTouchDevice || isSmallViewport;
}

function getServerMobileSnapshot() {
  return false;
}

export function MobileExamWarning({
  moduleName,
  variant = 'vercel',
}: MobileExamWarningProps) {
  const router = useRouter();
  const isMobileOrTablet = useSyncExternalStore(
    subscribeMobileCheck,
    getIsMobileSnapshot,
    getServerMobileSnapshot
  );
  const [dismissed, setDismissed] = useState(false);

  const examContrast: ExamContrast = useExamStore((state) => state.examContrast ?? 'white');
  const insperaTheme = INSPERA_CONTRAST_THEMES[examContrast];

  if (!isMobileOrTablet) {
    return null;
  }

  const isInspera = variant === 'inspera';

  return (
    <>
      {/* Full-Screen Advisory Modal before starting or resuming on mobile/tablet */}
      {!dismissed && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Desktop PC recommendation"
          className="fixed inset-0 z-[60] flex items-center justify-center bg-black/60 p-4 backdrop-blur-xs"
        >
          <div
            className={`w-full max-w-md p-6 shadow-2xl space-y-5 ${
              isInspera
                ? `rounded-[6px] ${insperaTheme.modal}`
                : 'rounded-xl border border-border bg-card text-foreground'
            }`}
          >
            <div className="flex items-center justify-between">
              <div
                className={`inline-flex items-center gap-2 rounded-full border px-3 py-1 text-xs font-semibold ${
                  isInspera
                    ? 'border-amber-400 bg-amber-50 text-amber-900'
                    : 'border-amber-500/30 bg-amber-500/10 text-amber-600 dark:text-amber-400'
                }`}
              >
                <AlertTriangle className="h-3.5 w-3.5" />
                Official CD-IELTS Hardware Notice
              </div>
              <div
                className={`flex items-center gap-1.5 ${
                  isInspera ? insperaTheme.mutedText : 'text-muted-foreground'
                }`}
              >
                <Smartphone className="h-4 w-4 text-rose-500" />
                <ArrowRight className="h-3.5 w-3.5" />
                <Monitor className="h-4 w-4 text-emerald-600" />
              </div>
            </div>

            <div className="space-y-2">
              <h2 className="text-lg sm:text-xl font-bold tracking-tight">
                Use a PC for the Official CD-IELTS Experience
              </h2>
              <p
                className={`text-xs sm:text-sm leading-relaxed ${
                  isInspera ? insperaTheme.mutedText : 'text-muted-foreground'
                }`}
              >
                Your official Computer-Delivered IELTS ({moduleName}) exam at the British Council or IDP test centre will be conducted on a <strong className="font-semibold">desktop PC</strong>.
              </p>
            </div>

            <div
              className={`p-4 space-y-3 text-xs ${
                isInspera
                  ? `rounded-[4px] ${insperaTheme.cardMuted}`
                  : 'rounded-lg border border-border bg-surface text-muted-foreground'
              }`}
            >
              <p className="font-semibold uppercase tracking-wider text-[11px]">
                Recommended Setup for Realistic Practice:
              </p>
              <div className="grid grid-cols-1 gap-2.5">
                <div className="flex items-center gap-2.5">
                  <div className="flex h-7 w-7 shrink-0 items-center justify-center rounded-md bg-blue-500/10 text-blue-600 dark:text-blue-400 border border-blue-500/20">
                    <Globe className="h-4 w-4" />
                  </div>
                  <span>Desktop browser such as <strong>Google Chrome</strong> or Microsoft Edge</span>
                </div>
                <div className="flex items-center gap-2.5">
                  <div className="flex h-7 w-7 shrink-0 items-center justify-center rounded-md bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border border-emerald-500/20">
                    <Keyboard className="h-4 w-4" />
                  </div>
                  <span>Full physical <strong>keyboard</strong> for realistic typing speed &amp; shortcuts</span>
                </div>
                <div className="flex items-center gap-2.5">
                  <div className="flex h-7 w-7 shrink-0 items-center justify-center rounded-md bg-amber-500/10 text-amber-600 dark:text-amber-400 border border-amber-500/20">
                    <MousePointer2 className="h-4 w-4" />
                  </div>
                  <span>External <strong>mouse</strong> for split-screen navigation &amp; text highlighting</span>
                </div>
              </div>
            </div>

            <p
              className={`text-xs leading-relaxed ${
                isInspera ? insperaTheme.mutedText : 'text-muted-foreground'
              }`}
            >
              We have adapted this interface so you can still preview or practice on your mobile or tablet, though switching to a PC is recommended before test day.
            </p>

            <div className="flex flex-col sm:flex-row items-center gap-2.5 pt-1">
              <button
                type="button"
                onClick={() => router.push('/tests')}
                className={`w-full sm:w-1/2 inline-flex items-center justify-center gap-2 px-4 py-2.5 text-xs font-semibold transition-colors cursor-pointer ${
                  isInspera
                    ? `rounded-[4px] ${insperaTheme.secondaryButton}`
                    : 'rounded-lg border border-border bg-background hover:bg-surface text-foreground'
                }`}
              >
                <ArrowLeft className="h-3.5 w-3.5" />
                Back to Catalog
              </button>
              <button
                type="button"
                onClick={() => setDismissed(true)}
                className={`w-full sm:w-1/2 inline-flex items-center justify-center gap-2 px-4 py-2.5 text-xs font-semibold transition-colors cursor-pointer ${
                  isInspera
                    ? `rounded-[4px] ${insperaTheme.accentButton}`
                    : 'rounded-lg bg-foreground text-background hover:opacity-90'
                }`}
              >
                Continue on Mobile
                <ArrowRight className="h-3.5 w-3.5" />
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Compact Top Banner when dismissed */}
      {dismissed && (
        <div
          className={`px-3 py-1.5 text-[11px] flex items-center justify-between gap-2 shrink-0 z-30 ${
            isInspera
              ? insperaTheme.noticeBanner
              : 'bg-amber-500/10 border-b border-amber-500/25 text-amber-700 dark:text-amber-300'
          }`}
        >
          <div className="flex items-center gap-1.5 min-w-0">
            <Monitor className="h-3.5 w-3.5 shrink-0" />
            <span className="truncate">
              <strong>CD-IELTS Tip:</strong> Real test centres use a PC with Chrome, keyboard &amp; mouse.
            </span>
          </div>
          <button
            type="button"
            onClick={() => setDismissed(false)}
            className={`shrink-0 underline font-medium flex items-center gap-1 cursor-pointer ${
              isInspera ? insperaTheme.noticeBannerButton : 'hover:opacity-80'
            }`}
          >
            <Info className="h-3 w-3" />
            <span>Details</span>
          </button>
        </div>
      )}
    </>
  );
}
