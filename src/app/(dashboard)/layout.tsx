import React, { Suspense } from 'react';
import { getServerUserAndProfile } from '@/lib/server-auth';
import { getEffectiveTierAt } from '@/lib/subscription';
import { Badge } from '@/components/ui/badge';
import { DashboardShellClient } from '@/components/dashboard/DashboardShellClient';
import {
  AdminNavLinkClient,
  HeaderTierBadgeClient,
  SidebarProfileCardClient,
  SidebarProfileCardFallback,
} from '@/components/dashboard/DashboardUserSlots';

async function ServerHeaderBadge() {
  const { profile, nowMs } = await getServerUserAndProfile();
  const tier = profile ? getEffectiveTierAt(profile, nowMs) : 'free';
  return <HeaderTierBadgeClient tier={tier} />;
}

async function ServerSidebarProfile() {
  const { user, profile, nowMs } = await getServerUserAndProfile();
  const displayEmail = profile?.email || user?.email || '';
  const metadataName =
    typeof user?.user_metadata?.full_name === 'string'
      ? user.user_metadata.full_name
      : typeof user?.user_metadata?.name === 'string'
        ? user.user_metadata.name
        : null;
  const displayName = (
    profile?.full_name ||
    metadataName ||
    displayEmail.split('@')[0] ||
    'Student'
  ).trim();
  const currentTier = profile ? getEffectiveTierAt(profile, nowMs) : 'free';

  return (
    <SidebarProfileCardClient
      displayName={displayName}
      displayEmail={displayEmail}
      currentTier={currentTier}
    />
  );
}

async function ServerAdminNavLink() {
  const { profile } = await getServerUserAndProfile();
  if (profile?.role !== 'admin') {
    return null;
  }
  return <AdminNavLinkClient />;
}

export default function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <DashboardShellClient
      headerBadgeSlot={
        <Suspense fallback={<Badge variant="secondary" className="hidden xs:inline-flex">Free Tier</Badge>}>
          <ServerHeaderBadge />
        </Suspense>
      }
      sidebarProfileSlot={
        <Suspense
          fallback={
            <SidebarProfileCardFallback
              displayName="Student"
              displayEmail=""
              currentTier="free"
            />
          }
        >
          <ServerSidebarProfile />
        </Suspense>
      }
      adminNavSlot={
        <Suspense fallback={null}>
          <ServerAdminNavLink />
        </Suspense>
      }
    >
      {children}
    </DashboardShellClient>
  );
}
