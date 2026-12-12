'use client';

import React, { useState, Suspense } from 'react';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import {
  LayoutDashboard,
  FileText,
  BookOpen,
  CreditCard,
  LogOut,
  Menu,
  X,
  GraduationCap,
  PanelLeftClose,
  PanelLeftOpen,
  ChevronRight,
} from 'lucide-react';
import { cn } from 'cn';
import { useExamStore } from '@/store/useExamStore';
import { BrandLogo } from '@/components/brand/BrandLogo';
import { ThemeToggle } from '@/components/theme/ThemeToggle';
import { IconSwap } from '@/components/motion/IconSwap';
import {
  DashboardProfileOverrideProvider,
  SidebarSlotProvider,
  setSidebarPreference,
  useSidebarCollapsed,
} from '@/components/dashboard/DashboardUserSlots';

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

const BASE_NAV_ITEMS: NavItem[] = [
  { href: '/dashboard', label: 'Overview', icon: LayoutDashboard },
  { href: '/academy', label: 'Master Curriculum', icon: GraduationCap },
  { href: '/tests', label: 'Mock Tests', icon: FileText },
  { href: '/cambridge-grader', label: 'Cambridge Grader', icon: BookOpen },
  { href: '/pricing', label: 'Pricing & Plans', icon: CreditCard },
];

function NavLinks({
  collapsed,
  onNavigate,
  adminNavSlot,
}: {
  collapsed: boolean;
  onNavigate: () => void;
  adminNavSlot: React.ReactNode;
}) {
  const pathname = usePathname();

  return (
    <nav className="space-y-1">
      {BASE_NAV_ITEMS.map((item) => {
        const Icon = item.icon;
        const isActive =
          item.href === '/dashboard'
            ? pathname === '/dashboard'
            : pathname.startsWith(item.href);

        return (
          <Link
            key={item.href}
            href={item.href}
            onClick={onNavigate}
            title={collapsed ? item.label : undefined}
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
      {adminNavSlot}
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

export function DashboardShellClient({
  children,
  headerBadgeSlot,
  sidebarProfileSlot,
  adminNavSlot,
}: {
  children: React.ReactNode;
  headerBadgeSlot: React.ReactNode;
  sidebarProfileSlot: React.ReactNode;
  adminNavSlot: React.ReactNode;
}) {
  const router = useRouter();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [signingOut, setSigningOut] = useState(false);
  const isCollapsed = useSidebarCollapsed();

  const handleSignOut = async () => {
    setSigningOut(true);
    try {
      useExamStore.getState().resetExam();
      await fetch('/api/auth/signout', { method: 'POST' });
      router.push('/login');
      router.refresh();
    } finally {
      setSigningOut(false);
    }
  };

  const renderSidebarInner = (collapsed: boolean, isMobileDrawer: boolean) => (
    <SidebarSlotProvider collapsed={collapsed} onNavigate={() => setMobileOpen(false)}>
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
          <div className={cn('py-4 overflow-y-auto overscroll-y-contain', collapsed ? 'px-2' : 'px-3')}>
            {!collapsed && (
              <div className="px-2.5 pb-2 text-[11px] font-mono uppercase tracking-wider text-muted-foreground">
                Preparation
              </div>
            )}

            <Suspense
              fallback={
                <nav className="space-y-1">
                  {BASE_NAV_ITEMS.map((item) => {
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
                collapsed={collapsed}
                onNavigate={() => setMobileOpen(false)}
                adminNavSlot={adminNavSlot}
              />
            </Suspense>
          </div>
        </div>

        {/* Bottom User Card & Sign Out */}
        <div className={cn('border-t border-border py-3 space-y-2', collapsed ? 'px-2' : 'px-3')}>
          {sidebarProfileSlot}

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
    </SidebarSlotProvider>
  );

  return (
    <DashboardProfileOverrideProvider>
      <div className="flex min-h-screen bg-background text-foreground">
        {/* Desktop Collapsible Sidebar */}
        <aside
          className={cn(
            'hidden md:block shrink-0 border-r border-border bg-surface transition-[width] duration-300 ease-out-strong',
            isCollapsed ? 'w-16' : 'w-60'
          )}
        >
          <div className="sticky top-0 h-screen">{renderSidebarInner(isCollapsed, false)}</div>
        </aside>

        {/* Mobile Backdrop */}
        <div
          aria-hidden="true"
          className={cn(
            'fixed inset-0 z-40 bg-background/80 backdrop-blur-xs transition-opacity duration-200 ease-out-strong md:hidden',
            mobileOpen ? 'opacity-100' : 'pointer-events-none opacity-0'
          )}
          onClick={() => setMobileOpen(false)}
        />

        {/* Mobile Slide-Over Drawer */}
        <div
          aria-hidden={!mobileOpen}
          inert={!mobileOpen}
          className={cn(
            'fixed inset-y-0 left-0 z-50 w-64 transform border-r border-border bg-surface overscroll-contain transition-transform duration-300 ease-out-strong md:hidden',
            mobileOpen ? 'translate-x-0' : '-translate-x-full pointer-events-none'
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
                <IconSwap
                  active={isCollapsed}
                  on={<PanelLeftOpen className="h-4 w-4" />}
                  off={<PanelLeftClose className="h-4 w-4" />}
                />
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
              {headerBadgeSlot}
              <ThemeToggle variant="icon" />
            </div>
          </header>

          <main className="flex-1 px-4 py-6 sm:px-6 lg:px-8 max-w-7xl w-full mx-auto">
            {children}
          </main>
        </div>
      </div>
    </DashboardProfileOverrideProvider>
  );
}
