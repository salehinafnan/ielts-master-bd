'use client';

import React, { useState, useEffect, useMemo, useSyncExternalStore, Suspense } from 'react';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import {
  LayoutDashboard,
  FileText,
  BookOpen,
  CreditCard,
  Shield,
  LogOut,
  Menu,
  X,
  User,
  GraduationCap,
  PanelLeftClose,
  PanelLeftOpen,
  ChevronRight,
} from 'lucide-react';
import { cn } from 'cn';
import { createClient } from '@/lib/supabase/client';
import { UserProfile } from '@/lib/types';
import { getEffectiveSubscriptionTier } from '@/lib/utils';
import { useExamStore } from '@/store/useExamStore';
import { BrandLogo } from '@/components/brand/BrandLogo';
import { ThemeToggle } from '@/components/theme/ThemeToggle';
import { Badge, BadgeProps } from '@/components/ui/badge';
import { subscribeProfileUpdated } from '@/lib/profile-events';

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

function setSidebarPreference(collapsed: boolean) {
  try {
    window.localStorage.setItem(SIDEBAR_STORAGE_KEY, collapsed ? '1' : '0');
    window.dispatchEvent(new Event(SIDEBAR_EVENT));
  } catch {
    // ignore storage failures
  }
}

const TIER_LABELS: Record<
  UserProfile['subscription_tier'],
  { label: string; variant: BadgeProps['variant'] }
> = {
  free: { label: 'Free Tier', variant: 'secondary' },
  crash_7d: { label: 'Crash 7-Day', variant: 'warning' },
  pro_1m: { label: 'Pro 1 Month', variant: 'info' },
  pro_3m: { label: 'Pro 3 Months', variant: 'info' },
  pro_1y: { label: 'Pro 1 Year', variant: 'success' },
};

const ROUTE_TITLES: { prefix: string; title: string }[] = [
  { prefix: '/dashboard', title: 'Overview' },
  { prefix: '/profile', title: 'Profile & Security' },
  { prefix: '/academy', title: 'Master Curriculum' },
  { prefix: '/tests', title: 'Mock Tests' },
  { prefix: '/cambridge-grader', title: 'Cambridge Grader' },
  { prefix: '/pricing', title: 'Pricing & Plans' },
  { prefix: '/admin', title: 'Admin Portal' },
];

interface NavItem {
  href: string;
  label: string;
  icon: React.ComponentType<{ className?: string }>;
}

function NavLinks({
  navItems,
  collapsed,
  onNavigate,
}: {
  navItems: NavItem[];
  collapsed: boolean;
  onNavigate: () => void;
}) {
  const pathname = usePathname();

  return (
    <nav className="space-y-1" aria-label="Workspace navigation">
      {navItems.map((item) => {
        const Icon = item.icon;
        const isActive =
          pathname === item.href ||
          (item.href !== '/dashboard' && pathname.startsWith(item.href));

        return (
          <Link
            key={item.href}
            href={item.href}
            onClick={onNavigate}
            title={collapsed ? item.label : undefined}
            aria-label={item.label}
            className={cn(
              'group flex items-center rounded-lg text-sm transition-colors',
              collapsed ? 'h-9 w-9 mx-auto justify-center' : 'gap-2.5 px-2.5 py-2',
              isActive
                ? 'bg-muted text-foreground font-medium border border-border'
                : 'text-muted-foreground hover:bg-muted/60 hover:text-foreground border border-transparent'
            )}
          >
            <Icon
              className={cn(
                'h-4 w-4 shrink-0 transition-colors',
                isActive ? 'text-foreground' : 'text-muted-foreground group-hover:text-foreground'
              )}
            />
            {!collapsed && <span className="truncate">{item.label}</span>}
          </Link>
        );
      })}
    </nav>
  );
}

function BreadcrumbSection() {
  const pathname = usePathname();
  const match = ROUTE_TITLES.find((r) => pathname.startsWith(r.prefix));
  const title = match?.title || 'Workspace';

  return (
    <div className="flex items-center gap-1.5 text-sm min-w-0">
      <span className="hidden sm:inline text-muted-foreground truncate">Workspace</span>
      <ChevronRight className="hidden sm:inline h-3.5 w-3.5 text-muted-foreground/60 shrink-0" />
      <span className="font-medium text-foreground truncate">{title}</span>
    </div>
  );
}

interface SidebarProfileCardProps {
  collapsed: boolean;
  displayName: string;
  displayEmail: string;
  tierConfig: { label: string; variant: BadgeProps['variant'] };
  currentTier: UserProfile['subscription_tier'];
  onNavigate: () => void;
  active?: boolean;
}

