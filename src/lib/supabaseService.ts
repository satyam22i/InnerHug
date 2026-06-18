import { createClient, SupabaseClient } from '@supabase/supabase-js';
import * as redisService from './redisService';
import { randomUUID } from 'crypto';

// Lazy singleton — evaluated at runtime (first request), NOT at build time.
// A module-level throw crashes the entire Vercel build when env vars are
// missing from the dashboard. The lazy approach enforces the same security
// requirement but only when the DB is actually accessed.
let _supabase: SupabaseClient | null = null;

function getSupabase(): SupabaseClient {
  if (_supabase) return _supabase;

  const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const supabaseKey = process.env.SUPABASE_SERVICE_ROLE_KEY;

  if (!supabaseUrl || !supabaseKey) {
    throw new Error(
      'CRITICAL: NEXT_PUBLIC_SUPABASE_URL and SUPABASE_SERVICE_ROLE_KEY must be set in ' +
      'Vercel environment variables. Never fall back to the publishable key — it bypasses RLS.'
    );
  }

  _supabase = createClient(supabaseUrl, supabaseKey);
  return _supabase;
}

// Named export kept for backward compatibility with any direct imports
export const supabase = new Proxy({} as SupabaseClient, {
  get(_target, prop) {
    return (getSupabase() as any)[prop];
  },
});



// Utility to convert from camelCase Mongoose inputs to snake_case Supabase fields
function transformToDB(updates: any) {
  const mapping: Record<string, string> = {
    avatarPublicId: 'avatar_public_id',
    isVerified: 'is_verified',
    otpExpiry: 'otp_expiry',
    dailyTimeUsedMinutes: 'daily_time_used_minutes',
    dailyFamilyTimeUsedMinutes: 'daily_family_time_used_minutes',
    dailyMessagesCount: 'daily_messages_count',
    lastChatDate: 'last_chat_date',
    ipHistory: 'ip_history',
    googleId: 'google_id',
    googleAccessToken: 'google_access_token',
    googleRefreshToken: 'google_refresh_token',
    freeTrialPlan: 'free_trial_plan',
    freeTrialStartedAt: 'free_trial_started_at',
    freeTrialEndsAt: 'free_trial_ends_at',
    freeTrialUsed: 'free_trial_used',
    // freeTrialDuration: 'free_trial_duration',  // Uncomment after running supabase_migration_v2.sql
    razorpaySubscriptionId: 'razorpay_subscription_id',
    subscriptionEndsAt: 'subscription_ends_at',
    maxChats: 'max_chats',
    isB2bUser: 'is_b2b_user',
    orgId: 'org_id',
  };

  const ignoredFields = ['otp', 'otpExpiry', '_id', 'mongoId', 'createdAt', 'updatedAt', 'save', '__v'];

  const VALID_COLUMNS = new Set([
    'id', 'name', 'email', 'age', 'gender', 'country', 'avatar_public_id',
    'password', 'is_verified', 'plan', 'daily_time_used_minutes',
    'daily_family_time_used_minutes', 'daily_messages_count', 'last_chat_date',
    'google_id', 'google_access_token', 'google_refresh_token',
    'avatar',
    'free_trial_plan', 'free_trial_started_at', 'free_trial_ends_at',
    'free_trial_used',
    // 'free_trial_duration',  // Uncomment after running supabase_migration_v2.sql
    'razorpay_subscription_id', 'subscription_ends_at',
    'max_chats', 'created_at', 'updated_at',
    'org_id', 'is_b2b_user',
    'consent_accepted_at', 'consent_ip', 'consent_version',
  ]);

  const dbUpdates: any = {};
  for (const [key, value] of Object.entries(updates)) {
    if (ignoredFields.includes(key)) continue;
    const dbKey = mapping[key] || key;
    if (VALID_COLUMNS.has(dbKey)) {
      dbUpdates[dbKey] = value;
    }
  }
  return dbUpdates;
}

