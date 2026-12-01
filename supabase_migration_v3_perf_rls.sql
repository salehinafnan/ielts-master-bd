-- =========================================================================
-- IELTS Master BD — Performance, Indexing & RLS Security Upgrade (v3)
-- Run in Supabase SQL Editor AFTER the matching app deployment goes live.
-- Safe & Idempotent: Can be executed repeatedly without data loss.
-- =========================================================================

BEGIN;

-- -------------------------------------------------------------------------
-- STEP 1: High-Impact Composite Indexes for Hot Queries
-- -------------------------------------------------------------------------
CREATE INDEX IF NOT EXISTS idx_test_attempts_user_completed
  ON public.test_attempts (user_id, completed_at DESC);

CREATE INDEX IF NOT EXISTS idx_payment_requests_status_created
  ON public.payment_requests (status, created_at DESC);

CREATE INDEX IF NOT EXISTS idx_payment_requests_user_created
  ON public.payment_requests (user_id, created_at DESC);

CREATE INDEX IF NOT EXISTS idx_tests_category_module
  ON public.tests (test_category, module_type, created_at);

CREATE UNIQUE INDEX IF NOT EXISTS idx_payment_requests_one_pending_per_user
  ON public.payment_requests (user_id)
  WHERE status = 'pending';

-- -------------------------------------------------------------------------
-- STEP 2: Atomic AI Credit Refund RPC + Hardened Function Permissions
-- -------------------------------------------------------------------------
CREATE OR REPLACE FUNCTION public.refund_ai_credit(p_user_id UUID)
RETURNS VOID
LANGUAGE plpgsql
SECURITY DEFINER SET search_path = public
AS $$
DECLARE
  v_profile public.profiles%ROWTYPE;
  v_is_active_pro BOOLEAN;
BEGIN
  SELECT * INTO v_profile FROM public.profiles WHERE id = p_user_id FOR UPDATE;
  IF NOT FOUND THEN
    RETURN;
  END IF;

  v_is_active_pro := (
    v_profile.subscription_tier <> 'free'
    AND v_profile.subscription_expires_at IS NOT NULL
    AND v_profile.subscription_expires_at > NOW()
  );

  IF NOT v_is_active_pro THEN
    UPDATE public.profiles
    SET free_ai_credits_used = GREATEST(0, COALESCE(free_ai_credits_used, 0) - 1)
    WHERE id = p_user_id;
  ELSE
    UPDATE public.ai_usage_logs
    SET usage_count = GREATEST(0, usage_count - 1)
    WHERE user_id = p_user_id AND used_date = CURRENT_DATE;
  END IF;
END;
$$;

-- Restrict credit RPCs strictly to server-side service_role calls
REVOKE ALL ON FUNCTION public.consume_ai_credit(UUID) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.consume_ai_credit(UUID) TO service_role;

REVOKE ALL ON FUNCTION public.refund_ai_credit(UUID) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.refund_ai_credit(UUID) TO service_role;

-- -------------------------------------------------------------------------
-- STEP 3: Optimize RLS Functions & Policies (initPlan-friendly auth.uid())
-- -------------------------------------------------------------------------
CREATE OR REPLACE FUNCTION public.is_admin()
RETURNS BOOLEAN
LANGUAGE sql
SECURITY DEFINER SET search_path = public
STABLE
AS $$
  SELECT EXISTS (
    SELECT 1 FROM public.profiles WHERE id = (select auth.uid()) AND role = 'admin'
  );
$$;

-- 3.1 Lock public.tests direct client SELECT to admins only
-- (Student mock lists, exam delivery, results & grading now run through
-- authenticated Next.js server routes / Server Components that enforce
-- is_premium paywalls and strip answer keys.)
DROP POLICY IF EXISTS "Anyone can view tests" ON public.tests;
DROP POLICY IF EXISTS "Admins can view tests" ON public.tests;
CREATE POLICY "Admins can view tests"
  ON public.tests FOR SELECT
  USING (public.is_admin());

-- 3.2 profiles policies
DROP POLICY IF EXISTS "Users can view own profile or admin views all" ON public.profiles;
CREATE POLICY "Users can view own profile or admin views all"
  ON public.profiles FOR SELECT
  USING ((select auth.uid()) = id OR public.is_admin());

DROP POLICY IF EXISTS "Users can insert own profile" ON public.profiles;
CREATE POLICY "Users can insert own profile"
  ON public.profiles FOR INSERT
  WITH CHECK ((select auth.uid()) = id);

DROP POLICY IF EXISTS "Users can update own profile or admin updates all" ON public.profiles;
CREATE POLICY "Users can update own profile or admin updates all"
  ON public.profiles FOR UPDATE
  USING ((select auth.uid()) = id OR public.is_admin());

-- 3.3 test_attempts policies
DROP POLICY IF EXISTS "Users can view own attempts or admin views all" ON public.test_attempts;
CREATE POLICY "Users can view own attempts or admin views all"
  ON public.test_attempts FOR SELECT
  USING ((select auth.uid()) = user_id OR public.is_admin());

DROP POLICY IF EXISTS "Users can insert own attempts" ON public.test_attempts;
CREATE POLICY "Users can insert own attempts"
  ON public.test_attempts FOR INSERT
  WITH CHECK ((select auth.uid()) = user_id);

-- 3.4 ai_usage_logs policies
DROP POLICY IF EXISTS "Users can view own ai logs" ON public.ai_usage_logs;
CREATE POLICY "Users can view own ai logs"
  ON public.ai_usage_logs FOR SELECT
  USING ((select auth.uid()) = user_id OR public.is_admin());

DROP POLICY IF EXISTS "Users can insert own ai logs" ON public.ai_usage_logs;
CREATE POLICY "Users can insert own ai logs"
  ON public.ai_usage_logs FOR INSERT
  WITH CHECK ((select auth.uid()) = user_id);

DROP POLICY IF EXISTS "Users can update own ai logs" ON public.ai_usage_logs;
CREATE POLICY "Users can update own ai logs"
  ON public.ai_usage_logs FOR UPDATE
  USING ((select auth.uid()) = user_id);

-- 3.5 payment_requests policies
DROP POLICY IF EXISTS "Users can view own payments or admin views all" ON public.payment_requests;
CREATE POLICY "Users can view own payments or admin views all"
  ON public.payment_requests FOR SELECT
  USING ((select auth.uid()) = user_id OR public.is_admin());

DROP POLICY IF EXISTS "Users can insert own payment requests" ON public.payment_requests;
CREATE POLICY "Users can insert own payment requests"
  ON public.payment_requests FOR INSERT
  WITH CHECK ((select auth.uid()) = user_id);

COMMIT;
