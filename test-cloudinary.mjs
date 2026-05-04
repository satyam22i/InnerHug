import { v2 as cloudinary } from 'cloudinary';
import { readFileSync } from 'fs';
import { resolve } from 'path';

// Manually parse .env.local
const envPath = resolve(process.cwd(), '.env.local');
const lines = readFileSync(envPath, 'utf-8').split('\n');
const env = {};
for (const line of lines) {
  const trimmed = line.trim();
  if (!trimmed || trimmed.startsWith('#')) continue;
  const idx = trimmed.indexOf('=');
  if (idx === -1) continue;
  const key = trimmed.slice(0, idx).trim();
  const val = trimmed.slice(idx + 1).trim();
  env[key] = val;
}

const cloud_name = env['CLOUDINARY_CLOUD_NAME'];
const api_key    = env['CLOUDINARY_API_KEY'];
const api_secret = env['CLOUDINARY_API_SECRET'];

console.log('=== Cloudinary Credential Test ===');
console.log('cloud_name :', cloud_name);
console.log('api_key    :', api_key);
console.log('api_secret :', api_secret ? api_secret.slice(0, 4) + '****' : 'MISSING');
console.log('');

if (!cloud_name || !api_key || !api_secret) {
  console.error('❌ One or more credentials are MISSING. Fix .env.local and retry.');
  process.exit(1);
}

cloudinary.config({ cloud_name, api_key, api_secret, secure: true });

// Try a simple ping — list resources (0 items is fine, auth error = bad creds)
try {
  const result = await cloudinary.api.ping();
  console.log('✅ Cloudinary ping SUCCESS:', result);
} catch (err) {
  console.error('❌ Cloudinary ping FAILED:');
  console.error('   message  :', err.message);
  console.error('   http_code:', err.http_code);
  console.error('');
  console.error('Raw error:', JSON.stringify(err, null, 2));
}
