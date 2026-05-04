-- ==========================================
-- InnerHug Supabase Migration V2
-- Run this in the Supabase SQL Editor
-- Adds missing columns that the app code expects
-- ==========================================

-- Add missing columns to users table (safe: IF NOT EXISTS prevents errors if already added)

ALTER TABLE users
  ADD COLUMN IF NOT EXISTS avatar TEXT,
  ADD COLUMN IF NOT EXISTS password TEXT,
  ADD COLUMN IF NOT EXISTS daily_family_time_used_minutes INTEGER DEFAULT 0,
  ADD COLUMN IF NOT EXISTS subscription_ends_at TIMESTAMP WITH TIME ZONE,
  ADD COLUMN IF NOT EXISTS free_trial_plan TEXT,
  ADD COLUMN IF NOT EXISTS free_trial_started_at TIMESTAMP WITH TIME ZONE,
  ADD COLUMN IF NOT EXISTS free_trial_ends_at TIMESTAMP WITH TIME ZONE,
  ADD COLUMN IF NOT EXISTS free_trial_duration TEXT DEFAULT 'monthly',
  ADD COLUMN IF NOT EXISTS free_trial_used BOOLEAN DEFAULT false,
  ADD COLUMN IF NOT EXISTS razorpay_subscription_id TEXT,
  ADD COLUMN IF NOT EXISTS max_chats INTEGER;

-- Rename password_hash to password if it exists (to match what the code expects)
-- NOTE: Run only if your column is called 'password_hash' not 'password'
-- ALTER TABLE users RENAME COLUMN password_hash TO password;

-- If avatar_public_id data exists and avatar is empty, backfill avatar URLs
-- (Replace 'your_cloud_name' with your actual Cloudinary cloud name)
-- UPDATE users
--   SET avatar = 'https://res.cloudinary.com/your_cloud_name/image/upload/' || avatar_public_id
--   WHERE avatar IS NULL AND avatar_public_id IS NOT NULL AND avatar_public_id != '';
