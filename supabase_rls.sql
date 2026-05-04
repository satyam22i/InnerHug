-- ═══════════════════════════════════════════════════════════════════════════
-- InnerHug — Supabase Row Level Security (RLS) Policies
-- ═══════════════════════════════════════════════════════════════════════════
-- Run this entire script in Supabase Dashboard → SQL Editor
--
-- PURPOSE:
--   Lock ALL tables so only the backend (service_role key) can read/write.
--   No direct client access, no anon access, no Supabase Auth user access.
--   All data flows exclusively through our Next.js API routes.
--
-- IMPORTANT: After running this, test every API route to confirm they still
-- work (they use SUPABASE_SERVICE_ROLE_KEY which bypasses RLS).
-- ═══════════════════════════════════════════════════════════════════════════


-- ───────────────────────────────────────────────────────────────────────────
-- USERS TABLE
-- ───────────────────────────────────────────────────────────────────────────

-- Enable RLS
ALTER TABLE public.users ENABLE ROW LEVEL SECURITY;

-- Drop any existing policies to start clean
DROP POLICY IF EXISTS "allow_service_role_all" ON public.users;
DROP POLICY IF EXISTS "allow_anon" ON public.users;
DROP POLICY IF EXISTS "allow_authenticated" ON public.users;

-- Only the service_role (our backend) can do anything with users
-- The service_role key bypasses RLS by default in Supabase, but
-- explicitly deny everyone else for defense in depth
CREATE POLICY "deny_all_non_service" ON public.users
  AS RESTRICTIVE
  FOR ALL
  TO anon, authenticated
  USING (false)
  WITH CHECK (false);


-- ───────────────────────────────────────────────────────────────────────────
-- MOOD_ENTRIES TABLE
-- ───────────────────────────────────────────────────────────────────────────

ALTER TABLE public.mood_entries ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "allow_service_role_all" ON public.mood_entries;
DROP POLICY IF EXISTS "allow_anon" ON public.mood_entries;
DROP POLICY IF EXISTS "allow_authenticated" ON public.mood_entries;
DROP POLICY IF EXISTS "deny_all_non_service" ON public.mood_entries;

CREATE POLICY "deny_all_non_service" ON public.mood_entries
  AS RESTRICTIVE
  FOR ALL
  TO anon, authenticated
  USING (false)
  WITH CHECK (false);


-- ───────────────────────────────────────────────────────────────────────────
-- VERIFICATION: After running, test these queries as anon role
-- They should ALL return empty or permission denied:
-- ───────────────────────────────────────────────────────────────────────────
-- SELECT * FROM public.users LIMIT 1;         -- should return 0 rows
-- SELECT * FROM public.mood_entries LIMIT 1;  -- should return 0 rows
--
-- And as service_role (what our backend uses):
-- SELECT * FROM public.users LIMIT 1;         -- should return data ✓
-- ═══════════════════════════════════════════════════════════════════════════
