import crypto from 'crypto';

const ALGORITHM = 'aes-256-gcm'; // ✅ GCM: authenticated encryption (tamper-proof)
const IV_LENGTH = 12;            // GCM standard IV length
const AUTH_TAG_LENGTH = 16;      // GCM authentication tag length

// ─────────────────────────────────────────────
// Per-user key derived from master key + userId
// If no userId passed, falls back to master key
// ─────────────────────────────────────────────
function getKey(userId?: string): Buffer {
    const masterKey = process.env.MESSAGE_ENCRYPTION_KEY;

    if (!masterKey) {
        throw new Error('MESSAGE_ENCRYPTION_KEY is required in environment variables');
    }

    // Derive a unique key per user using HMAC
    // This way: one user's key leaking doesn't expose others
    if (userId) {
        return crypto
            .createHmac('sha256', masterKey)
            .update(userId)
            .digest(); // Always 32 bytes
    }

    // No userId: use master key directly (for non-user-specific data)
    if (masterKey.length === 64) {
        return Buffer.from(masterKey, 'hex');
    }

    return crypto.createHash('sha256').update(masterKey).digest();
}

// ─────────────────────────────────────────────
// encrypt(text, userId?)
// userId pass karo per-user encryption ke liye
// ─────────────────────────────────────────────
export function encrypt(text: string, userId?: string): string {
    if (!text) return text;

    const iv = crypto.randomBytes(IV_LENGTH);
    const key = getKey(userId);

    const cipher = crypto.createCipheriv(ALGORITHM, key, iv) as crypto.CipherGCM;
    
    let encrypted = cipher.update(text, 'utf8');
    encrypted = Buffer.concat([encrypted, cipher.final()]);

    // Auth tag: GCM generates this to verify integrity on decrypt
    const authTag = cipher.getAuthTag();

    // Format: iv:authTag:encryptedData (all hex)
    return [
        iv.toString('hex'),
        authTag.toString('hex'),
        encrypted.toString('hex'),
    ].join(':');
}

// ─────────────────────────────────────────────
// decrypt(text, userId?)
// Same userId pass karo jo encrypt mein diya tha
// ─────────────────────────────────────────────
export function decrypt(text: string, userId?: string): string {
    if (!text) return text;

    // Old format (no auth tag — 1 colon): legacy CBC data
    // New format (2 colons): GCM with auth tag
    const parts = text.split(':');

    // ── Legacy CBC format (iv:encryptedData) ──────────────────────────────
    if (parts.length === 2) {
        return decryptLegacyCBC(parts, userId);
    }

    // ── New GCM format (iv:authTag:encryptedData) ─────────────────────────
    if (parts.length === 3) {
        const [ivHex, authTagHex, encryptedHex] = parts;
        const iv          = Buffer.from(ivHex, 'hex');
        const authTag     = Buffer.from(authTagHex, 'hex');
        const encryptedText = Buffer.from(encryptedHex, 'hex');
        const key         = getKey(userId);

        const decipher = crypto.createDecipheriv(ALGORITHM, key, iv) as crypto.DecipherGCM;
        decipher.setAuthTag(authTag);

        // ✅ If data was tampered with, GCM throws here — we don't silently return garbage
        let decrypted = decipher.update(encryptedText);
        decrypted = Buffer.concat([decrypted, decipher.final()]);

        return decrypted.toString('utf8');
    }

    // Unrecognised format — throw instead of returning potentially bad data
    throw new Error('Invalid encrypted format');
}

// ─────────────────────────────────────────────
// Legacy CBC decryption — for old messages in DB
// Only used during transition period
// ─────────────────────────────────────────────
function decryptLegacyCBC(parts: string[], userId?: string): string {
    const iv            = Buffer.from(parts[0], 'hex');
    const encryptedText = Buffer.from(parts[1], 'hex');

    // Legacy used master key only (no per-user key), so pass no userId
    const key     = getKey(undefined);
    const decipher = crypto.createDecipheriv('aes-256-cbc', key, iv);

    let decrypted = decipher.update(encryptedText);
    decrypted = Buffer.concat([decrypted, decipher.final()]);

    return decrypted.toString('utf8');
}