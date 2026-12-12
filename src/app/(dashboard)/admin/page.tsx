import React, { Suspense } from 'react';
import { FormSkeleton } from '@/components/motion/PageSkeletons';
import Link from 'next/link';
import { redirect } from 'next/navigation';
import { ShieldAlert } from 'lucide-react';
import { createClient } from '@/lib/supabase/server';
import { getServerUserAndProfile } from '@/lib/server-auth';
import { buttonVariants } from '@/components/ui/button-variants';
import {
  AdminClient,
  type PaymentRequestItem,
} from '@/components/admin/AdminClient';

interface RawPaymentRow {
  id: string;
  user_id: string;
  plan_requested: string;
  amount_bdt: number;
  payment_method: string;
  sender_phone: string;
  trx_id: string;
  status: string;
  created_at: string;
  profiles?:
    | { email?: string | null; full_name?: string | null }
    | Array<{ email?: string | null; full_name?: string | null }>
    | null;
}

function extractProfileFields(profiles: RawPaymentRow['profiles']): {
  email?: string | null;
  full_name?: string | null;
} {
  if (!profiles) return {};
  if (Array.isArray(profiles)) return profiles[0] ?? {};
  return profiles;
}

async function AdminServer() {
  const { user, profile } = await getServerUserAndProfile();
  if (!user) {
    redirect('/login?redirectTo=/admin');
  }

  if (profile?.role !== 'admin') {
    return (
      <div className="flex min-h-[60vh] flex-col items-center justify-center p-6 text-center space-y-3">
        <div className="flex h-12 w-12 items-center justify-center rounded-full border border-destructive/30 bg-destructive/10 text-destructive">
          <ShieldAlert className="h-6 w-6" />
        </div>
        <h2 className="text-xl font-semibold tracking-tight text-foreground">Access Denied</h2>
        <p className="max-w-md text-xs text-muted-foreground leading-relaxed">
          You do not have administrative privileges to access this control center.
        </p>
        <Link href="/dashboard" className={buttonVariants({ variant: 'default', size: 'sm' })}>
          Return to Dashboard
        </Link>
      </div>
    );
  }

  const supabase = await createClient();
  const { data } = await supabase
    .from('payment_requests')
    .select(
      `
      id,
      user_id,
      plan_requested,
      amount_bdt,
      payment_method,
      sender_phone,
      trx_id,
      status,
      created_at,
      profiles (
        email,
        full_name
      )
    `
    )
    .eq('status', 'pending')
    .order('created_at', { ascending: false })
    .limit(50);

  const rows = (data ?? []) as RawPaymentRow[];
  const missingUserIds = rows
    .filter((r) => !extractProfileFields(r.profiles).email)
    .map((r) => r.user_id);

  const profileMap: Record<string, { email: string; full_name: string }> = {};
  if (missingUserIds.length > 0) {
    const { data: profs } = await supabase
      .from('profiles')
      .select('id, email, full_name')
      .in('id', Array.from(new Set(missingUserIds)));

    if (profs) {
      profs.forEach((p) => {
        profileMap[p.id] = { email: String(p.email), full_name: String(p.full_name || '') };
      });
    }
  }

  const initialPayments: PaymentRequestItem[] = rows.map((row) => {
    const joined = extractProfileFields(row.profiles);
    const email = joined.email || profileMap[row.user_id]?.email || 'N/A';
    const name = joined.full_name || profileMap[row.user_id]?.full_name || '';
    return {
      id: row.id,
      user_id: row.user_id,
      plan_requested: row.plan_requested,
      amount_bdt: row.amount_bdt,
      payment_method: row.payment_method,
      sender_phone: row.sender_phone,
      trx_id: row.trx_id,
      status: row.status,
      created_at: row.created_at,
      user_email: email,
      user_name: name,
    };
  });

  return <AdminClient initialPayments={initialPayments} />;
}

export default function AdminPage() {
  return (
    <Suspense
      fallback={
        <FormSkeleton label="Loading admin portal…" />
      }
    >
      <div className="animate-reveal">
        <AdminServer />
      </div>
    </Suspense>
  );
}
