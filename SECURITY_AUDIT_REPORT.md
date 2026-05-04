# 🔐 Security & Bug Audit Report - InnerHug Application

**Date:** April 30, 2026  
**Severity Assessment:** Multiple CRITICAL, HIGH, and MEDIUM issues identified

---

## 📋 Executive Summary

Your application has **22 significant security vulnerabilities and bugs** ranging from critical to minor. These span authentication, CORS policy, data protection, input validation, and configuration issues. This report categorizes each issue by severity with remediation steps.

---

## 🔴 CRITICAL ISSUES (Fix Immediately)

### 1. **CORS Vulnerability: Wildcard Origin + Credentials**
**File:** [next.config.ts](next.config.ts#L10)  
**Severity:** CRITICAL  

```typescript
{ key: "Access-Control-Allow-Origin", value: "*" }, 
{ key: "Access-Control-Allow-Credentials", value: "true" },
```

**Problem:**  
- Setting `Access-Control-Allow-Credentials: true` with `Access-Control-Allow-Origin: *` violates CORS spec
- Allows **any website** to make authenticated requests on behalf of your users
- Malicious sites can steal cookies and make API calls as the user

**Impact:** Complete account takeover vulnerability

**Fix:**
```typescript
async headers() {
  const origin = request.headers.get('origin');
  const allowedOrigins = ['https://innerhug.in', 'https://www.innerhug.in'];
  
  return [
    {
      source: "/api/:path*",
      headers: [
        { key: "Access-Control-Allow-Origin", value: allowedOrigins.includes(origin) ? origin : '' },
        { key: "Access-Control-Allow-Credentials", value: "true" },
        { key: "Access-Control-Allow-Methods", value: "GET,OPTIONS,PATCH,DELETE,POST,PUT" },
        { key: "Access-Control-Allow-Headers", value: "Content-Type, Authorization" },
      ]
    }
  ]
}
```

---

### 2. **Plaintext OAuth Token Storage**
**File:** [src/lib/supabaseService.ts](src/lib/supabaseService.ts#L26-L28)  
**Severity:** CRITICAL  

**Problem:**
```typescript
googleAccessToken: 'google_access_token',        // Plaintext!
googleRefreshToken: 'google_refresh_token',      // Plaintext!
```

- Google OAuth tokens stored **unencrypted** in database
- If database is compromised, attacker can impersonate users
- Can access user's Google account, Drive, Photos, etc.

**Impact:** Complete Google account compromise

**Fix:**
```typescript
// Encrypt before storing
const encryptedAccessToken = encrypt(googleAccessToken, userId);
const encryptedRefreshToken = encrypt(googleRefreshToken, userId);
// Then store encryptedAccessToken and encryptedRefreshToken

// Decrypt when needed
const accessToken = decrypt(user.googleAccessToken, userId);
```

---

### 3. **OTP Stored in Plaintext (Partially)**
**File:** [src/lib/redisService.ts](src/lib/redisService.ts#L27)  
**Severity:** CRITICAL  

**Problem:**
```typescript
export async function verifyOTP(email: string, otp: string): Promise<boolean> {
  const stored = await redis.get(`otp:${email}`);
  return stored !== null && stored === otp;  // Direct string comparison!
}
```

- While OTP is hashed in newer code (`forgot-password`), the legacy `verifyOTP` function does plaintext comparison
- If Redis is compromised or logs are exposed, OTPs are visible
- Code uses bcrypt.compare correctly in some places but not in `verifyOTP`

**Impact:** Account takeover via OTP bypass

**Fix:**
```typescript
export async function verifyOTP(email: string, otp: string): Promise<boolean> {
  const storedHash = await redis.get(`otp:${email}`);
  if (!storedHash) return false;
  return await bcrypt.compare(otp, storedHash);
}
```

---

### 4. **TypeScript Errors Silently Ignored**
**File:** [next.config.ts](next.config.ts#L3-L5)  
**Severity:** CRITICAL  

```typescript
typescript: {
  ignoreBuildErrors: true,  // 💥 Ignores ALL TypeScript errors!
},
```

**Problem:**
- Build succeeds even with type errors, security issues, or logic bugs
- Errors logged in `tsc-errors*.txt` files are ignored
- Potential unsafe type assertions could hide vulnerabilities

**Fix:**
```typescript
typescript: {
  // Remove this - enforce strict type checking
  // ignoreBuildErrors should NEVER be used in production
},
```

---

### 5. **Development Server Exposed to All Interfaces**
**File:** [package.json](package.json#L6)  
**Severity:** CRITICAL  

```json
"dev": "next dev -H 0.0.0.0",
```

**Problem:**
- `-H 0.0.0.0` exposes development server to **all network interfaces**
- Accessible from any machine on the network (or internet if port-forwarded)
- Development environment often has weaker security than production

**Fix:**
```json
"dev": "next dev -H localhost",
```

---

### 6. **JWT_SECRET Fallback to Empty String**
**File:** [src/lib/authMiddleware.ts](src/lib/authMiddleware.ts#L11)  
**Severity:** CRITICAL  

```typescript
const JWT_SECRET = new TextEncoder().encode(process.env.JWT_SECRET || '');
// Falls back to empty string if not set!
```

**Problem:**
- If `JWT_SECRET` env var is missing, falls back to **empty string**
- Attacker can forge JWTs with empty secret
- Complete authentication bypass

**Impact:** Any attacker can create valid JWTs and impersonate any user

**Fix:**
```typescript
const JWT_SECRET = process.env.JWT_SECRET;
if (!JWT_SECRET) {
  throw new Error('CRITICAL: JWT_SECRET must be set. Application cannot start.');
}
const JWT_SECRET_ENCODED = new TextEncoder().encode(JWT_SECRET);
```

---

## 🟠 HIGH SEVERITY ISSUES

### 7. **cookies() API Misuse in Route Handlers**
**File:** [src/app/api/auth/verify-signup/route.ts](src/app/api/auth/verify-signup/route.ts#L74)  
**Severity:** HIGH (partially fixed but still has issues)  

```typescript
const cookieStore = await cookies();
cookieStore.set('authToken', token, {...});  // ❌ WRONG
```

**Problem:**
- In route handlers, `cookies()` is read-only
- `.set()` silently fails - user is never logged in
- Must use `NextResponse.cookies.set()` instead

**Status:** [/api/auth/login/route.ts](src/app/api/auth/login/route.ts#L122) is fixed correctly, but verify-signup still uses wrong method

**Fix:**
```typescript
// ✅ Correct
const response = NextResponse.json({...});
response.cookies.set('authToken', token, {...});
return response;
```

---

### 8. **dangerouslySetInnerHTML Used for Blog Content**
**File:** [src/app/blog/[slug]/page.tsx](src/app/blog/[slug]/page.tsx#L215)  
**Severity:** HIGH  

```typescript
<div dangerouslySetInnerHTML={{ __html: post.content }} />
```

**Problem:**
- Blog content stored in MongoDB without XSS sanitization
- Admin can inject malicious JavaScript
- If database is compromised, XSS affects all blog readers

**Impact:** Stored XSS vulnerability

**Fix:**
```typescript
import DOMPurify from 'isomorphic-dompurify';

const sanitizedContent = DOMPurify.sanitize(post.content);
<div dangerouslySetInnerHTML={{ __html: sanitizedContent }} />
```

---

### 9. **Admin Panel Uses Password Hash in Environment Variable**
**File:** [src/app/api/admin/auth/route.ts](src/app/api/admin/auth/route.ts#L9)  
**Severity:** HIGH  

```typescript
const ADMIN_PASSWORD = process.env.ADMIN_PASSWORD || '';
const COOKIE_SECRET = process.env.JWT_SECRET || '';

function makeToken(password: string): string {
  const hmac = createHmac('sha256', COOKIE_SECRET);
  hmac.update(password);
  return hmac.digest('hex');
}
```

**Problem:**
- Plain password stored in environment variable
- Environment variables are often logged, backed up, exposed
- No password hashing - same password = same token
- Weak cookie validation

**Fix:**
```typescript
import bcrypt from 'bcrypt';

// At startup, hash once
const ADMIN_PASSWORD_HASH = process.env.ADMIN_PASSWORD_HASH;

async function adminLoginHandler(req: Request) {
  const { password } = await req.json();
  const isValid = await bcrypt.compare(password, ADMIN_PASSWORD_HASH);
  
  if (!isValid) {
    return NextResponse.json({ error: 'Invalid password' }, { status: 401 });
  }
  
  // Use cryptographic token, not password hash
  const token = crypto.randomBytes(32).toString('hex');
  // Store in Redis with expiration
  await redis.set(`admin:${token}`, '1', { EX: 8 * 60 * 60 });
}
```

---

### 10. **Sensitive Data in Error Messages**
**File:** [src/lib/encryption.ts](src/lib/encryption.ts#L87)  
**Severity:** HIGH  

```typescript
throw new Error('Invalid encrypted format');
// But earlier errors might include encryption keys
```

Also throughout API routes:
```typescript
console.error('Login Error:', error);  // Full error stack logged
return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 });
```

**Problem:**
- Stack traces logged to console/logs could expose system details
- Database connection strings might be revealed
- File paths expose directory structure

**Fix:**
```typescript
try {
  // ...
} catch (error) {
  console.error('[Auth] Login failed - sanitized error logged');
  return NextResponse.json({ error: 'Authentication failed' }, { status: 401 });
}
```

---

### 11. **Development Mode Bypasses Redis Session Validation**
**File:** [src/lib/authMiddleware.ts](src/lib/authMiddleware.ts#L46-L50)  
**Severity:** HIGH  

```typescript
if (process.env.NODE_ENV !== 'production' && !sessionUserId) {
  console.warn('[Auth] Redis session missing in development; accepting valid JWT payload userId');
  return payload.userId as string;  // ✅ Accept token without Redis check
}
```

**Problem:**
- In development, any valid JWT works even if session expired
- Makes local testing easy but creates prod/dev mismatch
- If dev env config is accidentally used in production, bypasses all session validation

**Fix:**
```typescript
// In dev, still require Redis session OR provide clear warning
if (process.env.NODE_ENV !== 'production' && !sessionUserId) {
  console.warn('[Auth] Session missing - you must have Redis running or seed test data');
  // Still return null to fail auth - don't bypass
  return null;
}
```

---

## 🟡 MEDIUM SEVERITY ISSUES

### 12. **XSS via document.execCommand in Admin Blog Editor**
**File:** [src/app/admin/blog/new/page.tsx](src/app/admin/blog/new/page.tsx#L128-L140)  
**Severity:** MEDIUM  

```typescript
exec('insertHTML', `<img src="${imgUrl.trim()}" alt="${alt}" style="max-width:100%;..." />`);
exec('insertHTML', `<a href="${linkUrl.trim()}" target="_blank" ...>${text}</a>`);
```

**Problem:**
- User input (`imgUrl`, `linkUrl`, `text`, `alt`) not escaped
- Attacker can inject JavaScript via URL: `javascript:alert('xss')`
- HTML injection possible via alt text

**Fix:**
```typescript
const sanitizeUrl = (url: string) => {
  const trimmed = url.trim();
  if (trimmed.startsWith('javascript:') || trimmed.startsWith('data:')) {
    return '';
  }
  return trimmed;
};

exec('insertHTML', `<img src="${sanitizeUrl(imgUrl)}" alt="${escapeHtml(alt)}" ... />`);
```

---

### 13. **Incomplete Input Validation on Blog Creation**
**File:** [src/app/api/blogs/route.ts](src/app/api/blogs/route.ts#L60-L80)  
**Severity:** MEDIUM  

**Problem:**
- Blog content can be arbitrary HTML (no sanitization)
- No content length limits (could store massive payloads)
- No validation of image URLs

**Fix:**
```typescript
import DOMPurify from 'isomorphic-dompurify';

const { title, excerpt, content, coverImage, category, tags, published } = body;

if (content.length > 50000) {
  return NextResponse.json({ error: 'Content too long' }, { status: 400 });
}

// Sanitize to remove scripts
const cleanContent = DOMPurify.sanitize(content, { 
  ALLOWED_TAGS: ['b', 'i', 'em', 'strong', 'a', 'p', 'h2', 'h3', 'pre', 'code', 'img', 'br'],
});
```

---

### 14. **No CSRF Protection**
**Severity:** MEDIUM  

**Problem:**
- No CSRF tokens in forms
- Cross-site requests can modify user data

**Fix:**
```typescript
// Use next-csrf or similar
import { getCsrfToken } from 'next-csrf';

export async function GET(req: Request) {
  const csrfToken = await getCsrfToken(req);
  return NextResponse.json({ csrfToken });
}
```

---

### 15. **Post Content XSS Vulnerability**
**File:** [src/app/api/posts/route.ts](src/app/api/posts/route.ts#L56-L62)  
**Severity:** MEDIUM  

```typescript
// Users can store arbitrary content
let displayContent = decrypt(p.encryptedContent);
// Then displayed with dangerouslySetInnerHTML in components
```

**Problem:**
- User-generated content not sanitized before display
- Even encrypted, once decrypted, could contain XSS

**Fix:**
- Sanitize at display time
- Or validate/sanitize at storage time

---

### 16. **Insufficient Rate Limiting on Login**
**File:** [src/app/api/auth/login/route.ts](src/app/api/auth/login/route.ts#L140)  
**Severity:** MEDIUM  

```typescript
export const POST = withRateLimit(loginHandler, { max: 5, windowSeconds: 60 });
```

**Problem:**
- 5 attempts per minute allows brute force attacks
- For 6-digit OTP: 60 seconds × 5 = 300,000 combinations if attacker has multiple IPs

**Fix:**
```typescript
{ max: 3, windowSeconds: 60 }  // 3 attempts max
// Plus progressive lockout at 5 violations (already implemented, good)
```

---

### 17. **Development Mode Feature in Auth**
**File:** [src/lib/authMiddleware.ts](src/lib/authMiddleware.ts#L40-L49)  
**Severity:** MEDIUM  

**Problem:**
- Code specifically allows bypassing Redis checks in development
- If accidentally deployed to production (env check fails), security bypassed
- Makes testing inconsistent with production

**Fix:**
- Either require Redis in all environments
- Or use different test data strategy

---

### 18. **No Security Headers**
**Severity:** MEDIUM  

Missing critical security headers:
- `X-Content-Type-Options: nosniff`
- `X-Frame-Options: DENY`
- `X-XSS-Protection: 1; mode=block`
- `Strict-Transport-Security`
- `Content-Security-Policy`

**Fix:**
```typescript
async headers() {
  return [
    {
      source: '/:path*',
      headers: [
        { key: 'X-Content-Type-Options', value: 'nosniff' },
        { key: 'X-Frame-Options', value: 'DENY' },
        { key: 'X-XSS-Protection', value: '1; mode=block' },
        { key: 'Strict-Transport-Security', value: 'max-age=31536000; includeSubDomains' },
      ],
    },
  ];
}
```

---

## 🟢 LOW SEVERITY ISSUES

### 19. **Missing `.env.example` File**
**Severity:** LOW  

**Problem:**
- No documentation of required environment variables
- Developers might miss setting critical vars like `JWT_SECRET`

**Fix:**
Create `.env.example`:
```
MONGODB_URI=
JWT_SECRET=
MESSAGE_ENCRYPTION_KEY=
REDIS_URL=
GOOGLE_PROJECT_ID=
GOOGLE_LOCATION=
GOOGLE_SERVICE_ACCOUNT_JSON=
SUPABASE_SERVICE_ROLE_KEY=
NEXT_PUBLIC_SUPABASE_URL=
RAZORPAY_KEY_ID=
RAZORPAY_KEY_SECRET=
RAZORPAY_WEBHOOK_SECRET=
EMAIL_USER=
EMAIL_PASS=
CLOUDINARY_CLOUD_NAME=
CLOUDINARY_API_KEY=
CLOUDINARY_API_SECRET=
ADMIN_PASSWORD=
APP_MOBILE_KEY=
NEXT_PUBLIC_SITE_URL=
```

---

### 20. **Verbose Error Logging**
**Severity:** LOW  

```typescript
console.error('Login Error:', error);
console.log('[AI Moderator] Starting crisis scan for text:', text.substring(0, 50) + '...');
```

**Problem:**
- Too much logging in production
- Could expose sensitive information

**Fix:**
```typescript
if (process.env.NODE_ENV === 'development') {
  console.error('Debug error:', error);
}
```

---

### 21. **No API Documentation / OpenAPI Spec**
**Severity:** LOW  

**Problem:**
- Hard to understand API surface
- No rate limit documentation
- No authentication requirements documented

**Fix:**
- Generate OpenAPI spec with Swagger
- Document rate limits and auth requirements

---

### 22. **Inconsistent Encryption Key Derivation**
**File:** [src/lib/encryption.ts](src/lib/encryption.ts#L8-L22)  
**Severity:** LOW  

```typescript
if (masterKey.length === 64) {
  return Buffer.from(masterKey, 'hex');
}
return crypto.createHash('sha256').update(masterKey).digest();
```

**Problem:**
- Master key could be raw string or hex-encoded - confusing
- If master key is not exactly 64 chars, behavior changes

**Fix:**
- Enforce consistent key format (always hex-encoded)
- Document clearly

---

## 📊 Vulnerability Summary Table

| ID | Issue | Severity | Type | Fix Time |
|----|-------|----------|------|----------|
| 1 | CORS Wildcard + Credentials | CRITICAL | Auth | 30 min |
| 2 | OAuth Tokens Plaintext | CRITICAL | Data | 2 hours |
| 3 | OTP Plaintext | CRITICAL | Auth | 1 hour |
| 4 | TypeScript Errors Ignored | CRITICAL | Config | 15 min |
| 5 | Dev Server 0.0.0.0 | CRITICAL | Config | 5 min |
| 6 | JWT_SECRET Empty Fallback | CRITICAL | Auth | 15 min |
| 7 | cookies() API Misuse | HIGH | Bug | 30 min |
| 8 | dangerouslySetInnerHTML Blog | HIGH | XSS | 1 hour |
| 9 | Admin Password in Env | HIGH | Auth | 2 hours |
| 10 | Sensitive Error Messages | HIGH | Logging | 1 hour |
| 11 | Dev Bypass Redis Check | HIGH | Auth | 30 min |
| 12 | XSS in Blog Editor | MEDIUM | XSS | 1 hour |
| 13 | Blog Input Validation | MEDIUM | Input | 1 hour |
| 14 | No CSRF Protection | MEDIUM | Security | 2 hours |
| 15 | Post Content XSS | MEDIUM | XSS | 1 hour |
| 16 | Weak Rate Limiting | MEDIUM | Auth | 30 min |
| 17 | Dev Mode in Prod | MEDIUM | Auth | 30 min |
| 18 | Missing Security Headers | MEDIUM | Security | 1 hour |
| 19 | No .env.example | LOW | Doc | 15 min |
| 20 | Verbose Logging | LOW | Logging | 1 hour |
| 21 | No API Docs | LOW | Doc | 3 hours |
| 22 | Key Derivation | LOW | Crypto | 30 min |

---

## 🎯 Immediate Action Items (Next 24 Hours)

1. **Fix CORS** - Apply proper origin validation
2. **Encrypt OAuth Tokens** - Add encryption for Google credentials
3. **Fix JWT_SECRET** - Remove empty fallback, hard-fail on missing
4. **Remove TypeScript Ignore** - Enable error checking
5. **Fix Dev Server** - Change from `0.0.0.0` to `localhost`
6. **Hash Admin Password** - Use bcrypt, not plain password
7. **Sanitize Blog Content** - Use DOMPurify for all user HTML

---

## 📚 Resources & Tools

- **OWASP Top 10:** https://owasp.org/www-project-top-ten/
- **Next.js Security:** https://nextjs.org/docs/basic-features/security
- **DOMPurify:** https://github.com/cure53/DOMPurify
- **next-csrf:** https://github.com/j0lv3r4/next-csrf

---

## ✅ Next Steps

1. Create a kanban board with all 22 issues
2. Schedule fixes by severity (CRITICAL this week)
3. Set up automated security scanning (SAST/DAST)
4. Implement security testing in CI/CD
5. Conduct security code review for each fix
6. Plan penetration test after fixes

---

**Report Generated:** 2026-04-30  
**Auditor:** GitHub Copilot  
**Status:** Review & remediation required
