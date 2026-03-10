import crypto from 'crypto';

const ALGORITHM = 'aes-256-cbc';
const ENCRYPTION_KEY = process.env.MESSAGE_ENCRYPTION_KEY;
const IV_LENGTH = 16; // AES block size

// Helper to ensure key is 32 bytes
function getKey(): Buffer {
    if (!ENCRYPTION_KEY) {
        throw new Error('MESSAGE_ENCRYPTION_KEY is required in environment variables');
    }

    if (ENCRYPTION_KEY.length === 64) {
        return Buffer.from(ENCRYPTION_KEY, 'hex');
    }

    // If not hex, use a hash to guarantee 32 bytes
    return crypto.createHash('sha256').update(String(ENCRYPTION_KEY)).digest();
}

export function encrypt(text: string): string {
    if (!text) return text;

    try {
        const iv = crypto.randomBytes(IV_LENGTH);
        const cipher = crypto.createCipheriv(ALGORITHM, getKey(), iv);
        let encrypted = cipher.update(text);
        encrypted = Buffer.concat([encrypted, cipher.final()]);

        // Return iv and encrypted data concatenated
        return iv.toString('hex') + ':' + encrypted.toString('hex');
    } catch (error) {
        console.error('Encryption failing:', error);
        // Fallback securely by returning the text (only for critical failure, but better to throw)
        // Actually, throwing is better for security so unencrypted data isn't saved by accident
        throw new Error('Failed to encrypt data');
    }
}

export function decrypt(text: string): string {
    if (!text) return text;

    // If it doesn't look like our encrypted format, return as is (for backwards compatibility)
    if (!text.includes(':')) return text;

    try {
        const textParts = text.split(':');

        // Safety check just in case the format is weird
        if (textParts.length !== 2) return text;

        const iv = Buffer.from(textParts[0], 'hex');
        const encryptedText = Buffer.from(textParts[1], 'hex');

        const decipher = crypto.createDecipheriv(ALGORITHM, getKey(), iv);
        let decrypted = decipher.update(encryptedText);
        decrypted = Buffer.concat([decrypted, decipher.final()]);

        return decrypted.toString();
    } catch (error) {
        console.error('Decryption failed. Returning original or empty string.', error);
        return text; // Return original if decryption fails (might not be encrypted)
    }
}
