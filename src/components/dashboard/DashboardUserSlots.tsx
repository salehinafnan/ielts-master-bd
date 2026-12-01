'use client';

import React, {
  createContext,
  useContext,
  useEffect,
  useState,
  useSyncExternalStore,
} from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { ChevronRight, Shield, User } from 'lucide-react';
import { cn } from 'cn';
import { Badge, type BadgeProps } from '@/components/ui/badge';
import { subscribeProfileUpdated } from '@/lib/profile-events';
import type { SubscriptionTier } from '@/lib/types';

export const TIER_LABELS: Record<
  SubscriptionTier,
  { label: string; variant: BadgeProps['variant'] }
> = {
  free: { label: 'Free Tier', variant: 'secondary' },
  crash_7d: { label: 'Crash 7-Day', variant: 'warning' },
  pro_1m: { label: 'Pro 1 Month', variant: 'info' },
  pro_3m: { label: 'Pro 3 Months', variant: 'info' },
  pro_1y: { label: 'Pro 1 Year', variant: 'success' },
};

const SidebarSlotContext = createContext<{
  collapsed: boolean;
  onNavigate: () => void;
}>({
  collapsed: false,
  onNavigate: () => {},
});

export function SidebarSlotProvider({
  collapsed,
  onNavigate,
  children,
}: {
  collapsed: boolean;
  onNavigate: () => void;
  children: React.ReactNode;
}) {
  return (
    <SidebarSlotContext value={{ collapsed, onNavigate }}>{children}</SidebarSlotContext>
  );
}

const ProfileOverrideContext = createContext<{
  fullNameOverride: string | null | undefined;
}>({
  fullNameOverride: undefined,
});

export function DashboardProfileOverrideProvider({
  children,
}: {
  children: React.ReactNode;
}) {
  const [fullNameOverride, setFullNameOverride] = useState<string | null | undefined>(
    undefined
  );

  useEffect(() => {
    return subscribeProfileUpdated((detail) => {
      if (detail.full_name !== undefined) {
        setFullNameOverride(detail.full_name);
      }
    });
  }, []);

  return (
    <ProfileOverrideContext value={{ fullNameOverride }}>{children}</ProfileOverrideContext>
  );
}

export function HeaderTierBadgeClient({ tier }: { tier: SubscriptionTier }) {
  const tierConfig = TIER_LABELS[tier];
  return (
    <Badge variant={tierConfig.variant} className="hidden xs:inline-flex">
      {tierConfig.label}
    </Badge>
  );
}

export function AdminNavLinkClient() {
  const pathname = usePathname();
  const { collapsed, onNavigate } = useContext(SidebarSlotContext);
  const isActive = pathname.startsWith('/admin');

  return (
    <Link
      href="/admin"
      onClick={onNavigate}
      title={collapsed ? 'Admin Portal' : undefined}
      className={cn(
        'group flex items-center rounded-lg text-sm transition-colors',
        collapsed ? 'h-9 w-9 mx-auto justify-center' : 'gap-2.5 px-2.5 py-2',
        isActive
          ? 'bg-muted text-foreground font-medium border border-border'
          : 'text-muted-foreground hover:bg-muted/60 hover:text-foreground border border-transparent'
      )}
    >
      <Shield
        className={cn(
          'h-4 w-4 shrink-0 transition-colors',
          isActive ? 'text-foreground' : 'text-muted-foreground group-hover:text-foreground'
        )}
      />
      {!collapsed && <span className="truncate">Admin Portal</span>}
    </Link>
  );
}

export function SidebarProfileCardFallback({
  displayName,
  displayEmail,
  currentTier,
}: {
  displayName: string;
  displayEmail: string;
  currentTier: SubscriptionTier;
}) {
  return (
    <SidebarProfileCardView
      displayName={displayName}
      displayEmail={displayEmail}
      currentTier={currentTier}
      active={false}
    />
  );
}

export function SidebarProfileCardClient({
  displayName,
  displayEmail,
  currentTier,
}: {
  displayName: string;
  displayEmail: string;
  currentTier: SubscriptionTier;
}) {
  const pathname = usePathname();
  return (
    <SidebarProfileCardView
      displayName={displayName}
      displayEmail={displayEmail}
      currentTier={currentTier}
      active={pathname.startsWith('/profile')}
    />
  );
}