// Utility to format Supabase user back to Mongoose object shape
function formatUser(row: any) {
  if (!row) return null;

  const userObj = {
    _id: row.id, // Replace Mongoose _id with UUID for new architecture
    name: row.name,
    email: row.email,
    age: row.age,
    gender: row.gender,
    country: row.country,
    avatarPublicId: row.avatar_public_id,
    password: row.password,
    isVerified: row.is_verified,
    otp: row.otp,
    otpExpiry: row.otp_expiry ? new Date(row.otp_expiry) : undefined,
    plan: row.plan,
    dailyTimeUsedMinutes: row.daily_time_used_minutes,
    dailyFamilyTimeUsedMinutes: row.daily_family_time_used_minutes,
    dailyMessagesCount: row.daily_messages_count,
    lastChatDate: row.last_chat_date ? new Date(row.last_chat_date) : undefined,
    ipHistory: row.ip_history,
    googleId: row.google_id,
    googleAccessToken: row.google_access_token,
    googleRefreshToken: row.google_refresh_token,
    avatar: row.avatar,
    subscriptionEndsAt: row.subscription_ends_at ? new Date(row.subscription_ends_at) : undefined,
    freeTrialPlan: row.free_trial_plan,
    freeTrialStartedAt: row.free_trial_started_at ? new Date(row.free_trial_started_at) : undefined,
    freeTrialEndsAt: row.free_trial_ends_at ? new Date(row.free_trial_ends_at) : undefined,
    freeTrialUsed: row.free_trial_used ?? false,
    freeTrialDuration: row.free_trial_duration,
    razorpaySubscriptionId: row.razorpay_subscription_id,
    isB2bUser: row.is_b2b_user,
    orgId: row.org_id,
    organization: row.organizations ? {
      name: row.organizations.name,
      logoUrl: row.organizations.logo_url
    } : undefined,
    createdAt: row.created_at ? new Date(row.created_at) : undefined,
    updatedAt: row.updated_at ? new Date(row.updated_at) : undefined,
    async save() {
      const updates = { ...this } as any;
      delete updates._id;
      delete updates.mongoId;
      delete updates.createdAt;
      delete updates.updatedAt;
      delete updates.save; // Remove the method

      // Intercept OTP offload to Redis
      if (typeof updates.otp !== 'undefined') {
        if (!updates.otp) {
          await redisService.deleteOTP(updates.email);
        } else {
          await redisService.setOTP(updates.email, updates.otp);
        }
      }

      await updateUser(this._id, updates);
      return this as any;
    }

  };

  return userObj;
}

export async function findUserByEmail(email: string) {
  const { data, error } = await supabase.from('users').select('*, organizations(id, name, logo_url)').eq('email', email).single();
  if (error && error.code !== 'PGRST116') { // PGRST116 means no rows found
    console.error('findUserByEmail error:', error);
  }

  if (data) {
    const redisOtp = await redisService.getOTPStrict(email);
    if (redisOtp) {
      data.otp = redisOtp;
      data.otp_expiry = new Date(Date.now() + 10 * 60 * 1000).toISOString(); // fallback compatibility limit
    }
  }

  return formatUser(data);
}

export async function findUserById(id: string) {
  // If `id` is still a MongoDB string (24 hex characters), search by mongo_id
  // Otherwise assume it's the new Supabase UUID
  let query = supabase.from('users').select('*, organizations(id, name, logo_url)').eq('id', id);

  const { data, error } = await query.single();

  if (error && error.code !== 'PGRST116') {
    console.error('findUserById error:', error);
  }
  return formatUser(data);
}

export async function findUserByGoogleId(googleId: string) {
  const { data, error } = await supabase.from('users').select('*, organizations(id, name, logo_url)').eq('google_id', googleId).single();
  if (error && error.code !== 'PGRST116') {
    console.error('findUserByGoogleId error:', error);
  }
  return formatUser(data);
}

export async function createUser(userData: any) {
  const dbData = transformToDB(userData);

  if (!dbData.id) {
    dbData.id = randomUUID();
  }

  // Intercept OTP offloading to Redis for new users
  if (userData.otp) {
    await redisService.setOTP(userData.email, userData.otp);
  }

  const { data, error } = await supabase
    .from('users')
    .insert([dbData])
    .select('*')
    .single();

  if (error) {
    console.error('createUser error:', error);
    throw error;
  }

  // Attach the OTP functionally to the initial returned object
  if (userData.otp && data) {
    data.otp = userData.otp;
    data.otp_expiry = new Date(Date.now() + 10 * 60 * 1000).toISOString();
  }

  return formatUser(data);
}

export async function updateUser(id: string, updates: any) {
  const dbUpdates = transformToDB(updates);
  const { data, error } = await supabase
    .from('users')
    .update(dbUpdates)
    .eq('id', id)
    .select('*')
    .single();

  if (error) {
    console.error('updateUser error:', error);
    throw error;
  }
  return formatUser(data);
}

export async function verifyOTP(email: string, otp: string) {
  const user = await findUserByEmail(email);
  if (!user) return false;

  if (user.otp === otp) {
    if (user.otpExpiry && new Date() < new Date(user.otpExpiry)) {
      return true; // Valid and not expired
    }
  }
  return false;
}

export async function findUsersWithExpiringTrials(startDate: Date, endDate: Date) {
  const { data, error } = await supabase
    .from('users')
    .select('email, free_trial_plan')
    .not('free_trial_plan', 'is', null)
    .gte('free_trial_ends_at', startDate.toISOString())
    .lt('free_trial_ends_at', endDate.toISOString());

  if (error) {
    console.error('findUsersWithExpiringTrials error:', error);
    return [];
  }

  // Map to emulate Mongoose structure expected by the cron job
  return data.map(row => ({
    email: row.email,
    freeTrialPlan: row.free_trial_plan
  }));
}
