'use client';

import React, { useSyncExternalStore } from 'react';
import { Monitor, Moon, Sun } from 'lucide-react';
import { cn } from 'cn';
import { ThemePreference, useTheme } from '@/components/theme/ThemeProvider';

const OPTIONS: { id: ThemePreference; label: string; icon: React.ComponentType<{ className?: string }> }[] = [
  { id: 'system', label: 'System', icon: Monitor },
  { id: 'light', label: 'Light', icon: Sun },
  { id: 'dark', label: 'Dark', icon: Moon },
];

const emptySubscribe = () => () => {};

interface ThemeToggleProps {
  variant?: 'segmented' | 'icon';
  className?: string;
}

/**
 * Minimal Vercel-style segmented or single-button theme switcher.
 */
export function ThemeToggle({ variant = 'segmented', className }: ThemeToggleProps) {
  const { theme, resolvedTheme, setTheme } = useTheme();
  const mounted = useSyncExternalStore(
    emptySubscribe,
    () => true,
    () => false
  );

  if (variant === 'icon') {
    const nextTheme: ThemePreference =
      theme === 'system' ? (resolvedTheme === 'dark' ? 'light' : 'dark') : theme === 'dark' ? 'light' : 'system';

    const activeIcon = !mounted || theme === 'system' ? 'system' : resolvedTheme;

    const titleLabel = !mounted
      ? 'Switch theme'
      : theme === 'system'
        ? 'Theme: System (click to switch)'
        : theme === 'dark'
          ? 'Theme: Dark (click to switch)'
          : 'Theme: Light (click to switch)';

    return (
      <button
        type="button"
        onClick={() => setTheme(nextTheme)}
        title={titleLabel}
        aria-label={titleLabel}
        className={cn(
          'inline-flex h-8 w-8 items-center justify-center rounded-lg border border-border bg-background text-muted-foreground transition-[color,background-color,transform] duration-150 ease-out-strong hover:bg-muted hover:text-foreground active:scale-95 cursor-pointer',
          className
        )}
      >
        <span className="icon-swap" aria-hidden="true">
          {OPTIONS.map(({ id, icon: Icon }) => (
            <span key={id} data-active={activeIcon === id} className="inline-flex">
              <Icon className="h-3.5 w-3.5" />
            </span>
          ))}
        </span>
      </button>
    );
  }

  return (
    <div
      role="group"
      aria-label="Theme preference"
      className={cn(
        'inline-flex items-center rounded-full border border-border bg-surface p-0.5',
        className
      )}
    >
      {OPTIONS.map((opt) => {
        const Icon = opt.icon;
        const active = mounted && theme === opt.id;
        return (
          <button
            key={opt.id}
            type="button"
            onClick={() => setTheme(opt.id)}
            aria-label={`Use ${opt.label} theme`}
            aria-pressed={active}
            title={opt.label}
            className={cn(
              'inline-flex h-6 w-6 items-center justify-center rounded-full transition-[color,background-color,box-shadow] duration-200 ease-out-strong cursor-pointer',
              active
                ? 'bg-background text-foreground shadow-xs ring-1 ring-border'
                : 'text-muted-foreground hover:text-foreground'
            )}
          >
            <Icon className="h-3.5 w-3.5" />
          </button>
        );
      })}
    </div>
  );
}
