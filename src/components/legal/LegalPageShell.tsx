import * as React from 'react';
import Link from 'next/link';
import { ArrowLeft } from 'lucide-react';
import { BrandLogo } from '@/components/brand/BrandLogo';
import { ThemeToggle } from '@/components/theme/ThemeToggle';

export interface LegalSection {
  title: string;
  paragraphs: string[];
  bullets?: string[];
}

interface LegalPageShellProps {
  eyebrow: string;
  title: string;
  subtitle: string;
  lastUpdated: string;
  activePage: 'privacy' | 'terms';
  sections: LegalSection[];
}

export function LegalPageShell({
  eyebrow,
  title,
  subtitle,
  lastUpdated,
  activePage,
  sections,
}: LegalPageShellProps) {
  return (
    <div className="relative flex min-h-screen flex-col bg-background text-foreground">
      <div
        aria-hidden="true"
        className="bg-vercel-grid pointer-events-none absolute inset-x-0 top-0 h-80 opacity-45 [mask-image:radial-gradient(ellipse_70%_70%_at_50%_0%,#000_40%,transparent_100%)]"
      />

      {/* Sticky Header */}
      <header className="sticky top-0 z-40 border-b border-border bg-background/80 backdrop-blur-md">
        <div className="mx-auto flex h-14 max-w-4xl items-center justify-between gap-4 px-4 sm:px-6">
          <div className="flex items-center gap-4 min-w-0">
            <Link
              href="/"
              aria-label="IELTS Master BD home"
              className="shrink-0 rounded-md focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
            >
              <BrandLogo variant="default" />
            </Link>
          </div>

          <div className="flex items-center gap-3 shrink-0">
            <Link
              href="/"
              className="inline-flex items-center gap-1.5 text-xs font-medium text-muted-foreground transition-colors hover:text-foreground"
            >
              <ArrowLeft className="size-3.5" />
              <span>Back to home</span>
            </Link>
            <ThemeToggle variant="icon" />
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="relative z-10 mx-auto w-full max-w-4xl flex-1 px-4 py-12 sm:px-6 sm:py-16">
        <div className="border-b border-border pb-8">
          <p className="font-mono text-[11px] uppercase tracking-wider text-muted-foreground">
            {eyebrow}
          </p>
          <h1 className="mt-2 text-3xl font-semibold tracking-tight text-foreground sm:text-4xl">
            {title}
          </h1>
          <p className="mt-3 max-w-2xl text-sm leading-relaxed text-muted-foreground sm:text-base">
            {subtitle}
          </p>
          <p className="mt-4 font-mono text-[11px] text-muted-foreground">
            Last updated: {lastUpdated}
          </p>
        </div>

        <div className="mt-10 space-y-6">
          {sections.map((section, idx) => (
            <section
              key={section.title}
              className="rounded-xl border border-border bg-card p-6 sm:p-7"
            >
              <h2 className="text-base font-semibold tracking-tight text-foreground sm:text-lg">
                <span className="mr-2 font-mono text-xs text-muted-foreground">
                  {String(idx + 1).padStart(2, '0')}.
                </span>
                {section.title}
              </h2>

              <div className="mt-3 space-y-3 text-sm leading-relaxed text-muted-foreground">
                {section.paragraphs.map((p) => (
                  <p key={p}>{p}</p>
                ))}
              </div>

              {section.bullets && section.bullets.length > 0 && (
                <ul className="mt-4 space-y-2 border-t border-border/70 pt-4 text-sm text-muted-foreground">
                  {section.bullets.map((bullet) => (
                    <li key={bullet} className="flex items-start gap-2.5 leading-relaxed">
                      <span
                        aria-hidden="true"
                        className="mt-2 size-1.5 shrink-0 rounded-full bg-foreground/50"
                      />
                      <span>{bullet}</span>
                    </li>
                  ))}
                </ul>
              )}
            </section>
          ))}
        </div>
      </main>

      {/* Footer */}
      <footer className="border-t border-border bg-background">
        <div className="mx-auto flex max-w-4xl flex-col gap-4 px-4 py-7 sm:flex-row sm:items-center sm:justify-between sm:px-6">
          <div className="flex items-center gap-3">
            <BrandLogo variant="compact" />
            <span className="text-xs text-muted-foreground">
              © 2026 IELTS Master BD. All rights reserved.
            </span>
          </div>

          <div className="flex flex-wrap items-center gap-5 text-xs text-muted-foreground">
            <Link
              href="/privacy"
              className={
                activePage === 'privacy'
                  ? 'font-medium text-foreground'
                  : 'transition-colors hover:text-foreground'
              }
            >
              Privacy Policy
            </Link>
            <Link
              href="/terms"
              className={
                activePage === 'terms'
                  ? 'font-medium text-foreground'
                  : 'transition-colors hover:text-foreground'
              }
            >
              Terms of Service
            </Link>
            <Link href="/login" className="transition-colors hover:text-foreground">
              Sign In
            </Link>
          </div>
        </div>
      </footer>
    </div>
  );
}
