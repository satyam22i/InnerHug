/**
 * appToken.ts — Client-side app token generator
 *
 * Generates the X-Mobile-Key header value for React Native / mobile clients.
 * This is a STATIC key (set in APP_MOBILE_KEY env var) that is bundled
 * into the mobile app. The proxy validates it on every API request.
 *
 * Usage in React Native (fetch wrapper):
 *   import { getMobileKey } from './appToken';
 *   fetch('/api/user/profile', {
 *     headers: { 'X-Mobile-Key': getMobileKey() }
 *   });
 *
 * NOTE: For the Next.js web app, origin validation is done via the
 * Origin header automatically — no token needed.
 */

/**
 * Returns the mobile API key to attach to every outgoing request.
 * In React Native, read this from a secure environment config.
 *
 * IMPORTANT: Never log or expose this value.
 */
export function getMobileKey(): string {
  // In React Native, read from @env or react-native-config
  // This file is the server-side reference; mobile bundles the key at build time
  const key = process.env.APP_MOBILE_KEY || '';
  if (!key) {
    console.warn('[AppToken] APP_MOBILE_KEY is not set. Mobile API calls will be rejected by the server.');
  }
  return key;
}