function SidebarProfileCardView({
  collapsed,
  displayName,
  displayEmail,
  tierConfig,
  currentTier,
  onNavigate,
  active = false,
}: SidebarProfileCardProps) {
  if (collapsed) {
    return (
      <Link
        href="/profile"
        onClick={onNavigate}
        title={`${displayName} (${tierConfig.label}) — Manage Profile`}
        aria-label={`Open profile settings for ${displayName}`}
        className={cn(
          'mx-auto flex h-9 w-9 items-center justify-center rounded-full border bg-background text-xs font-medium text-foreground transition-colors hover:border-foreground/40 hover:bg-muted',
          active ? 'border-foreground/50 ring-2 ring-ring/20' : 'border-border'
        )}
      >
        {displayName.charAt(0).toUpperCase() || <User className="h-4 w-4" />}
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
        aria-label={`Open profile and security settings for ${displayName}`}
        className="flex items-center gap-2.5 focus-visible:outline-none after:absolute after:inset-0 after:rounded-lg"
      >
        <div className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full border border-border bg-muted text-xs font-medium text-foreground">
          {displayName.charAt(0).toUpperCase() || <User className="h-3.5 w-3.5" />}
        </div>
        <div className="min-w-0 flex-1">
          <p className="truncate text-xs font-medium text-foreground leading-tight">
            {displayName}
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

function SidebarProfileCard(props: Omit<SidebarProfileCardProps, 'active'>) {
  const pathname = usePathname();
  return <SidebarProfileCardView {...props} active={pathname.startsWith('/profile')} />;
}

export default function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const router = useRouter();
  const supabase = useMemo(() => createClient(), []);

  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [signingOut, setSigningOut] = useState(false);

  const isCollapsed = useSyncExternalStore(
    subscribeSidebar,
    getSidebarSnapshot,
    getSidebarServerSnapshot
  );

  useEffect(() => {
    async function fetchUserProfile() {
      const {
        data: { user },
      } = await supabase.auth.getUser();

      if (!user) {
        return;
      }

      const { data, error } = await supabase
        .from('profiles')
        .select('*')
        .eq('id', user.id)
        .single();

      if (data && !error) {
        setProfile(data as UserProfile);
      }
    }

    fetchUserProfile();

    const unsubscribe = subscribeProfileUpdated((detail) => {
      if (detail.full_name !== undefined) {
        setProfile((prev) =>
          prev
            ? {
                ...prev,
                full_name: detail.full_name ?? prev.full_name,
              }
            : prev
        );
      }
    });

    return () => {
      unsubscribe();
    };
  }, [supabase]);

  const handleSignOut = async () => {
    setSigningOut(true);
    useExamStore.getState().resetExam();
    await supabase.auth.signOut();
    router.push('/login');
    router.refresh();
  };

  const navItems: NavItem[] = [
    { href: '/dashboard', label: 'Overview', icon: LayoutDashboard },
    { href: '/academy', label: 'Master Curriculum', icon: GraduationCap },
    { href: '/tests', label: 'Mock Tests', icon: FileText },
    { href: '/cambridge-grader', label: 'Cambridge Grader', icon: BookOpen },
    { href: '/pricing', label: 'Pricing & Plans', icon: CreditCard },
    ...(profile?.role === 'admin'
      ? [{ href: '/admin', label: 'Admin Portal', icon: Shield }]
      : []),
  ];

  const currentTier = getEffectiveSubscriptionTier(profile);
  const tierConfig = TIER_LABELS[currentTier];
  const displayName = profile?.full_name || profile?.email?.split('@')[0] || 'Student';
  const displayEmail = profile?.email || '';

  const renderSidebarInner = (collapsed: boolean, isMobileDrawer: boolean) => (
    <div className="flex h-full flex-col justify-between bg-surface">
      <div className="flex flex-col min-h-0">
        {/* Sidebar Top Brand Bar (h-14 aligned with main utility header) */}
        <div
          className={cn(
            'flex h-14 items-center border-b border-border shrink-0',
            collapsed ? 'justify-center px-2' : 'justify-between px-4'
          )}
        >
          <Link
            href="/"
            onClick={() => setMobileOpen(false)}
            aria-label="IELTS Master BD Home"
            className="flex items-center"
          >
            <BrandLogo variant={collapsed ? 'compact' : 'default'} />
          </Link>

          {isMobileDrawer && (
            <button
              type="button"
              onClick={() => setMobileOpen(false)}
              className="inline-flex h-8 w-8 items-center justify-center rounded-md text-muted-foreground hover:bg-muted hover:text-foreground transition-colors"
              aria-label="Close menu"
            >
              <X className="h-4 w-4" />
            </button>
          )}
        </div>

        {/* Navigation Links */}
        <div className={cn('py-4 overflow-y-auto', collapsed ? 'px-2' : 'px-3')}>
          {!collapsed && (
            <div className="px-2.5 pb-2 text-[11px] font-mono uppercase tracking-wider text-muted-foreground">
              Preparation
            </div>
          )}

          <Suspense
            fallback={
              <nav className="space-y-1">
                {navItems.map((item) => {
                  const Icon = item.icon;
                  return (
                    <Link
                      key={item.href}
                      href={item.href}
                      className={cn(
                        'flex items-center rounded-lg text-sm text-muted-foreground',
                        collapsed ? 'h-9 w-9 mx-auto justify-center' : 'gap-2.5 px-2.5 py-2'
                      )}
                    >
                      <Icon className="h-4 w-4 shrink-0" />
                      {!collapsed && <span className="truncate">{item.label}</span>}
                    </Link>
                  );
                })}
              </nav>
            }
          >
            <NavLinks
              navItems={navItems}
              collapsed={collapsed}
              onNavigate={() => setMobileOpen(false)}
            />
          </Suspense>
        </div>
      </div>

      {/* Bottom User Card & Sign Out */}
      <div className={cn('border-t border-border py-3 space-y-2', collapsed ? 'px-2' : 'px-3')}>
        <Suspense
          fallback={
            <SidebarProfileCardView
              collapsed={collapsed}
              displayName={displayName}
              displayEmail={displayEmail}
              tierConfig={tierConfig}
              currentTier={currentTier}
              onNavigate={() => setMobileOpen(false)}
            />
          }
        >
          <SidebarProfileCard
            collapsed={collapsed}
            displayName={displayName}
            displayEmail={displayEmail}
            tierConfig={tierConfig}
            currentTier={currentTier}
            onNavigate={() => setMobileOpen(false)}
          />
        </Suspense>

        <button
          type="button"
          onClick={handleSignOut}
          disabled={signingOut}
          title={collapsed ? 'Sign Out' : undefined}
          aria-label="Sign Out"
          className={cn(
            'flex items-center rounded-lg text-xs font-medium text-muted-foreground transition-colors hover:bg-rose-500/10 hover:text-rose-600 dark:hover:text-rose-400 disabled:opacity-50 cursor-pointer',
            collapsed ? 'h-9 w-9 mx-auto justify-center' : 'w-full gap-2.5 px-2.5 py-2'
          )}
        >
          <LogOut className="h-4 w-4 shrink-0" />
          {!collapsed && <span>{signingOut ? 'Signing out...' : 'Sign Out'}</span>}
        </button>
      </div>
    </div>
  );

  return (
    <div className="flex min-h-screen bg-background text-foreground">
      {/* Desktop Collapsible Sidebar */}
      <aside
        className={cn(
          'hidden md:block shrink-0 border-r border-border transition-[width] duration-200 ease-out',
          isCollapsed ? 'w-16' : 'w-60'
        )}
      >
        <div className="sticky top-0 h-screen">{renderSidebarInner(isCollapsed, false)}</div>
      </aside>

      {/* Mobile Backdrop */}
      {mobileOpen && (
        <div
          className="fixed inset-0 z-40 bg-background/80 backdrop-blur-xs md:hidden"
          onClick={() => setMobileOpen(false)}
        />
      )}

      {/* Mobile Slide-Over Drawer */}
      <div
        className={cn(
          'fixed inset-y-0 left-0 z-50 w-64 transform border-r border-border bg-surface transition-transform duration-200 ease-out md:hidden',
          mobileOpen ? 'translate-x-0' : '-translate-x-full'
        )}
      >
        {renderSidebarInner(false, true)}
      </div>

      {/* Main Column */}
      <div className="flex flex-1 flex-col min-w-0">
        {/* Top Utility Header (Desktop & Mobile) */}
        <header className="sticky top-0 z-30 flex h-14 items-center justify-between gap-3 border-b border-border bg-background/80 backdrop-blur-md px-4 sm:px-6">
          <div className="flex items-center gap-2.5 min-w-0">
            {/* Mobile Drawer Trigger */}
            <button
              type="button"
              onClick={() => setMobileOpen(true)}
              className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-border bg-background text-muted-foreground hover:bg-muted hover:text-foreground transition-colors md:hidden"
              aria-label="Open menu"
            >
              <Menu className="h-4 w-4" />
            </button>

            {/* Desktop Collapse Toggle */}
            <button
              type="button"
              onClick={() => setSidebarPreference(!isCollapsed)}
              className="hidden md:inline-flex h-8 w-8 items-center justify-center rounded-lg border border-border bg-background text-muted-foreground hover:bg-muted hover:text-foreground transition-colors cursor-pointer"
              aria-label={isCollapsed ? 'Expand sidebar' : 'Collapse sidebar'}
              title={isCollapsed ? 'Expand sidebar' : 'Collapse sidebar'}
            >
              {isCollapsed ? (
                <PanelLeftOpen className="h-4 w-4" />
              ) : (
                <PanelLeftClose className="h-4 w-4" />
              )}
            </button>

            <div className="md:hidden">
              <Link href="/dashboard" aria-label="IELTS Master BD">
                <BrandLogo variant="compact" />
              </Link>
            </div>

            <Suspense fallback={<span className="text-sm font-medium text-foreground">Workspace</span>}>
              <BreadcrumbSection />
            </Suspense>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <Badge variant={tierConfig.variant} className="hidden xs:inline-flex">
              {tierConfig.label}
            </Badge>
            <ThemeToggle variant="icon" />
          </div>
        </header>

        <main className="flex-1 px-4 py-6 sm:px-6 lg:px-8 max-w-7xl w-full mx-auto">
          {children}
        </main>
      </div>
    </div>
  );
}
