-- Supabase PostgreSQL Schema Migration
-- Run this in the Supabase SQL Editor

-- Enable UUID extension if not already enabled
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- ==========================================
-- TABLE: users
-- ==========================================
CREATE TABLE users (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    mongo_id TEXT UNIQUE NOT NULL, -- Kept for rollback safety and migration linking
    name TEXT,
    email TEXT UNIQUE NOT NULL,
    age INTEGER,
    gender TEXT,
    country TEXT,
    avatar_public_id TEXT,
    password_hash TEXT,
    is_verified BOOLEAN DEFAULT false,
    otp TEXT,
    otp_expiry TIMESTAMP WITH TIME ZONE,
    plan TEXT DEFAULT 'FREE',
    daily_time_used_minutes INTEGER DEFAULT 0,
    daily_messages_count INTEGER DEFAULT 0,
    last_chat_date TIMESTAMP WITH TIME ZONE,
    ip_history JSONB DEFAULT '[]'::jsonb,
    google_id TEXT UNIQUE,
    google_access_token TEXT,
    google_refresh_token TEXT,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Indexes for users
CREATE INDEX idx_users_email ON users(email);
CREATE INDEX idx_users_mongo_id ON users(mongo_id);
CREATE INDEX idx_users_google_id ON users(google_id);

-- ==========================================
-- TABLE: mood_entries
-- ==========================================
CREATE TABLE mood_entries (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    mongo_id TEXT UNIQUE NOT NULL, -- Kept for rollback safety
    user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    mood_level INTEGER CHECK (mood_level >= 1 AND mood_level <= 10),
    notes TEXT,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Indexes for mood_entries
CREATE INDEX idx_mood_entries_user_id ON mood_entries(user_id);
CREATE INDEX idx_mood_entries_mongo_id ON mood_entries(mongo_id);
CREATE INDEX idx_mood_entries_created_at ON mood_entries(created_at DESC);

-- Trigger to automatically update updated_at
CREATE OR REPLACE FUNCTION update_modified_column()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = NOW();
    RETURN NEW;
END;
$$ language 'plpgsql';

CREATE TRIGGER update_users_modtime
    BEFORE UPDATE ON users
    FOR EACH ROW
    EXECUTE FUNCTION update_modified_column();

CREATE TRIGGER update_mood_entries_modtime
    BEFORE UPDATE ON mood_entries
    FOR EACH ROW
    EXECUTE FUNCTION update_modified_column();
