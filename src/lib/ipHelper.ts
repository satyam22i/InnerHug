/**
 * getClientIp(req)
 * Reliably extracts the real client IP from a Next.js Request.
 * Checks proxy headers first (Vercel / Nginx / Cloudflare), then falls back to 'unknown'.
 */
export function getClientIp(req: Request): string {
  const headers = req.headers;

  // Vercel / Cloudflare / most reverse-proxies set one of these
  return (
    headers.get('x-real-ip') ||
    headers.get('x-forwarded-for')?.split(',')[0].trim() ||
    headers.get('cf-connecting-ip') ||        // Cloudflare
    headers.get('true-client-ip') ||          // Akamai / Cloudflare Enterprise
    'unknown'
  );
}

/**
 * pushIp(user, ip, action)
 * Appends a new IP entry to user.ipHistory.
 * Keeps the array capped at 50 entries (oldest removed first).
 */
export function pushIp(
  user: { ipHistory: { ip: string; action: string; at: Date }[] },
  ip: string,
  action: 'login' | 'signup' | 'post'
): void {
  // Defensive init: existing users in DB won't have ipHistory until they next save
  if (!user.ipHistory) user.ipHistory = [];
  user.ipHistory.push({ ip, action, at: new Date() });
  // Keep only the latest 50 entries per user
  if (user.ipHistory.length > 50) {
    user.ipHistory.splice(0, user.ipHistory.length - 50);
  }
}
