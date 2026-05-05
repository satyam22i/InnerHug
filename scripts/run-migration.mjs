/**
 * One-time migration script — runs supabase_migration_v2.sql against the live Supabase DB.
 * Uses the Supabase service role key (admin) to call the pg_meta /query endpoint.
 *
 * Run: node scripts/run-migration.mjs
 */

import { readFileSync } from 'fs';
import { resolve, dirname } from 'path';
import { fileURLToPath } from 'url';

const __dirname = dirname(fileURLToPath(import.meta.url));

// ── Load .env.local manually (no dotenv dep needed in mjs) ──────────────────
const envPath = resolve(__dirname, '../.env.local');
const envVars = {};
try {
  const envContent = readFileSync(envPath, 'utf-8');
  for (const line of envContent.split('\n')) {
    const trimmed = line.trim();
    if (!trimmed || trimmed.startsWith('#')) continue;
    const eqIdx = trimmed.indexOf('=');
    if (eqIdx === -1) continue;
    const key = trimmed.slice(0, eqIdx).trim();
    const val = trimmed.slice(eqIdx + 1).trim();
    envVars[key] = val;
  }
} catch (e) {
  console.error('❌ Could not read .env.local:', e.message);
  process.exit(1);
}

const SUPABASE_URL = envVars['NEXT_PUBLIC_SUPABASE_URL'];
const SERVICE_ROLE_KEY = envVars['SUPABASE_SERVICE_ROLE_KEY'];

if (!SUPABASE_URL || !SERVICE_ROLE_KEY) {
  console.error('❌ NEXT_PUBLIC_SUPABASE_URL or SUPABASE_SERVICE_ROLE_KEY missing in .env.local');
  process.exit(1);
}

// Extract project ref from URL: https://<ref>.supabase.co
const projectRef = SUPABASE_URL.replace('https://', '').split('.')[0];
console.log(`📦 Supabase project: ${projectRef}`);

// ── SQL to run ────────────────────────────────────────────────────────────────
const SQL = `
ALTER TABLE users ADD COLUMN IF NOT EXISTS avatar TEXT;
ALTER TABLE users ADD COLUMN IF NOT EXISTS password TEXT;
ALTER TABLE users ADD COLUMN IF NOT EXISTS daily_family_time_used_minutes INTEGER DEFAULT 0;
ALTER TABLE users ADD COLUMN IF NOT EXISTS subscription_ends_at TIMESTAMP WITH TIME ZONE;
ALTER TABLE users ADD COLUMN IF NOT EXISTS free_trial_plan TEXT;
ALTER TABLE users ADD COLUMN IF NOT EXISTS free_trial_started_at TIMESTAMP WITH TIME ZONE;
ALTER TABLE users ADD COLUMN IF NOT EXISTS free_trial_ends_at TIMESTAMP WITH TIME ZONE;
ALTER TABLE users ADD COLUMN IF NOT EXISTS free_trial_duration TEXT DEFAULT 'monthly';
ALTER TABLE users ADD COLUMN IF NOT EXISTS free_trial_used BOOLEAN DEFAULT false;
ALTER TABLE users ADD COLUMN IF NOT EXISTS razorpay_subscription_id TEXT;
ALTER TABLE users ADD COLUMN IF NOT EXISTS max_chats INTEGER;
`;

// ── Try Supabase Management API (requires PAT, may fail) ─────────────────────
async function tryManagementAPI() {
  const url = `https://api.supabase.com/v1/projects/${projectRef}/database/query`;
  const res = await fetch(url, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${SERVICE_ROLE_KEY}`,
    },
    body: JSON.stringify({ query: SQL }),
  });
  return res;
}

// ── Try direct Postgres REST (pg-meta) bundled with Supabase ──────────────────
async function tryPgMeta() {
  // Supabase self-hosted exposes pg-meta at /pg; hosted at pg-meta endpoint
  const url = `${SUPABASE_URL}/rest/v1/rpc/exec_sql`;
  const res = await fetch(url, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'apikey': SERVICE_ROLE_KEY,
      'Authorization': `Bearer ${SERVICE_ROLE_KEY}`,
    },
    body: JSON.stringify({ sql: SQL }),
  });
  return res;
}

// ── Verify columns exist after migration ──────────────────────────────────────
async function verifyColumns() {
  const checkSQL = `
    SELECT column_name 
    FROM information_schema.columns 
    WHERE table_name = 'users' 
    AND column_name IN (
      'free_trial_plan','free_trial_started_at','free_trial_ends_at',
      'free_trial_used','free_trial_duration','razorpay_subscription_id',
      'subscription_ends_at','max_chats','avatar','password',
      'daily_family_time_used_minutes'
    )
    ORDER BY column_name;
  `;

  const url = `${SUPABASE_URL}/rest/v1/rpc/exec_sql`;
  const res = await fetch(url, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'apikey': SERVICE_ROLE_KEY,
      'Authorization': `Bearer ${SERVICE_ROLE_KEY}`,
    },
    body: JSON.stringify({ sql: checkSQL }),
  });

  if (res.ok) {
    const data = await res.json();
    return data;
  }
  return null;
}

// ── Main ──────────────────────────────────────────────────────────────────────
console.log('\n🔧 Running Supabase migration v2...\n');
console.log('SQL to execute:');
console.log(SQL);
console.log('\n─────────────────────────────────────────');

let migrated = false;

// Attempt 1: Management API
try {
  console.log('\n⏳ Attempt 1: Supabase Management API...');
  const res = await tryManagementAPI();
  const text = await res.text();
  if (res.ok) {
    console.log('✅ Management API succeeded!', text);
    migrated = true;
  } else {
    console.log(`⚠️  Management API failed (${res.status}): ${text}`);
  }
} catch (e) {
  console.log('⚠️  Management API error:', e.message);
}

// Attempt 2: exec_sql RPC
if (!migrated) {
  try {
    console.log('\n⏳ Attempt 2: exec_sql RPC...');
    const res = await tryPgMeta();
    const text = await res.text();
    if (res.ok) {
      console.log('✅ exec_sql RPC succeeded!', text);
      migrated = true;
    } else {
      console.log(`⚠️  exec_sql RPC failed (${res.status}): ${text}`);
    }
  } catch (e) {
    console.log('⚠️  exec_sql RPC error:', e.message);
  }
}

if (!migrated) {
  console.log('\n❌ Automatic migration failed. Both endpoints unavailable.');
  console.log('\n📋 MANUAL STEPS (takes 2 minutes):');
  console.log('1. Go to: https://supabase.com/dashboard/project/' + projectRef + '/sql/new');
  console.log('2. Paste and run this SQL:\n');
  console.log(SQL);
  console.log('\n3. Then go to: https://supabase.com/dashboard/project/' + projectRef + '/settings/api');
  console.log('   Click "Reload schema" button');
  process.exit(1);
} else {
  console.log('\n✅ Migration complete! All columns added to users table.');
  console.log('\n📋 IMPORTANT: Reload Supabase schema cache:');
  console.log('   Go to: https://supabase.com/dashboard/project/' + projectRef + '/settings/api');
  console.log('   Click "Reload schema" button\n');
}
