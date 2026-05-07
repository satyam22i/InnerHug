//redisService
import { createClient } from 'redis';

const redisUrl = process.env.REDIS_URL || 'redis://localhost:6379';

export const redis = createClient({ url: redisUrl });

redis.on('error', (err) => console.error('Redis Client Error', err));

if (!redis.isOpen) {
  redis.connect().catch(err => console.error('Failed to connect to Redis', err));
}


export async function setSession(userId: string, token: string) {
  // Key = session:{token}, Value = userId
  await redis.set(`session:${token}`, userId, { EX: 7 * 24 * 3600 });
}

export async function getSession(token: string): Promise<string | null> {
  return await redis.get(`session:${token}`);
}

export async function deleteSession(token: string) {
  await redis.del(`session:${token}`);
}


export async function setOTP(email: string, hashedOtp: string) {
  await redis.set(`otp:${email}`, hashedOtp, { EX: 600 });
}

export async function getOTPStrict(email: string): Promise<string | null> {
  return await redis.get(`otp:${email}`);
}

export async function deleteOTP(email: string) {
  await redis.del(`otp:${email}`);
}

// Legacy verifyOTP (direct string compare — use only if otp is plaintext in Redis)
export async function verifyOTP(email: string, otp: string): Promise<boolean> {
  const stored = await redis.get(`otp:${email}`);
  return stored !== null && stored === otp;
}


const VIOLATION_THRESHOLD = 5;      // Violations before ban
const VIOLATION_WINDOW = 300;    // 5-min window to accumulate violations
const BAN_DURATION = 900;    // 15-min ban

export async function banIP(ip: string, durationSeconds = BAN_DURATION) {
  await redis.set(`ban:${ip}`, '1', { EX: durationSeconds });
}

export async function isIPBanned(ip: string): Promise<boolean> {
  const val = await redis.get(`ban:${ip}`);
  return val === '1';
}

export async function incrementViolations(ip: string): Promise<number> {
  const key = `violations:${ip}`;
  const count = await redis.incr(key);
  if (count === 1) {
    await redis.expire(key, VIOLATION_WINDOW);
  }
  if (count >= VIOLATION_THRESHOLD) {
    await banIP(ip);
    await redis.del(key); // reset counter after banning
  }
  return count;
}

// ==========================================
// RATE LIMITING (Redis-backed, serverless-safe)
// ==========================================
export async function rateLimitCheck(
  key: string,
  maxAttempts: number,
  windowSeconds: number
): Promise<boolean> {
  const finalKey = `ratelimit:${key}`;
  const current = await redis.incr(finalKey);
  if (current === 1) {
    await redis.expire(finalKey, windowSeconds);
  }
  return current <= maxAttempts;
}

// ==========================================
// DAILY RESET (Auto-expire at midnight IST)
// ==========================================
function getSecondsUntilMidnightIST(): number {
  const now = new Date();
  const options = {
    timeZone: 'Asia/Kolkata',
    year: 'numeric', month: 'numeric', day: 'numeric',
    hour: 'numeric', minute: 'numeric', second: 'numeric',
    hour12: false,
  } as const;
  const parts = new Intl.DateTimeFormat('en-US', options).formatToParts(now);
  const get = (t: string) => parseInt(parts.find(p => p.type === t)?.value || '0', 10);
  const [y, m, d, h, min, s] = [get('year'), get('month') - 1, get('day'), get('hour'), get('minute'), get('second')];
  const istNow = new Date(y, m, d, h, min, s);
  const istMidnight = new Date(y, m, d + 1, 0, 0, 0);
  const diff = Math.floor((istMidnight.getTime() - istNow.getTime()) / 1000);
  return diff > 0 ? diff : 86400;
}

export async function setDailyReset(userId: string, data: any) {
  await redis.set(`daily_usage:${userId}`, JSON.stringify(data), { EX: getSecondsUntilMidnightIST() });
}

export async function checkDailyReset(userId: string) {
  const data = await redis.get(`daily_usage:${userId}`);
  return data ? JSON.parse(data) : null;
}

// ==========================================
// MOOD CACHE (TTL: expires at midnight IST)
// ==========================================
export async function cacheMood(userId: string, moodData: any) {
  await redis.set(`mood_today:${userId}`, JSON.stringify(moodData), { EX: getSecondsUntilMidnightIST() });
}

export async function getCachedMood(userId: string) {
  const data = await redis.get(`mood_today:${userId}`);
  return data ? JSON.parse(data) : null;
}

// ==========================================
// ONLINE / OFFLINE STATUS (TTL: 5 min)
// ==========================================
export async function setOnline(userId: string) {
  await redis.set(`online:${userId}`, 'true', { EX: 300 });
}

export async function isOnline(userId: string): Promise<boolean> {
  return (await redis.get(`online:${userId}`)) === 'true';
}

// ==========================================
// ORG DELETED ALERT (One-time popup)
// ==========================================
export async function setOrgDeletedAlert(userId: string) {
  await redis.set(`org_deleted_alert:${userId}`, 'true'); // No expiration, must be manually dismissed
}

export async function hasOrgDeletedAlert(userId: string): Promise<boolean> {
  const val = await redis.get(`org_deleted_alert:${userId}`);
  return val === 'true';
}

export async function clearOrgDeletedAlert(userId: string) {
  await redis.del(`org_deleted_alert:${userId}`);
}
