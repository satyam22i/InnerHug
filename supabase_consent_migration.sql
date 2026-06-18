-- ============================================================
-- InnerHug — Consent Management Migration
-- Run this in Supabase SQL Editor
-- ============================================================

-- 1. Add consent fields to existing users table
ALTER TABLE users
  ADD COLUMN IF NOT EXISTS consent_accepted_at  TIMESTAMPTZ,
  ADD COLUMN IF NOT EXISTS consent_ip            TEXT,
  ADD COLUMN IF NOT EXISTS consent_version       TEXT;

-- 2. Create consent_logs table (audit trail — every acceptance recorded)
CREATE TABLE IF NOT EXISTS consent_logs (
  id               UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id          UUID REFERENCES users(id) ON DELETE SET NULL,
  email            TEXT,                          -- for pre-signup logs
  ip_address       TEXT NOT NULL,
  policy_version   TEXT NOT NULL DEFAULT '2026-06-18',
  consent_type     TEXT NOT NULL DEFAULT 'signup_checkbox',
                   -- 'signup_checkbox' | 'policy_update_popup' | 'google_signup'
  consented_at     TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  created_at       TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 3. Index for fast lookup by user
CREATE INDEX IF NOT EXISTS idx_consent_logs_user_id   ON consent_logs(user_id);
CREATE INDEX IF NOT EXISTS idx_consent_logs_email      ON consent_logs(email);
CREATE INDEX IF NOT EXISTS idx_consent_logs_consented  ON consent_logs(consented_at DESC);

-- 4. RLS — only service role can write; users can read their own record
ALTER TABLE consent_logs ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Service role full access on consent_logs"
  ON consent_logs FOR ALL
  USING (auth.role() = 'service_role');

-- 5. Optional: view for admin dashboard
CREATE OR REPLACE VIEW consent_summary AS
SELECT
  cl.id,
  cl.user_id,
  COALESCE(u.email, cl.email) AS email,
  u.name,
  cl.ip_address,
  cl.policy_version,
  cl.consent_type,
  cl.consented_at
FROM consent_logs cl
LEFT JOIN users u ON u.id = cl.user_id
ORDER BY cl.consented_at DESC;
