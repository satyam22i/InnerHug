-- Enable UUID extension if not already enabled
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- Create the organizations table
CREATE TABLE IF NOT EXISTS public.organizations (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    name TEXT NOT NULL,
    slug TEXT NOT NULL UNIQUE,
    type TEXT NOT NULL CHECK (type IN ('HR', 'COLLEGE')),
    logo_url TEXT,
    org_code TEXT NOT NULL UNIQUE,
    admin_password_hash TEXT NOT NULL,
    subscription_tier TEXT DEFAULT 'TRIAL',
    created_at TIMESTAMPTZ DEFAULT now(),
    updated_at TIMESTAMPTZ DEFAULT now()
);

-- Add updated_at trigger for organizations
CREATE OR REPLACE FUNCTION trigger_set_timestamp()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER set_timestamp_organizations
BEFORE UPDATE ON public.organizations
FOR EACH ROW
EXECUTE FUNCTION trigger_set_timestamp();

-- Modify the existing users table to link to organizations
ALTER TABLE public.users 
ADD COLUMN IF NOT EXISTS org_id UUID REFERENCES public.organizations(id) ON DELETE SET NULL,
ADD COLUMN IF NOT EXISTS is_b2b_user BOOLEAN DEFAULT false;

-- Create an index on the slug for faster lookups
CREATE INDEX IF NOT EXISTS idx_organizations_slug ON public.organizations(slug);

-- RLS Policies for organizations
ALTER TABLE public.organizations ENABLE ROW LEVEL SECURITY;

-- Allow public read access to basic org details (for the branded login page)
CREATE POLICY "Allow public read access to org basic details" ON public.organizations
    FOR SELECT
    USING (true);

-- (Other RLS policies should be added based on strict admin roles if needed, 
-- but for now InnerHug's API service role bypasses RLS)