function SidebarProfileCardView({
  displayName,
  displayEmail,
  currentTier,
  active,
}: {
  displayName: string;
  displayEmail: string;
  currentTier: SubscriptionTier;
  active: boolean;
}) {
  const { collapsed, onNavigate } = useContext(SidebarSlotContext);
  const { fullNameOverride } = useContext(ProfileOverrideContext);

  const resolvedName =
    fullNameOverride !== undefined && fullNameOverride !== null && fullNameOverride.trim()
      ? fullNameOverride.trim()
      : displayName;
  const tierConfig = TIER_LABELS[currentTier];

  if (collapsed) {
    return (
      <Link
        href="/profile"
        onClick={onNavigate}
        title={`${resolvedName} (${tierConfig.label}) — Manage Profile`}
        aria-label={`Open profile settings for ${resolvedName}`}
        className={cn(
          'mx-auto flex h-9 w-9 items-center justify-center rounded-full border bg-background text-xs font-medium text-foreground transition-colors hover:border-foreground/40 hover:bg-muted',
          active ? 'border-foreground/50 ring-2 ring-ring/20' : 'border-border'
        )}
      >
        {resolvedName.charAt(0).toUpperCase() || <User className="h-4 w-4" />}
      </Link>
    );
  }

  return (
    <div
      className={cn(
        'group relative rounded-lg border bg-background px-3 py-2.5 transition-colors hover:border-foreground/30 hover:bg-muted/40',
        active ? 'border-foreground/40 bg-muted/40' : 'border-border'
      )}
    >
      <Link
        href="/profile"
        onClick={onNavigate}
        aria-label={`Open profile and security settings for ${resolvedName}`}
        className="flex items-center gap-2.5 focus-visible:outline-none after:absolute after:inset-0 after:rounded-lg"
      >
        <div className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full border border-border bg-muted text-xs font-medium text-foreground">
          {resolvedName.charAt(0).toUpperCase() || <User className="h-3.5 w-3.5" />}
        </div>
        <div className="min-w-0 flex-1">
          <p className="truncate text-xs font-medium text-foreground leading-tight">
            {resolvedName}
          </p>
          {displayEmail && (
            <p className="truncate font-mono text-[10px] text-muted-foreground leading-tight mt-0.5">
              {displayEmail}
            </p>
          )}
        </div>
        <ChevronRight className="h-3.5 w-3.5 shrink-0 text-muted-foreground/60 transition-transform group-hover:translate-x-0.5 group-hover:text-foreground" />
      </Link>

      <div className="mt-2 flex items-center justify-between gap-2 pt-2 border-t border-border">
        <Badge variant={tierConfig.variant}>{tierConfig.label}</Badge>
        {currentTier === 'free' ? (
          <Link
            href="/pricing"
            onClick={onNavigate}
            className="relative z-10 text-[11px] font-medium text-foreground hover:underline"
          >
            Upgrade
          </Link>
        ) : (
          <span className="font-mono text-[10px] text-muted-foreground transition-colors group-hover:text-foreground">
            Account
          </span>
        )}
      </div>
    </div>
  );
}

// Re-export sidebar collapse helper cleanly for DashboardShellClient
const SIDEBAR_STORAGE_KEY = 'ielts-sidebar-collapsed';
const SIDEBAR_EVENT = 'ielts-sidebar-toggle';

function subscribeSidebar(callback: () => void) {
  const onCustom = () => callback();
  const onStorage = (e: StorageEvent) => {
    if (e.key === SIDEBAR_STORAGE_KEY) callback();
  };
  window.addEventListener(SIDEBAR_EVENT, onCustom);
  window.addEventListener('storage', onStorage);
  return () => {
    window.removeEventListener(SIDEBAR_EVENT, onCustom);
    window.removeEventListener('storage', onStorage);
  };
}

function getSidebarSnapshot(): boolean {
  try {
    return window.localStorage.getItem(SIDEBAR_STORAGE_KEY) === '1';
  } catch {
    return false;
  }
}

function getSidebarServerSnapshot(): boolean {
  return false;
}

export function setSidebarPreference(collapsed: boolean) {
  try {
    window.localStorage.setItem(SIDEBAR_STORAGE_KEY, collapsed ? '1' : '0');
    window.dispatchEvent(new Event(SIDEBAR_EVENT));
  } catch {
    // ignore storage failures
  }
}

export function useSidebarCollapsed(): boolean {
  return useSyncExternalStore(
    subscribeSidebar,
    getSidebarSnapshot,
    getSidebarServerSnapshot
  );
}
