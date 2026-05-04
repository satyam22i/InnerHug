import mongoose from 'mongoose';
import { createClient } from '@supabase/supabase-js';
import dotenv from 'dotenv';
import * as path from 'path';

// Setup environment
dotenv.config({ path: path.resolve(process.cwd(), '.env.local') });

const MONGODB_URI = process.env.MONGODB_URI;
const SUPABASE_URL = process.env.NEXT_PUBLIC_SUPABASE_URL;
// A service role key is highly recommended here to bypass RLS during migration!
// If you only have NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY, it might fail if RLS is enabled without an override.
const SUPABASE_KEY = process.env.SUPABASE_SERVICE_ROLE_KEY || process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY;

if (!MONGODB_URI || !SUPABASE_URL || !SUPABASE_KEY) {
  console.error("Missing environment variables (MONGODB_URI, NEXT_PUBLIC_SUPABASE_URL, NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY).");
  process.exit(1);
}

const supabase = createClient(SUPABASE_URL, SUPABASE_KEY);

// Define minimal generic schemas to cleanly read the data without importing Next.js backend dependencies
const userSchema = new mongoose.Schema({}, { strict: false });
const User = mongoose.models.User || mongoose.model('User', userSchema);

const moodEntrySchema = new mongoose.Schema({}, { strict: false });
const MoodEntry = mongoose.models.MoodEntry || mongoose.model('MoodEntry', moodEntrySchema);

async function migrate() {
  try {
    console.log("Connecting to MongoDB...");
    await mongoose.connect(MONGODB_URI as string);
    console.log("✅ Connected to MongoDB.");

    // ==========================================
    // 1. MIGRATE USERS
    // ==========================================
    console.log("\nStarting Users Migration...");
    const users = await User.find({}).lean();
    console.log(`Found ${users.length} users to migrate.`);

    for (const u of users as any[]) {
      try {
        const payload = {
          mongo_id: u._id.toString(),
          name: u.name,
          email: u.email,
          age: u.age || null,
          gender: u.gender || null,
          country: u.country || null,
          avatar_public_id: u.avatarPublicId || null,
          password_hash: u.password || null,
          is_verified: u.isVerified || false,
          otp: u.otp || null,
          otp_expiry: u.otpExpiry ? new Date(u.otpExpiry).toISOString() : null,
          plan: u.plan || 'FREE',
          daily_time_used_minutes: u.dailyTimeUsedMinutes || 0,
          daily_messages_count: u.dailyMessagesCount || 0,
          last_chat_date: u.lastChatDate ? new Date(u.lastChatDate).toISOString() : null,
          ip_history: u.ipHistory || [],
          google_id: u.googleId || null,
          google_access_token: u.googleAccessToken || null,
          google_refresh_token: u.googleRefreshToken || null,
          created_at: u.createdAt ? new Date(u.createdAt).toISOString() : new Date().toISOString(),
          updated_at: u.updatedAt ? new Date(u.updatedAt).toISOString() : new Date().toISOString()
        };

        const { error } = await supabase
          .from('users')
          .upsert(payload, { onConflict: 'mongo_id' });

        if (error) {
          console.error(`❌ Error migrating user ${u.email}:`, error.message);
        } else {
          console.log(`✅ Migrated user: ${u.email}`);
        }
      } catch (err: any) {
        console.error(`🚨 Exception migrating user ${u.email}:`, err.message);
      }
    }
    console.log("Users Migration Completed.");

    // ==========================================
    // 2. MIGRATE MOOD ENTRIES
    // ==========================================
    console.log("\nStarting MoodEntries Migration...");
    const moods = await MoodEntry.find({}).lean();
    console.log(`Found ${moods.length} mood entries to migrate.`);

    for (const m of moods as any[]) {
      try {
        // Find the corresponding Supabase user ID via mongo_id reference
        const { data: userData, error: userErr } = await supabase
          .from('users')
          .select('id')
          .eq('mongo_id', m.userId.toString())
          .single();

        if (userErr || !userData) {
          console.warn(`⚠️ Skipped mood entry ${m._id} - Target User ${m.userId} not found in Supabase`);
          continue;
        }

        const payload = {
          mongo_id: m._id.toString(),
          user_id: userData.id, // Supabase native UUID
          mood_level: m.moodLevel,
          notes: m.notes || null,
          created_at: m.createdAt ? new Date(m.createdAt).toISOString() : new Date().toISOString(),
          updated_at: m.updatedAt ? new Date(m.updatedAt).toISOString() : new Date().toISOString()
        };

        const { error } = await supabase
          .from('mood_entries')
          .upsert(payload, { onConflict: 'mongo_id' });

        if (error) {
          console.error(`❌ Error migrating mood entry ${m._id}:`, error.message);
        } else {
          console.log(`✅ Migrated mood entry: ${m._id}`);
        }
      } catch (err: any) {
        console.error(`🚨 Exception migrating mood entry ${m._id}:`, err.message);
      }
    }
    console.log("MoodEntries Migration Completed.");

  } catch (error) {
    console.error("Migration failed:", error);
  } finally {
    await mongoose.disconnect();
    console.log("\nDisconnected from MongoDB. Migration script finished.");
  }
}

migrate();
